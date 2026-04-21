import { renderUnitView } from "/js/unit.js";
import { getDetachmentOptions } from "/js/detachments.js";

const EC_UNITS = [
  { name: "Chaos Rhino", wahapediaPath: "/wh40k10ed/factions/emperor-s-children/Chaos-Rhino" },
  { name: "Chaos Terminators", wahapediaPath: "/wh40k10ed/factions/emperor-s-children/Chaos-Terminators" },
  {
    name: "Daemon Prince of Slaanesh with Wings",
    wahapediaPath: "/wh40k10ed/factions/emperor-s-children/Daemon-Prince-of-Slaanesh-with-Wings"
  },
  { name: "Defiler", wahapediaPath: "/wh40k10ed/factions/emperor-s-children/Defiler" },
  { name: "Flawless Blades", wahapediaPath: "/wh40k10ed/factions/emperor-s-children/Flawless-Blades" },
  { name: "Fulgrim", wahapediaPath: "/wh40k10ed/factions/emperor-s-children/Fulgrim" },
  { name: "Infractors", wahapediaPath: "/wh40k10ed/factions/emperor-s-children/Infractors" },
  { name: "Lord Exultant", wahapediaPath: "/wh40k10ed/factions/emperor-s-children/Lord-Exultant" },
  { name: "Lord Kakophonist", wahapediaPath: "/wh40k10ed/factions/emperor-s-children/Lord-Kakophonist" },
  { name: "Lucius the Eternal", wahapediaPath: "/wh40k10ed/factions/emperor-s-children/Lucius-the-Eternal" },
  { name: "Maulerfiend", wahapediaPath: "/wh40k10ed/factions/emperor-s-children/Maulerfiend" },
  { name: "Noise Marines", wahapediaPath: "/wh40k10ed/factions/emperor-s-children/Noise-Marines" },
  { name: "Sorcerer", wahapediaPath: "/wh40k10ed/factions/emperor-s-children/Sorcerer" },
  { name: "Tormentors", wahapediaPath: "/wh40k10ed/factions/emperor-s-children/Tormentors" }
];

const elements = {
  armyView: document.getElementById("view-army"),
  unitView: document.getElementById("view-unit"),
  unitList: document.getElementById("unit-list"),
  unitSelect: document.getElementById("unit-select"),
  unitName: document.getElementById("unit-name"),
  unitStatline: document.getElementById("unit-statline"),
  unitKeywords: document.getElementById("unit-keywords"),
  unitMeta: document.getElementById("unit-meta"),
  backButton: document.getElementById("back-button"),
  detachmentSelect: document.getElementById("detachment-select"),
  phaseTabs: document.getElementById("phase-tabs"),
  factionAbilityList: document.getElementById("faction-ability-list"),
  abilityList: document.getElementById("ability-list"),
  detachmentAbilityList: document.getElementById("detachment-ability-list"),
  detachmentStratagemList: document.getElementById("detachment-stratagem-list"),
  coreStratagemList: document.getElementById("core-stratagem-list"),
  weaponList: document.getElementById("weapon-list"),
  status: document.getElementById("status"),
  syncButton: document.getElementById("sync-button"),
  syncStatus: document.getElementById("sync-status")
};

const state = {
  activePhase: "Command",
  activeDetachmentId: "peerless-bladesmen",
  currentUnit: null,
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

  if (state.currentUnit) {
    elements.unitSelect.value = state.currentUnit.wahapediaPath;
  }

  renderUnitView({
    unitData: state.currentUnitData,
    unit: state.currentUnitData,
    activePhase: state.activePhase,
    activeDetachmentId: state.activeDetachmentId,
    onPhaseChange: (phase) => {
      state.activePhase = phase;
      renderCurrentUnit();
    },
    elements
  });
}

async function loadUnit(unit) {
  state.activePhase = "Command";
  state.currentUnit = unit;
  elements.unitSelect.value = unit.wahapediaPath;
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
    elements.unitStatline.innerHTML = "";
    elements.unitKeywords.textContent = "";
    elements.unitMeta.textContent = unit.wahapediaPath;
    setStatus(`Failed to load unit: ${error.message}`, true);
    elements.factionAbilityList.innerHTML = "";
    elements.abilityList.innerHTML = "";
    elements.weaponList.innerHTML = "";
    elements.detachmentAbilityList.innerHTML = "";
    elements.detachmentStratagemList.innerHTML = "";
    elements.coreStratagemList.innerHTML = "";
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

function renderUnitOptions() {
  elements.unitSelect.innerHTML = "";

  EC_UNITS.forEach((unit) => {
    const option = document.createElement("option");
    option.value = unit.wahapediaPath;
    option.textContent = unit.name;
    elements.unitSelect.appendChild(option);
  });
}

function findUnitByPath(wahapediaPath) {
  return EC_UNITS.find((unit) => unit.wahapediaPath === wahapediaPath) || null;
}

function renderDetachmentOptions() {
  elements.detachmentSelect.innerHTML = "";

  getDetachmentOptions().forEach((detachment) => {
    const option = document.createElement("option");
    option.value = detachment.id;
    option.textContent = detachment.name;
    elements.detachmentSelect.appendChild(option);
  });

  elements.detachmentSelect.value = state.activeDetachmentId;
}

async function syncFromWahapedia() {
  elements.syncButton.disabled = true;
  elements.syncButton.textContent = "Syncing...";
  elements.syncStatus.textContent = "";
  elements.syncStatus.classList.remove("hidden", "error");

  try {
    const response = await fetch("/api/sync", { method: "POST" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const result = await response.json();

    const failText = result.failed.length
      ? ` ${result.failed.length} failed: ${result.failed.map((f) => f.name).join(", ")}.`
      : "";
    elements.syncStatus.textContent = `Sync complete. ${result.synced} units updated.${failText}`;
    if (result.failed.length) elements.syncStatus.classList.add("error");
  } catch (error) {
    elements.syncStatus.textContent = `Sync failed: ${error.message}`;
    elements.syncStatus.classList.add("error");
  } finally {
    elements.syncButton.disabled = false;
    elements.syncButton.textContent = "Resync Rosters";
  }
}

function init() {
  renderUnitOptions();
  renderDetachmentOptions();
  renderUnitButtons();
  elements.unitSelect.addEventListener("change", (event) => {
    const selectedUnit = findUnitByPath(event.target.value);
    if (selectedUnit) {
      loadUnit(selectedUnit);
    }
  });
  elements.detachmentSelect.addEventListener("change", (event) => {
    state.activeDetachmentId = event.target.value;
    renderCurrentUnit();
  });
  elements.backButton.addEventListener("click", () => {
    showArmyView();
    setStatus("", false);
  });
  elements.syncButton.addEventListener("click", syncFromWahapedia);
}

init();
