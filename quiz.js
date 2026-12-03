import {
  CONTINENTS,
  COUNTRIES,
  getCountryDifficulty,
  getFlagUrl
} from "./data/countries.js";

const STORAGE_KEY = "atlas_monde_quiz_best_v1";

const QUIZ_MODES = [
  { id: "flags", label: "Drapeaux", desc: "Trouver le pays à partir du drapeau" },
  { id: "capitals", label: "Capitales", desc: "Trouver la capitale d'un pays" },
  { id: "locate", label: "Position sur la carte", desc: "Cliquer sur le bon pays sur la carte" },
  { id: "identify", label: "Pays sur la carte", desc: "Identifier le pays mis en surbrillance" },
  { id: "mixed", label: "Mixte", desc: "Mélange drapeaux, capitales et carte" }
];

const DIFFICULTIES = [
  { id: "easy", label: "Facile", maxTier: 1, choices: 4, hints: true, desc: "Pays les plus connus · 4 choix · indices" },
  { id: "medium", label: "Moyen", maxTier: 2, choices: 4, hints: false, desc: "Pays intermédiaires · 4 choix" },
  { id: "hard", label: "Difficile", maxTier: 3, choices: 6, hints: false, desc: "Tous les pays (202) · 6 choix" }
];

function normalizeAnswer(str) {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’\-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function loadBestScores() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveBestScore(key, pct) {
  const scores = loadBestScores();
  if (!scores[key] || pct > scores[key]) {
    scores[key] = pct;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
    } catch {
      // Ignore storage quota errors
    }
    return true;
  }
  return false;
}

