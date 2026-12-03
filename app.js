import {
  CONTINENTS,
  COUNTRIES,
  COUNTRY_BY_ID,
  getFlagUrl,
  getMapFlagUrl
} from "./data/countries.js";
import { createQuizController } from "./quiz.js";

const WORLD_ATLAS_URLS = [
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json",
  "https://unpkg.com/world-atlas@2/countries-110m.json"
];

// Palette vive façon atlas politique (garantit que deux pays voisins n'ont pas la même couleur)
const POLITICAL_PALETTE = [
  "#4ade80", // vert vif
  "#60a5fa", // bleu azur
  "#fde047", // jaune soleil
  "#fb923c", // orange chaud
  "#c084fc", // violet lavande
  "#f87171", // corail / rouge clair
  "#a3e635", // vert pomme
  "#38bdf8"  // bleu ciel
];

// Cadrage géographique par continent pour le zoom automatique
const CONTINENT_BOUNDS = {
  "Europe": [[-13, 35], [46, 71]],
  "Afrique": [[-20, -36], [54, 38]],
  "Asie": [[25, -11], [150, 62]],
  "Amérique du Nord": [[-165, 7], [-52, 72]],
  "Amérique du Sud": [[-84, -56], [-32, 14]],
  "Océanie": [[110, -48], [180, 10]]
};

// État de l'application
const state = {
  appMode: "explore", // "explore" | "quiz"
  continent: "Tous",
  query: "",
  selectedCountry: null,
  showLabels: true,
  currentZoom: 1,
  quizClickHandler: null,
  quizRevealedId: null
};

// Références DOM
const svg = d3.select("#world-map");
const workspaceEl = document.querySelector(".workspace");
const mapStage = document.querySelector(".map-stage");
const mapLoading = document.getElementById("map-loading");
const searchBoxEl = document.getElementById("search-box");
const searchInput = document.getElementById("search-input");
const continentBarEl = document.getElementById("continent-bar");
const continentFiltersEl = document.getElementById("continent-filters");
const countryCounterEl = document.getElementById("country-counter");
const sidebarCountEl = document.getElementById("sidebar-count");
const countryListEl = document.getElementById("country-list");
const sidebarEl = document.getElementById("country-sidebar");
const toggleSidebarBtn = document.getElementById("toggle-sidebar-btn");
const modeExploreBtn = document.getElementById("mode-explore-btn");
const modeQuizBtn = document.getElementById("mode-quiz-btn");
const toggleLabelsBtn = document.getElementById("toggle-labels");

// Info-bulle & fiche pays
const tooltipEl = document.getElementById("map-tooltip");
const tooltipFlagEl = document.getElementById("tooltip-flag");
const tooltipCapitalEl = document.getElementById("tooltip-capital");
const tooltipNameEl = document.getElementById("tooltip-name");

const cardEl = document.getElementById("country-card");
const cardFlagEl = document.getElementById("card-flag");
const cardContinentEl = document.getElementById("card-continent");
const cardCapitalEl = document.getElementById("card-capital");
const cardNameEl = document.getElementById("card-name");
const closeCardBtn = document.getElementById("close-card");

// Variables D3 pour la carte
let width = 1000;
let height = 560;
let projection;
let pathGenerator;
let zoomBehavior;
let mapGroup;
let countryPaths;
let microMarkers;
let labelsGroup;
let countryLabels;
let selectedPin;
let featuresById = new Map();
let labelEntries = [];

