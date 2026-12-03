import {
  CONTINENTS,
  COUNTRIES,
  COUNTRY_BY_ID,
  getFlagUrl
} from "./data/countries.js";
import { createQuizController } from "./quiz.js";

const WORLD_ATLAS_URLS = [
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json",
  "https://unpkg.com/world-atlas@2/countries-110m.json"
];

// État de l'application
const state = {
  appMode: "explore", // "explore" | "quiz"
  continent: "Tous",
  query: "",
  selectedCountry: null,
  quizClickHandler: null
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
let selectedPin;
let featuresById = new Map();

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

// Rendu des filtres de continents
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
    });
    continentFiltersEl.appendChild(btn);
  }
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
        <span class="item-capital">Capitale : ${country.capital}</span>
        <span class="item-name">${country.name}</span>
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

// Affichage de l'info-bulle au survol (désactivée en mode Quiz pour ne pas révéler les réponses)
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

  // Empêche le débordement à droite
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

    // Met à jour la marque visuelle sur la carte
    if (selectedPin && projection) {
      const coords = projection([country.lon, country.lat]);
      if (coords) {
        selectedPin
          .attr("cx", coords[0])
          .attr("cy", coords[1])
          .style("display", "block");
      }
    }
  } else {
    cardEl.hidden = true;
    if (selectedPin) {
      selectedPin.style("display", "none");
    }
  }

  updateMapHighlights();

  // Met à jour l'élément actif dans la liste sans tout re-rendre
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
  let scale = 4.2;

  if (feature) {
    const bounds = pathGenerator.bounds(feature);
    const dx = bounds[1][0] - bounds[0][0];
    const dy = bounds[1][1] - bounds[0][1];
    targetX = (bounds[0][0] + bounds[1][0]) / 2;
    targetY = (bounds[0][1] + bounds[1][1]) / 2;
    if (dx > 0 && dy > 0) {
      scale = Math.max(1.8, Math.min(7, 0.55 / Math.max(dx / width, dy / height)));
    }
  } else {
    const projected = projection([country.lon, country.lat]);
    if (!projected) return;
    [targetX, targetY] = projected;
    scale = 5.5;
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
  const isFiltering = state.continent !== "Tous" || state.query.trim() !== "";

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
          [24, 24],
          [width - 24, height - 24]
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

    // Polygones des pays
    countryPaths = mapGroup
      .selectAll("path.country-path")
      .data(features)
      .join("path")
      .attr("class", "country-path")
      .attr("d", pathGenerator)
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
      .attr("r", 3.6)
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

    // Repère sur le pays sélectionné
    selectedPin = mapGroup
      .append("circle")
      .attr("class", "selected-pin")
      .attr("r", 5)
      .style("display", "none");

    // Zoom et déplacement fluide
    zoomBehavior = d3
      .zoom()
      .scaleExtent([1, 12])
      .on("zoom", (event) => {
        mapGroup.attr("transform", event.transform);
        const k = event.transform.k;
        microMarkers.attr("r", Math.max(1.4, 3.6 / Math.sqrt(k)));
        selectedPin.attr("r", Math.max(2, 5 / Math.sqrt(k)));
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
      svg.transition().duration(300).call(zoomBehavior.scaleBy, 1.5);
    });
    document.getElementById("zoom-out").addEventListener("click", () => {
      svg.transition().duration(300).call(zoomBehavior.scaleBy, 1 / 1.5);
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
    if (selectedPin && projection && correctCountry) {
      const coords = projection([correctCountry.lon, correctCountry.lat]);
      if (coords) {
        selectedPin
          .attr("cx", coords[0])
          .attr("cy", coords[1])
          .style("display", "block");
      }
    }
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
  toggleSidebarBtn.style.display = isQuiz ? "none" : "";
  workspaceEl.classList.toggle("quiz-active", isQuiz);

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
}

modeExploreBtn.addEventListener("click", () => setAppMode("explore"));
modeQuizBtn.addEventListener("click", () => setAppMode("quiz"));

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
