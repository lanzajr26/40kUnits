import { renderUnitView } from "/js/unit.js";

const EC_UNITS = [
  { name: "Lord Exultant", wahapediaPath: "/wh40k10ed/factions/emperor-s-children/Lord-Exultant" },
  { name: "Lucius the Eternal", wahapediaPath: "/wh40k10ed/factions/emperor-s-children/Lucius-the-Eternal" },
  { name: "Daemon Prince", wahapediaPath: "/wh40k10ed/factions/emperor-s-children/Daemon-Prince" },
  { name: "Noise Marines", wahapediaPath: "/wh40k10ed/factions/emperor-s-children/Noise-Marines" },
  { name: "Legionaries", wahapediaPath: "/wh40k10ed/factions/emperor-s-children/Legionaries" },
  { name: "Chaos Rhino", wahapediaPath: "/wh40k10ed/factions/emperor-s-children/Chaos-Rhino" }
];

const elements = {
  armyView: document.getElementById("view-army"),
  unitView: document.getElementById("view-unit"),
  unitList: document.getElementById("unit-list"),
  unitName: document.getElementById("unit-name"),
  unitMeta: document.getElementById("unit-meta"),
  backButton: document.getElementById("back-button"),
  phaseTabs: document.getElementById("phase-tabs"),
  abilityList: document.getElementById("ability-list"),
  weaponList: document.getElementById("weapon-list"),
  status: document.getElementById("status")
};

const state = {
  activePhase: "Command",
  currentUnitData: null
};

function setStatus(message, isError = false) {
  if (!message) {
    elements.status.textContent = "";
    elements.status.classList.add("hidden");
    elements.status.classList.remove("error");
    return;
  }

  elements.status.textContent = message;
  elements.status.classList.remove("hidden");
  elements.status.classList.toggle("error", Boolean(isError));
}

function showUnitView() {
  elements.armyView.classList.add("hidden");
  elements.unitView.classList.remove("hidden");
}

function showArmyView() {
  elements.unitView.classList.add("hidden");
  elements.armyView.classList.remove("hidden");
}

function renderCurrentUnit() {
  if (!state.currentUnitData) {
    return;
  }

  renderUnitView({
    unitData: state.currentUnitData,
    activePhase: state.activePhase,
    onPhaseChange: (phase) => {
      state.activePhase = phase;
      renderCurrentUnit();
    },
    elements
  });
}

async function loadUnit(unit) {
  state.activePhase = "Command";
  showUnitView();
  setStatus("Loading datasheet...", false);

  try {
    const endpoint = `/api/unit?wahapediaPath=${encodeURIComponent(unit.wahapediaPath)}`;
    const response = await fetch(endpoint);
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      throw new Error(payload.error || `HTTP ${response.status}`);
    }

    state.currentUnitData = await response.json();
    setStatus("", false);
    renderCurrentUnit();
  } catch (error) {
    elements.unitName.textContent = unit.name;
    elements.unitMeta.textContent = unit.wahapediaPath;
    setStatus(`Failed to load unit: ${error.message}`, true);
    elements.abilityList.innerHTML = "";
    elements.weaponList.innerHTML = "";
  }
}

function renderUnitButtons() {
  elements.unitList.innerHTML = "";

  EC_UNITS.forEach((unit) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "unit-button";

    const title = document.createElement("span");
    title.className = "unit-title";
    title.textContent = unit.name;

    const hint = document.createElement("span");
    hint.className = "unit-hint";
    hint.textContent = "Open phase-by-phase profile";

    button.append(title, hint);
    button.addEventListener("click", () => loadUnit(unit));

    elements.unitList.appendChild(button);
  });
}

function init() {
  renderUnitButtons();
  elements.backButton.addEventListener("click", () => {
    showArmyView();
    setStatus("", false);
  });
}

init();