// Normalisation pour la recherche sans accents
function normalizeText(str) {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

// Pays triés par ordre alphabétique français
const SORTED_COUNTRIES = [...COUNTRIES].sort((a, b) =>
  a.name.localeCompare(b.name, "fr")
);

function getFilteredCountries() {
  const q = normalizeText(state.query);
  return SORTED_COUNTRIES.filter((c) => {
    const matchContinent =
      state.continent === "Tous" || c.continent === state.continent;
    if (!matchContinent) return false;
    if (!q) return true;
    return (
      normalizeText(c.name).includes(q) ||
      normalizeText(c.capital).includes(q)
    );
  });
}

// Coloration de graphe gloutonne pour qu'aucun pays voisin n'ait la même couleur
function computePoliticalColors(world) {
  const geometries = world.objects.countries.geometries;
  const neighbors = topojson.neighbors(geometries);
  const colorIndexByGeom = new Array(geometries.length).fill(-1);
  const colorByFeatureId = new Map();

  for (let i = 0; i < geometries.length; i++) {
    const used = new Set();
    for (const nIdx of neighbors[i]) {
      if (colorIndexByGeom[nIdx] !== -1) {
        used.add(colorIndexByGeom[nIdx]);
      }
    }
    // Décalage déterministe basé sur l'index pour varier les teintes
    let chosen = 0;
    for (let offset = 0; offset < POLITICAL_PALETTE.length; offset++) {
      const candidate = (i + offset) % POLITICAL_PALETTE.length;
      if (!used.has(candidate)) {
        chosen = candidate;
        break;
      }
    }
    colorIndexByGeom[i] = chosen;
    const fid = String(geometries[i].id);
    colorByFeatureId.set(fid, POLITICAL_PALETTE[chosen]);
    colorByFeatureId.set(String(Number(fid)), POLITICAL_PALETTE[chosen]);
  }

  return colorByFeatureId;
}

// Extrait le plus grand polygone d'un pays (ex: France métropolitaine, États-Unis continentaux)
function getLargestPolygonFeature(feature) {
  if (!feature || !feature.geometry) return feature;
  if (feature.geometry.type !== "MultiPolygon") return feature;

  let bestCoords = feature.geometry.coordinates[0];
  let bestArea = -1;
  for (const polyCoords of feature.geometry.coordinates) {
    const subFeature = {
      type: "Feature",
      geometry: { type: "Polygon", coordinates: polyCoords }
    };
    const area = pathGenerator.area(subFeature);
    if (area > bestArea) {
      bestArea = area;
      bestCoords = polyCoords;
    }
  }
  return {
    type: "Feature",
    geometry: { type: "Polygon", coordinates: bestCoords }
  };
}

// Calcule l'ancre (x, y) et la taille visuelle de l'étiquette pour chaque pays
function buildLabelEntries() {
  const entries = [];

  for (const country of COUNTRIES) {
    const feature = featuresById.get(country.id);
    let x;
    let y;
    let visualSize = 2.4; // taille par défaut pour les micro-États sans polygone

    if (feature) {
      const mainPoly = getLargestPolygonFeature(feature);
      const area = Math.max(1, pathGenerator.area(mainPoly));
      visualSize = Math.sqrt(area);

      // Si nos coordonnées manuelles (lon, lat) sont à l'intérieur du polygone principal, on les privilégie
      const curatedInside = d3.geoContains(mainPoly, [country.lon, country.lat]);
      if (curatedInside) {
        const pt = projection([country.lon, country.lat]);
        if (pt && Number.isFinite(pt[0]) && Number.isFinite(pt[1])) {
          [x, y] = pt;
        }
      }

      if (x === undefined) {
        const centroid = pathGenerator.centroid(mainPoly);
        if (Number.isFinite(centroid[0]) && Number.isFinite(centroid[1])) {
          [x, y] = centroid;
        }
      }
    }

    if (x === undefined || y === undefined) {
      const pt = projection([country.lon, country.lat]);
      if (!pt || !Number.isFinite(pt[0]) || !Number.isFinite(pt[1])) continue;
      [x, y] = pt;
    }

    // Nom court pour l'affichage compact directement sur la carte
    const shortName = country.name
      .replace("République démocratique du Congo", "RD Congo")
      .replace("République centrafricaine", "Centrafrique")
      .replace("République dominicaine", "Rép. dominicaine")
      .replace("Saint-Vincent-et-les-Grenadines", "St-Vincent")
      .replace("Saint-Christophe-et-Niévès", "St-Christophe")
      .replace("Papouasie-Nouvelle-Guinée", "Papouasie-N.-G.")
      .replace("Bosnie-Herzégovine", "Bosnie-Herz.")
      .replace("Émirats arabes unis", "Émirats arabes")
      .replace("Birmanie (Myanmar)", "Birmanie");

    const shortCapital = country.capital
      .replace("Sri Jayawardenepura Kotte", "Kotte")
      .replace("Jérusalem-Est / Ramallah", "Ramallah")
      .replace("Bandar Seri Begawan", "B. S. Begawan")
      .replace("Andorre-la-Vieille", "Andorre");

    entries.push({
      country,
      x,
      y,
      visualSize,
      shortName,
      shortCapital
    });
  }

  return entries;
}

// Met à jour la visibilité et l'échelle des drapeaux + noms + capitales directement sur la carte
function updateOnMapLabels() {
  if (!countryLabels) return;

  const k = state.currentZoom;
  const isQuiz = state.appMode === "quiz";
  const filteredIds = new Set(getFilteredCountries().map((c) => c.id));
  const isFiltering =
    !isQuiz && (state.continent !== "Tous" || state.query.trim() !== "");

  // Taille fluide inversement proportionnelle au zoom pour garder un texte net à tous les niveaux
  const invScale = 1 / Math.pow(k, 0.78);

  countryLabels.each(function (d) {
    const el = d3.select(this);

    // En mode Quiz : cache toutes les étiquettes sauf le pays révélé après réponse
    if (isQuiz) {
      const showRevealed =
        state.quizRevealedId && d.country.id === state.quizRevealedId;
      if (!showRevealed) {
        el.style("display", "none");
        return;
      }
      const s = Math.max(0.32, Math.min(1.1, invScale * 1.05));
      el.style("display", "block")
        .style("opacity", 1)
        .attr("transform", `translate(${d.x}, ${d.y}) scale(${s})`);
      return;
    }

    if (!state.showLabels) {
      el.style("display", "none");
      return;
    }

    if (isFiltering && !filteredIds.has(d.country.id)) {
      el.style("display", "none");
      return;
    }

    const isSelected = state.selectedCountry?.id === d.country.id;
    const isSearchMatch = state.query.trim() !== "" && filteredIds.has(d.country.id);
    const effectiveSize = d.visualSize * k;

    // Affiche l'étiquette dès que le pays a suffisamment de place à l'écran (ou s'il est sélectionné / recherché)
    const minThreshold = isFiltering ? 10.5 : 13.5;
    const visible = isSelected || isSearchMatch || effectiveSize >= minThreshold;

    if (!visible) {
      el.style("display", "none");
      return;
    }

    // Ajuste légèrement l'échelle selon la taille du pays pour éviter le chevauchement
    const sizeFactor = Math.max(0.58, Math.min(1.18, effectiveSize / 34));
    const scale = Math.max(0.14, invScale * sizeFactor);

    el.style("display", "block")
      .style("opacity", 1)
      .attr("transform", `translate(${d.x}, ${d.y}) scale(${scale})`);
  });
}

// Rendu des filtres de continents (avec zoom automatique sur le continent)
function renderContinentFilters() {
  continentFiltersEl.innerHTML = "";
  for (const continent of CONTINENTS) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pill-btn" + (state.continent === continent ? " active" : "");
    btn.textContent = continent;
    btn.addEventListener("click", () => {
      state.continent = continent;
      renderContinentFilters();
      renderList();
      updateMapHighlights();
      zoomToContinent(continent);
    });
    continentFiltersEl.appendChild(btn);
  }
}