export function createQuizController(mapApi) {
  const els = {
    panel: document.getElementById("quiz-panel"),
    setupView: document.getElementById("quiz-setup"),
    playView: document.getElementById("quiz-play"),
    summaryView: document.getElementById("quiz-summary"),
    modeOptions: document.getElementById("quiz-mode-options"),
    difficultyOptions: document.getElementById("quiz-difficulty-options"),
    continentSelect: document.getElementById("quiz-continent-select"),
    countOptions: document.getElementById("quiz-count-options"),
    inputModeOptions: document.getElementById("quiz-input-mode-options"),
    inputModeGroup: document.getElementById("quiz-input-mode-group"),
    poolInfo: document.getElementById("quiz-pool-info"),
    bestScoreBadge: document.getElementById("quiz-best-score"),
    startBtn: document.getElementById("quiz-start-btn"),

    // Play view
    progressText: document.getElementById("quiz-progress-text"),
    progressFill: document.getElementById("quiz-progress-fill"),
    scoreText: document.getElementById("quiz-score-text"),
    streakText: document.getElementById("quiz-streak-text"),
    questionTag: document.getElementById("quiz-question-tag"),
    questionPrompt: document.getElementById("quiz-question-prompt"),
    questionVisual: document.getElementById("quiz-question-visual"),
    questionHint: document.getElementById("quiz-question-hint"),
    choicesGrid: document.getElementById("quiz-choices"),
    typingForm: document.getElementById("quiz-typing-form"),
    typingInput: document.getElementById("quiz-typing-input"),
    locatePrompt: document.getElementById("quiz-locate-prompt"),
    feedbackBox: document.getElementById("quiz-feedback"),
    nextBtn: document.getElementById("quiz-next-btn"),
    quitBtn: document.getElementById("quiz-quit-btn"),

    // Summary view
    summaryScore: document.getElementById("quiz-summary-score"),
    summaryPct: document.getElementById("quiz-summary-pct"),
    summaryStreak: document.getElementById("quiz-summary-streak"),
    summaryRecord: document.getElementById("quiz-summary-record"),
    mistakesWrap: document.getElementById("quiz-mistakes-wrap"),
    mistakesList: document.getElementById("quiz-mistakes-list"),
    retryMistakesBtn: document.getElementById("quiz-retry-mistakes-btn"),
    replayBtn: document.getElementById("quiz-replay-btn"),
    backSetupBtn: document.getElementById("quiz-back-setup-btn")
  };

  const config = {
    mode: "flags",
    difficulty: "easy",
    continent: "Tous",
    count: 10,
    inputMode: "qcm" // "qcm" | "typing"
  };

  const session = {
    active: false,
    questions: [],
    index: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    answered: false,
    mistakes: [],
    pool: []
  };

  function getDifficultyObj() {
    return DIFFICULTIES.find((d) => d.id === config.difficulty) || DIFFICULTIES[0];
  }

  function getPool() {
    const diff = getDifficultyObj();
    let pool = COUNTRIES.filter((c) => {
      const matchContinent =
        config.continent === "Tous" || c.continent === config.continent;
      if (!matchContinent) return false;
      return getCountryDifficulty(c) <= diff.maxTier;
    });

    // Si un continent a peu de pays en niveau facile, élargit automatiquement
    if (pool.length < 4) {
      pool = COUNTRIES.filter(
        (c) => config.continent === "Tous" || c.continent === config.continent
      );
    }
    return pool;
  }

  function updateSetupUI() {
    // Mode buttons
    els.modeOptions.querySelectorAll(".quiz-opt-card").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.value === config.mode);
    });
    // Difficulty buttons
    els.difficultyOptions.querySelectorAll(".quiz-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.value === config.difficulty);
    });
    // Count buttons
    els.countOptions.querySelectorAll(".quiz-pill").forEach((btn) => {
      btn.classList.toggle("active", Number(btn.dataset.value) === config.count);
    });
    // Input mode buttons
    els.inputModeOptions.querySelectorAll(".quiz-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.value === config.inputMode);
    });
    // Cache l'option QCM/Saisie libre si le mode est uniquement "Position sur la carte"
    els.inputModeGroup.hidden = config.mode === "locate";

    const pool = getPool();
    const diff = getDifficultyObj();
    const actualCount = Math.min(config.count, pool.length);
    els.poolInfo.textContent = `${actualCount} questions · ${pool.length} pays disponibles (${diff.desc})`;

    const bestKey = `${config.mode}_${config.difficulty}_${config.continent}`;
    const best = loadBestScores()[bestKey];
    if (typeof best === "number") {
      els.bestScoreBadge.textContent = `Meilleur score : ${best}%`;
      els.bestScoreBadge.hidden = false;
    } else {
      els.bestScoreBadge.hidden = true;
    }
  }

  function initSetupControls() {
    // Modes
    els.modeOptions.innerHTML = "";
    for (const m of QUIZ_MODES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-opt-card";
      btn.dataset.value = m.id;
      btn.innerHTML = `<span class="opt-title">${m.label}</span><span class="opt-desc">${m.desc}</span>`;
      btn.addEventListener("click", () => {
        config.mode = m.id;
        updateSetupUI();
      });
      els.modeOptions.appendChild(btn);
    }

    // Difficulties
    els.difficultyOptions.innerHTML = "";
    for (const d of DIFFICULTIES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-pill";
      btn.dataset.value = d.id;
      btn.textContent = d.label;
      btn.addEventListener("click", () => {
        config.difficulty = d.id;
        updateSetupUI();
      });
      els.difficultyOptions.appendChild(btn);
    }

    // Continents
    els.continentSelect.innerHTML = "";
    for (const c of CONTINENTS) {
      const opt = document.createElement("option");
      opt.value = c;
      opt.textContent = c === "Tous" ? "Monde entier" : c;
      els.continentSelect.appendChild(opt);
    }
    els.continentSelect.addEventListener("change", () => {
      config.continent = els.continentSelect.value;
      updateSetupUI();
    });

    // Counts
    els.countOptions.innerHTML = "";
    for (const n of [10, 20, 30]) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-pill";
      btn.dataset.value = String(n);
      btn.textContent = `${n}`;
      btn.addEventListener("click", () => {
        config.count = n;
        updateSetupUI();
      });
      els.countOptions.appendChild(btn);
    }

    // Input mode (QCM vs Saisie libre)
    els.inputModeOptions.innerHTML = "";
    for (const item of [
      { id: "qcm", label: "Choix multiples (QCM)" },
      { id: "typing", label: "Saisie libre" }
    ]) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-pill";
      btn.dataset.value = item.id;
      btn.textContent = item.label;
      btn.addEventListener("click", () => {
        config.inputMode = item.id;
        updateSetupUI();
      });
      els.inputModeOptions.appendChild(btn);
    }

    els.startBtn.addEventListener("click", () => startQuiz());
    els.nextBtn.addEventListener("click", () => nextQuestion());
    els.quitBtn.addEventListener("click", () => showSetup());
    els.replayBtn.addEventListener("click", () => startQuiz());
    els.backSetupBtn.addEventListener("click", () => showSetup());
    els.retryMistakesBtn.addEventListener("click", () => {
      if (session.mistakes.length > 0) {
        startQuiz(session.mistakes);
      }
    });

    els.typingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (session.answered) return;
      const val = els.typingInput.value.trim();
      if (!val) return;
      submitTypedAnswer(val);
    });

    updateSetupUI();
  }

  function showView(viewName) {
    els.setupView.hidden = viewName !== "setup";
    els.playView.hidden = viewName !== "play";
    els.summaryView.hidden = viewName !== "summary";
  }

  function showSetup() {
    session.active = false;
    mapApi.clearQuizHighlights();
    mapApi.resetZoom();
    mapApi.setQuizClickHandler(null);
    updateSetupUI();
    showView("setup");
  }

  function buildQuestions(customCountries = null) {
    const pool = getPool();
    session.pool = pool;
    const source = customCountries ? shuffle(customCountries) : shuffle(pool);
    const total = customCountries
      ? source.length
      : Math.min(config.count, source.length);
    const subModes = ["flags", "capitals", "locate", "identify"];

    return source.slice(0, total).map((country, idx) => {
      const type =
        config.mode === "mixed"
          ? subModes[idx % subModes.length]
          : config.mode;
      return { country, type };
    });
  }

  function startQuiz(customCountries = null) {
    session.questions = buildQuestions(customCountries);
    session.index = 0;
    session.score = 0;
    session.streak = 0;
    session.bestStreak = 0;
    session.mistakes = [];
    session.active = true;
    showView("play");
    renderQuestion();
  }

  function renderQuestion() {
    const q = session.questions[session.index];
    const diff = getDifficultyObj();
    session.answered = false;

    // Mise à jour en-tête progression
    const num = session.index + 1;
    const total = session.questions.length;
    els.progressText.textContent = `Question ${num} / ${total}`;
    els.progressFill.style.width = `${((num - 1) / total) * 100}%`;
    els.scoreText.textContent = `Score : ${session.score}`;
    els.streakText.textContent = `Série : ${session.streak}`;

    // Reset zones
    els.questionVisual.innerHTML = "";
    els.questionVisual.hidden = true;
    els.questionHint.textContent = "";
    els.questionHint.hidden = true;
    els.choicesGrid.innerHTML = "";
    els.choicesGrid.hidden = true;
    els.typingForm.hidden = true;
    els.typingInput.value = "";
    els.typingInput.disabled = false;
    els.locatePrompt.hidden = true;
    els.feedbackBox.hidden = true;
    els.nextBtn.hidden = true;

    mapApi.clearQuizHighlights();
    mapApi.setQuizClickHandler(null);

    const { country, type } = q;

    if (type === "flags") {
      els.questionTag.textContent = "Quiz Drapeau";
      els.questionPrompt.textContent = "À quel pays appartient ce drapeau ?";
      els.questionVisual.innerHTML = `<img class="quiz-flag-img" src="${getFlagUrl(country.iso2)}" alt="Drapeau à deviner" />`;
      els.questionVisual.hidden = false;
      if (diff.hints) {
        els.questionHint.textContent = `Indice : ${country.continent}`;
        els.questionHint.hidden = false;
      }
      mapApi.resetZoom();
      renderAnswerInput(country, "name");
    } else if (type === "capitals") {
      els.questionTag.textContent = "Quiz Capitale";
      els.questionPrompt.textContent = `Quelle est la capitale de ce pays : ${country.name} ?`;
      els.questionVisual.innerHTML = `<img class="quiz-flag-img small" src="${getFlagUrl(country.iso2)}" alt="Drapeau de ${country.name}" />`;
      els.questionVisual.hidden = false;
      if (diff.hints) {
        els.questionHint.textContent = `Indice : ${country.continent}`;
        els.questionHint.hidden = false;
      }
      mapApi.highlightQuizTarget(country);
      mapApi.zoomToCountry(country);
      renderAnswerInput(country, "capital");
    } else if (type === "identify") {
      els.questionTag.textContent = "Quiz Pays sur la carte";
      els.questionPrompt.textContent = "Quel est le pays mis en surbrillance sur la carte ?";
      if (diff.hints) {
        els.questionHint.textContent = `Indice : ${country.continent} · Capitale : ${country.capital}`;
        els.questionHint.hidden = false;
      }
      mapApi.highlightQuizTarget(country);
      mapApi.zoomToCountry(country);
      renderAnswerInput(country, "name");
    } else if (type === "locate") {
      els.questionTag.textContent = "Quiz Position sur la carte";
      els.questionPrompt.textContent = `Trouvez et cliquez sur : ${country.name}`;
      if (diff.hints) {
        els.questionVisual.innerHTML = `<img class="quiz-flag-img small" src="${getFlagUrl(country.iso2)}" alt="Drapeau de ${country.name}" />`;
        els.questionVisual.hidden = false;
        els.questionHint.textContent = `Indice : ${country.continent} · Capitale : ${country.capital}`;
        els.questionHint.hidden = false;
      }
      els.locatePrompt.hidden = false;
      mapApi.resetZoom();
      mapApi.setQuizClickHandler((clickedCountry) => {
        if (session.answered || !clickedCountry) return;
        const isCorrect = clickedCountry.id === country.id;
        finalizeAnswer(isCorrect, clickedCountry);
      });
    }
  }

  function renderAnswerInput(country, field) {
    const diff = getDifficultyObj();
    if (config.inputMode === "typing") {
      els.typingForm.hidden = false;
      els.typingInput.placeholder =
        field === "capital"
          ? "Tapez le nom de la capitale..."
          : "Tapez le nom du pays...";
      setTimeout(() => els.typingInput.focus(), 50);
      return;
    }

    // QCM : sélectionne des distracteurs pertinents (même continent en priorité)
    const sameContinent = shuffle(
      session.pool.filter(
        (c) => c.id !== country.id && c.continent === country.continent
      )
    );
    const others = shuffle(
      COUNTRIES.filter(
        (c) => c.id !== country.id && c.continent !== country.continent
      )
    );
    const distractors = [...sameContinent, ...others].slice(0, diff.choices - 1);
    const options = shuffle([country, ...distractors]);

    els.choicesGrid.hidden = false;
    els.choicesGrid.classList.toggle("six-cols", diff.choices >= 6);
    els.choicesGrid.innerHTML = "";

    for (const opt of options) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-choice-btn";
      btn.dataset.id = opt.id;
      btn.textContent = field === "capital" ? opt.capital : opt.name;
      btn.addEventListener("click", () => {
        if (session.answered) return;
        const isCorrect = opt.id === country.id;
        finalizeAnswer(isCorrect, opt, btn);
      });
      els.choicesGrid.appendChild(btn);
    }
  }

  function submitTypedAnswer(rawValue) {
    const q = session.questions[session.index];
    const targetText =
      q.type === "capitals" ? q.country.capital : q.country.name;
    const expectedNorm = normalizeAnswer(targetText);
    const userNorm = normalizeAnswer(rawValue);

    // Accepte aussi la partie avant "/" (ex: Jérusalem-Est / Ramallah) ou avant "(" (ex: Birmanie (Myanmar))
    const aliases = targetText
      .split(/[\/()]/)
      .map((s) => normalizeAnswer(s))
      .filter(Boolean);

    const isCorrect =
      userNorm === expectedNorm || aliases.includes(userNorm);

    els.typingInput.disabled = true;
    finalizeAnswer(isCorrect, null);
  }

  function finalizeAnswer(isCorrect, chosenCountry = null, clickedBtn = null) {
    session.answered = true;
    mapApi.setQuizClickHandler(null);

    const q = session.questions[session.index];
    const { country } = q;

    if (isCorrect) {
      session.score += 1;
      session.streak += 1;
      session.bestStreak = Math.max(session.bestStreak, session.streak);
    } else {
      session.streak = 0;
      if (!session.mistakes.some((m) => m.id === country.id)) {
        session.mistakes.push(country);
      }
    }

    els.scoreText.textContent = `Score : ${session.score}`;
    els.streakText.textContent = `Série : ${session.streak}`;

    // Mise en évidence des boutons QCM
    if (!els.choicesGrid.hidden) {
      els.choicesGrid.querySelectorAll(".quiz-choice-btn").forEach((btn) => {
        btn.disabled = true;
        if (btn.dataset.id === country.id) {
          btn.classList.add("correct");
        } else if (btn === clickedBtn && !isCorrect) {
          btn.classList.add("wrong");
        }
      });
    }

    // Mise en évidence sur la carte
    mapApi.markQuizAnswer(country, isCorrect ? null : chosenCountry);
    mapApi.zoomToCountry(country);

    // Retour pédagogique (drapeau + capitale + nom du pays)
    els.feedbackBox.hidden = false;
    els.feedbackBox.className = `quiz-feedback ${isCorrect ? "is-correct" : "is-wrong"}`;
    const wrongDetail =
      !isCorrect && chosenCountry && q.type === "locate"
        ? `<div class="feedback-sub">Vous avez cliqué sur : <strong>${chosenCountry.name}</strong></div>`
        : "";

    els.feedbackBox.innerHTML = `
      <div class="feedback-status">${isCorrect ? "Bonne réponse !" : "Raté !"}</div>
      ${wrongDetail}
      <div class="feedback-country">
        <img src="${getFlagUrl(country.iso2)}" alt="Drapeau ${country.name}" />
        <div>
          <div class="fb-capital">Capitale : ${country.capital}</div>
          <div class="fb-name">${country.name}</div>
        </div>
      </div>
    `;

    els.nextBtn.textContent =
      session.index + 1 >= session.questions.length
        ? "Voir les résultats"
        : "Question suivante →";
    els.nextBtn.hidden = false;
  }

  function nextQuestion() {
    session.index += 1;
    if (session.index >= session.questions.length) {
      finishQuiz();
    } else {
      renderQuestion();
    }
  }

  function finishQuiz() {
    session.active = false;
    mapApi.clearQuizHighlights();
    mapApi.resetZoom();

    const total = session.questions.length;
    const pct = Math.round((session.score / total) * 100);
    const bestKey = `${config.mode}_${config.difficulty}_${config.continent}`;
    const isNewRecord = saveBestScore(bestKey, pct);

    els.progressFill.style.width = "100%";
    els.summaryScore.textContent = `${session.score} / ${total}`;
    els.summaryPct.textContent = `${pct}%`;
    els.summaryStreak.textContent = `${session.bestStreak}`;
    els.summaryRecord.hidden = !isNewRecord;

    if (session.mistakes.length > 0) {
      els.mistakesWrap.hidden = false;
      els.retryMistakesBtn.hidden = false;
      els.mistakesList.innerHTML = session.mistakes
        .map(
          (c) => `
          <div class="mistake-item">
            <img src="${getFlagUrl(c.iso2)}" alt="Drapeau ${c.name}" />
            <div>
              <div class="mistake-capital">Capitale : ${c.capital}</div>
              <div class="mistake-name">${c.name}</div>
            </div>
          </div>
        `
        )
        .join("");
    } else {
      els.mistakesWrap.hidden = true;
      els.retryMistakesBtn.hidden = true;
    }

    showView("summary");
  }

  initSetupControls();

  return {
    open() {
      els.panel.hidden = false;
      showSetup();
    },
    close() {
      session.active = false;
      els.panel.hidden = true;
      mapApi.clearQuizHighlights();
      mapApi.setQuizClickHandler(null);
    },
    isActive() {
      return !els.panel.hidden;
    }
  };
}