function zoomToContinent(continent) {
  if (!projection || !zoomBehavior) return;
  if (continent === "Tous" || !CONTINENT_BOUNDS[continent]) {
    svg.transition().duration(600).call(zoomBehavior.transform, d3.zoomIdentity);
    return;
  }

  const [[lonMin, latMin], [lonMax, latMax]] = CONTINENT_BOUNDS[continent];
  const p1 = projection([lonMin, latMax]);
  const p2 = projection([lonMax, latMin]);
  if (!p1 || !p2) return;

  const x0 = Math.min(p1[0], p2[0]);
  const x1 = Math.max(p1[0], p2[0]);
  const y0 = Math.min(p1[1], p2[1]);
  const y1 = Math.max(p1[1], p2[1]);

  const dx = Math.max(20, x1 - x0);
  const dy = Math.max(20, y1 - y0);
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const scale = Math.max(1.2, Math.min(8, 0.86 / Math.max(dx / width, dy / height)));

  const transform = d3.zoomIdentity
    .translate(width / 2, height / 2)
    .scale(scale)
    .translate(-cx, -cy);

  svg.transition().duration(650).call(zoomBehavior.transform, transform);
}

// Rendu de la liste latérale
function renderList() {
  const filtered = getFilteredCountries();
  const total = SORTED_COUNTRIES.length;

  countryCounterEl.textContent = `${filtered.length} / ${total} pays`;
  sidebarCountEl.textContent = `${filtered.length}`;

  if (filtered.length === 0) {
    countryListEl.innerHTML =
      '<div class="empty-state">Aucun pays ou capitale ne correspond à votre recherche.</div>';
    return;
  }

  const fragment = document.createDocumentFragment();
  for (const country of filtered) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className =
      "country-item" +
      (state.selectedCountry?.id === country.id ? " active" : "");
    btn.dataset.id = country.id;

    btn.innerHTML = `
      <img class="item-flag" src="${getFlagUrl(country.iso2)}" alt="Drapeau ${country.name}" loading="lazy" />
      <div class="item-info">
        <span class="item-name">${country.name}</span>
        <span class="item-capital">Capitale : ${country.capital}</span>
        <span class="item-continent">${country.continent}</span>
      </div>
    `;

    btn.addEventListener("click", () => {
      selectCountry(country, { zoomTo: true });
      if (window.innerWidth <= 960) {
        sidebarEl.classList.remove("open");
        toggleSidebarBtn.setAttribute("aria-expanded", "false");
      }
    });

    fragment.appendChild(btn);
  }

  countryListEl.innerHTML = "";
  countryListEl.appendChild(fragment);
}

// Affichage de l'info-bulle au survol (désactivée en mode Quiz)
function showTooltip(event, country) {
  if (!country || state.appMode === "quiz") return;
  tooltipFlagEl.src = getFlagUrl(country.iso2);
  tooltipFlagEl.alt = `Drapeau ${country.name}`;
  tooltipCapitalEl.textContent = `Capitale : ${country.capital}`;
  tooltipNameEl.textContent = country.name;
  tooltipEl.hidden = false;
  moveTooltip(event);
}

function moveTooltip(event) {
  if (tooltipEl.hidden) return;
  const rect = mapStage.getBoundingClientRect();
  let x = event.clientX - rect.left;
  let y = event.clientY - rect.top;

  if (x > rect.width - 270) {
    x -= 275;
  }
  y = Math.max(36, Math.min(rect.height - 36, y));

  tooltipEl.style.left = `${x}px`;
  tooltipEl.style.top = `${y}px`;
}

function hideTooltip() {
  tooltipEl.hidden = true;
}

// Sélection d'un pays
function selectCountry(country, { zoomTo = false } = {}) {
  state.selectedCountry = country;

  if (country) {
    cardFlagEl.src = getFlagUrl(country.iso2);
    cardFlagEl.alt = `Drapeau de ${country.name}`;
    cardContinentEl.textContent = country.continent;
    cardCapitalEl.textContent = country.capital;
    cardNameEl.textContent = country.name;
    cardEl.hidden = false;

    if (zoomTo && projection) {
      zoomToCountry(country);
    }

    if (selectedPin && projection) {
      if (state.showLabels) {
        selectedPin.style("display", "none");
      } else {
        const coords = projection([country.lon, country.lat]);
        if (coords) {
          selectedPin
            .attr("cx", coords[0])
            .attr("cy", coords[1])
            .style("display", "block");
        }
      }
    }
  } else {
    cardEl.hidden = true;
    if (selectedPin) {
      selectedPin.style("display", "none");
    }
  }

  updateMapHighlights();
  updateOnMapLabels();

  const items = countryListEl.querySelectorAll(".country-item");
  items.forEach((el) => {
    const isActive = country && el.dataset.id === country.id;
    el.classList.toggle("active", Boolean(isActive));
    if (isActive && !zoomTo) {
      el.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });
}

function zoomToCountry(country) {
  const feature = featuresById.get(country.id);
  let targetX;
  let targetY;
  let scale = 4.5;

  if (feature) {
    const mainPoly = getLargestPolygonFeature(feature);
    const bounds = pathGenerator.bounds(mainPoly);
    const dx = bounds[1][0] - bounds[0][0];
    const dy = bounds[1][1] - bounds[0][1];
    targetX = (bounds[0][0] + bounds[1][0]) / 2;
    targetY = (bounds[0][1] + bounds[1][1]) / 2;
    if (dx > 0 && dy > 0) {
      scale = Math.max(2.2, Math.min(10, 0.5 / Math.max(dx / width, dy / height)));
    }
  } else {
    const projected = projection([country.lon, country.lat]);
    if (!projected) return;
    [targetX, targetY] = projected;
    scale = 7.5;
  }

  const transform = d3.zoomIdentity
    .translate(width / 2, height / 2)
    .scale(scale)
    .translate(-targetX, -targetY);

  svg.transition().duration(650).call(zoomBehavior.transform, transform);
}

// Mise à jour des surbrillances / filtres sur la carte
function updateMapHighlights() {
  if (!countryPaths) return;

  const filteredIds = new Set(getFilteredCountries().map((c) => c.id));
  const isFiltering =
    state.appMode === "explore" &&
    (state.continent !== "Tous" || state.query.trim() !== "");

  countryPaths
    .classed("selected", (d) => {
      const c = COUNTRY_BY_ID.get(String(d.id));
      return Boolean(c && state.selectedCountry?.id === c.id);
    })
    .classed("dimmed", (d) => {
      if (!isFiltering) return false;
      const c = COUNTRY_BY_ID.get(String(d.id));
      return !c || !filteredIds.has(c.id);
    });

  if (microMarkers) {
    microMarkers
      .classed("selected", (c) => state.selectedCountry?.id === c.id)
      .classed("dimmed", (c) => isFiltering && !filteredIds.has(c.id));
  }

  updateOnMapLabels();
}

// Chargement du TopoJSON avec fallback CDN
async function fetchWorldAtlas() {
  let lastError;
  for (const url of WORLD_ATLAS_URLS) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        return await response.json();
      }
      lastError = new Error(`HTTP ${response.status} sur ${url}`);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error("Impossible de charger la carte du monde.");
}

// Initialisation de la carte D3
async function initMap() {
  try {
    const world = await fetchWorldAtlas();
    const countriesGeo = topojson.feature(world, world.objects.countries);
    const colorByFeatureId = computePoliticalColors(world);

    // Exclut l'Antarctique (010) pour une projection plus lisible des pays habités
    const features = countriesGeo.features.filter(
      (f) => String(f.id) !== "010" && String(f.id) !== "10"
    );

    featuresById = new Map();
    for (const f of features) {
      const c = COUNTRY_BY_ID.get(String(f.id));
      if (c) {
        featuresById.set(c.id, f);
      }
    }

    const rect = mapStage.getBoundingClientRect();
    width = Math.max(640, rect.width || 1000);
    height = Math.max(420, rect.height || 560);

    svg.attr("viewBox", `0 0 ${width} ${height}`);

    projection = d3
      .geoNaturalEarth1()
      .fitExtent(
        [
          [20, 20],
          [width - 20, height - 20]
        ],
        { type: "FeatureCollection", features }
      );

    pathGenerator = d3.geoPath().projection(projection);

    mapGroup = svg.append("g").attr("class", "map-layer");

    // Fond de sphère et grille géographique
    mapGroup
      .append("path")
      .datum({ type: "Sphere" })
      .attr("class", "sphere")
      .attr("d", pathGenerator);

    mapGroup
      .append("path")
      .datum(d3.geoGraticule10())
      .attr("class", "graticule")
      .attr("d", pathGenerator);

    // Polygones colorés des pays (carte politique)
    countryPaths = mapGroup
      .selectAll("path.country-path")
      .data(features)
      .join("path")
      .attr("class", "country-path")
      .attr("d", pathGenerator)
      .style("--country-fill", (d) => {
        return (
          colorByFeatureId.get(String(d.id)) ||
          POLITICAL_PALETTE[Number(d.id) % POLITICAL_PALETTE.length]
        );
      })
      .on("mouseenter", (event, d) => {
        const country = COUNTRY_BY_ID.get(String(d.id));
        if (country) showTooltip(event, country);
      })
      .on("mousemove", (event) => moveTooltip(event))
      .on("mouseleave", () => hideTooltip())
      .on("click", (event, d) => {
        event.stopPropagation();
        const country = COUNTRY_BY_ID.get(String(d.id));
        if (!country) return;
        if (state.appMode === "quiz") {
          if (state.quizClickHandler) state.quizClickHandler(country);
        } else {
          selectCountry(country, { zoomTo: false });
        }
      });

    // Points cliquables pour les micro-États et petites îles
    const microCountries = COUNTRIES.filter((c) => c.micro);
    microMarkers = mapGroup
      .selectAll("circle.micro-marker")
      .data(microCountries)
      .join("circle")
      .attr("class", "micro-marker")
      .attr("cx", (c) => projection([c.lon, c.lat])?.[0] ?? -100)
      .attr("cy", (c) => projection([c.lon, c.lat])?.[1] ?? -100)
      .attr("r", 3.4)
      .on("mouseenter", (event, c) => showTooltip(event, c))
      .on("mousemove", (event) => moveTooltip(event))
      .on("mouseleave", () => hideTooltip())
      .on("click", (event, c) => {
        event.stopPropagation();
        if (state.appMode === "quiz") {
          if (state.quizClickHandler) state.quizClickHandler(c);
        } else {
          selectCountry(c, { zoomTo: false });
        }
      });

    // Étiquettes directement sur la carte : Drapeau + Nom du pays + Capitale
    labelEntries = buildLabelEntries();
    labelsGroup = mapGroup.append("g").attr("class", "map-labels-layer");

    countryLabels = labelsGroup
      .selectAll("g.country-label")
      .data(labelEntries, (d) => d.country.id)
      .join("g")
      .attr("class", "country-label")
      .on("mouseenter", (event, d) => showTooltip(event, d.country))
      .on("mousemove", (event) => moveTooltip(event))
      .on("mouseleave", () => hideTooltip())
      .on("click", (event, d) => {
        event.stopPropagation();
        if (state.appMode === "quiz") {
          if (state.quizClickHandler) state.quizClickHandler(d.country);
        } else {
          selectCountry(d.country, { zoomTo: false });
        }
      });

    // Cadre + image du drapeau
    const flagW = 19;
    const flagH = 12.5;
    countryLabels
      .append("rect")
      .attr("class", "map-flag-frame")
      .attr("x", -flagW / 2 - 0.6)
      .attr("y", -flagH - 3.6)
      .attr("width", flagW + 1.2)
      .attr("height", flagH + 1.2)
      .attr("rx", 1.2);

    countryLabels
      .append("image")
      .attr("class", "map-flag-img")
      .attr("href", (d) => getMapFlagUrl(d.country.iso2))
      .attr("x", -flagW / 2)
      .attr("y", -flagH - 3)
      .attr("width", flagW)
      .attr("height", flagH)
      .attr("preserveAspectRatio", "xMidYMid slice");

    // Nom du pays (en gras majuscules)
    countryLabels
      .append("text")
      .attr("class", "map-label-name")
      .attr("x", 0)
      .attr("y", 4.5)
      .attr("text-anchor", "middle")
      .text((d) => d.shortName.toUpperCase());

    // Nom de la capitale juste en dessous
    countryLabels
      .append("text")
      .attr("class", "map-label-capital")
      .attr("x", 0)
      .attr("y", 11.8)
      .attr("text-anchor", "middle")
      .text((d) => d.shortCapital);

    // Repère sur le pays sélectionné
    selectedPin = mapGroup
      .append("circle")
      .attr("class", "selected-pin")
      .attr("r", 4.5)
      .style("display", "none");

    // Zoom et déplacement fluide (jusqu'à 28× pour voir tous les petits pays et micro-États)
    zoomBehavior = d3
      .zoom()
      .scaleExtent([1, 28])
      .on("zoom", (event) => {
        mapGroup.attr("transform", event.transform);
        state.currentZoom = event.transform.k;
        const k = event.transform.k;
        microMarkers.attr("r", Math.max(1.0, 3.4 / Math.sqrt(k)));
        selectedPin.attr("r", Math.max(1.5, 4.5 / Math.sqrt(k)));
        updateOnMapLabels();
      });

    svg.call(zoomBehavior);

    // Clic sur l'océan pour fermer la fiche
    svg.on("click", () => {
      if (state.appMode === "explore") {
        selectCountry(null);
      }
    });

    // Boutons de zoom
    document.getElementById("zoom-in").addEventListener("click", () => {
      svg.transition().duration(300).call(zoomBehavior.scaleBy, 1.6);
    });
    document.getElementById("zoom-out").addEventListener("click", () => {
      svg.transition().duration(300).call(zoomBehavior.scaleBy, 1 / 1.6);
    });
    document.getElementById("zoom-reset").addEventListener("click", () => {
      svg.transition().duration(450).call(zoomBehavior.transform, d3.zoomIdentity);
    });

    mapLoading.hidden = true;
    updateMapHighlights();
  } catch (error) {
    mapLoading.innerHTML = `
      <div style="text-align:center;max-width:340px;padding:16px;">
        <strong>Erreur de chargement de la carte</strong>
        <p style="margin:8px 0 0;font-size:0.85rem;color:#475569;">
          Vérifiez votre connexion Internet pour charger les contours géographiques. La liste complète des pays reste disponible à droite.
        </p>
      </div>
    `;
    console.error(error);
  }
}

// API de la carte exposée au module Quiz
const mapApi = {
  setQuizClickHandler(fn) {
    state.quizClickHandler = fn;
  },
  clearQuizHighlights() {
    state.quizRevealedId = null;
    if (countryPaths) {
      countryPaths
        .classed("quiz-target", false)
        .classed("quiz-correct", false)
        .classed("quiz-wrong", false);
    }
    if (microMarkers) {
      microMarkers
        .classed("quiz-target", false)
        .classed("quiz-correct", false)
        .classed("quiz-wrong", false);
    }
    if (selectedPin) {
      selectedPin.style("display", "none");
    }
    updateOnMapLabels();
  },
  highlightQuizTarget(country) {
    this.clearQuizHighlights();
    if (!country) return;
    if (countryPaths) {
      countryPaths.classed("quiz-target", (d) => {
        const c = COUNTRY_BY_ID.get(String(d.id));
        return Boolean(c && c.id === country.id);
      });
    }
    if (microMarkers) {
      microMarkers.classed("quiz-target", (c) => c.id === country.id);
    }
    if (selectedPin && projection) {
      const coords = projection([country.lon, country.lat]);
      if (coords) {
        selectedPin
          .attr("cx", coords[0])
          .attr("cy", coords[1])
          .style("display", "block");
      }
    }
  },
  markQuizAnswer(correctCountry, wrongCountry = null) {
    this.clearQuizHighlights();
    state.quizRevealedId = correctCountry?.id || null;
    if (countryPaths) {
      countryPaths
        .classed("quiz-correct", (d) => {
          const c = COUNTRY_BY_ID.get(String(d.id));
          return Boolean(c && correctCountry && c.id === correctCountry.id);
        })
        .classed("quiz-wrong", (d) => {
          const c = COUNTRY_BY_ID.get(String(d.id));
          return Boolean(c && wrongCountry && c.id === wrongCountry.id);
        });
    }
    if (microMarkers) {
      microMarkers
        .classed("quiz-correct", (c) => Boolean(correctCountry && c.id === correctCountry.id))
        .classed("quiz-wrong", (c) => Boolean(wrongCountry && c.id === wrongCountry.id));
    }
    // En mode Quiz : ne superpose pas le point sur l'étiquette une fois la réponse révélée
    if (selectedPin) {
      selectedPin.style("display", "none");
    }
    updateOnMapLabels();
  },
  zoomToCountry(country) {
    if (projection && zoomBehavior && country) {
      zoomToCountry(country);
    }
  },
  resetZoom() {
    if (zoomBehavior) {
      svg.transition().duration(450).call(zoomBehavior.transform, d3.zoomIdentity);
    }
  }
};

const quizController = createQuizController(mapApi);

function setAppMode(mode) {
  state.appMode = mode;
  const isQuiz = mode === "quiz";

  modeExploreBtn.classList.toggle("active", !isQuiz);
  modeExploreBtn.setAttribute("aria-selected", String(!isQuiz));
  modeQuizBtn.classList.toggle("active", isQuiz);
  modeQuizBtn.setAttribute("aria-selected", String(isQuiz));

  searchBoxEl.hidden = isQuiz;
  continentBarEl.hidden = isQuiz;
  sidebarEl.hidden = isQuiz;
  toggleLabelsBtn.style.display = isQuiz ? "none" : "";
  toggleSidebarBtn.style.display = isQuiz ? "none" : "";
  workspaceEl.classList.toggle("quiz-active", isQuiz);
  mapStage.classList.toggle("quiz-mode-map", isQuiz);

  hideTooltip();

  if (isQuiz) {
    selectCountry(null);
    if (countryPaths) countryPaths.classed("dimmed", false);
    if (microMarkers) microMarkers.classed("dimmed", false);
    quizController.open();
  } else {
    quizController.close();
    updateMapHighlights();
  }
  updateOnMapLabels();
}

modeExploreBtn.addEventListener("click", () => setAppMode("explore"));
modeQuizBtn.addEventListener("click", () => setAppMode("quiz"));

toggleLabelsBtn.addEventListener("click", () => {
  state.showLabels = !state.showLabels;
  toggleLabelsBtn.classList.toggle("active", state.showLabels);
  toggleLabelsBtn.setAttribute("aria-pressed", String(state.showLabels));
  updateOnMapLabels();
});

// Événements UI
searchInput.addEventListener("input", (event) => {
  state.query = event.target.value;
  renderList();
  updateMapHighlights();
});

closeCardBtn.addEventListener("click", () => {
  selectCountry(null);
});

toggleSidebarBtn.addEventListener("click", () => {
  const isOpen = sidebarEl.classList.toggle("open");
  toggleSidebarBtn.setAttribute("aria-expanded", String(isOpen));
});

// Démarrage
renderContinentFilters();
renderList();
initMap();
