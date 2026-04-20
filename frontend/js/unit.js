import { filterByPhase, getTabPhases } from "/js/phaseFilter.js";
import { getDetachmentViewModel } from "/js/detachments.js";
import { getCoreStratagemsViewModel } from "/js/coreStratagems.js";
import { getFactionRules } from "/js/factionRules.js";
import { getWeaponAbilitySummary } from "/js/weaponAbilityRules.js";

const WEAPON_ABILITY_SUFFIX_PATTERNS = [
  /anti-[a-z -]+\s+\d\+/i,
  /assault/i,
  /blast/i,
  /devastating wounds/i,
  /extra attacks/i,
  /hazardous/i,
  /heavy/i,
  /ignores cover/i,
  /indirect fire/i,
  /lance/i,
  /lethal hits/i,
  /melta\s+\d+/i,
  /one shot/i,
  /pistol/i,
  /precision/i,
  /psychic/i,
  /rapid fire\s+\d+/i,
  /sustained hits\s+\d+/i,
  /torrent/i,
  /twin-linked/i
];

const STATLINE_FIELDS = [
  { key: "movement", label: "M" },
  { key: "toughness", label: "T" },
  { key: "save", label: "Sv" },
  { key: "wounds", label: "W" },
  { key: "leadership", label: "Ld" },
  { key: "objectiveControl", label: "OC" },
  { key: "invulnerableSave", label: "Inv" }
];

function clearChildren(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

function toDisplayLabel(value) {
  return String(value || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => (/^\d/.test(part) ? part : `${part.charAt(0).toUpperCase()}${part.slice(1).toLowerCase()}`))
    .join(" ");
}

function normalizeWeaponDisplay(weapon) {
  const initialName = String(weapon?.name || "").trim();
  const initialAbilities = String(weapon?.abilities || "").trim();

  if (initialAbilities || !initialName) {
    return {
      name: initialName,
      abilities: initialAbilities
    };
  }

  const extractedAbilities = [];
  let remainingName = initialName;
  let matched = true;

  while (matched) {
    matched = false;

    for (const pattern of WEAPON_ABILITY_SUFFIX_PATTERNS) {
      const suffixMatch = remainingName.match(new RegExp(`(?:\\s+|,\\s*)(${pattern.source})$`, "i"));
      if (!suffixMatch) {
        continue;
      }

      extractedAbilities.unshift(toDisplayLabel(suffixMatch[1]));
      remainingName = remainingName.slice(0, suffixMatch.index).trim();
      matched = true;
      break;
    }
  }

  return {
    name: remainingName || initialName,
    abilities: extractedAbilities.join(", ")
  };
}

function createCard(title, body, meta = "") {
  const article = document.createElement("article");
  article.className = "card";

  const h4 = document.createElement("h4");
  h4.textContent = title;

  const detail = document.createElement("p");
  detail.className = "card-meta";
  detail.textContent = meta;

  const p = document.createElement("p");
  p.textContent = body || "No details available.";

  article.append(h4);
  if (meta) {
    article.append(detail);
  }
  article.append(p);
  return article;
}

function splitWeaponAbilities(abilitiesText) {
  return String(abilitiesText || "")
    .split(",")
    .map((ability) => ability.trim())
    .filter(Boolean);
}

function createWeaponAbilitiesContent(abilitiesText) {
  const container = document.createElement("div");
  container.className = "weapon-abilities";

  const abilities = splitWeaponAbilities(abilitiesText);
  if (!abilities.length) {
    const empty = document.createElement("p");
    empty.textContent = "No weapon abilities listed.";
    container.appendChild(empty);
    return container;
  }

  abilities.forEach((abilityName) => {
    const chip = document.createElement("span");
    chip.className = "weapon-ability-chip";
    chip.tabIndex = 0;
    chip.textContent = abilityName;

    const summary = getWeaponAbilitySummary(abilityName);
    if (summary) {
      chip.setAttribute("aria-label", `${abilityName}: ${summary}`);

      const tooltip = document.createElement("span");
      tooltip.className = "weapon-ability-tooltip";
      tooltip.textContent = summary;
      chip.appendChild(tooltip);
    }

    container.appendChild(chip);
  });

  return container;
}

function createWeaponCard(weapon) {
  const article = document.createElement("article");
  article.className = "card weapon-card";
  const displayWeapon = normalizeWeaponDisplay(weapon);

  const header = document.createElement("div");
  header.className = "weapon-head";

  const title = document.createElement("h4");
  title.textContent = displayWeapon.name;

  const type = document.createElement("p");
  type.className = "weapon-type";
  type.textContent = weapon.type || "Unknown type";

  header.append(title, type);

  const profile = document.createElement("div");
  profile.className = "weapon-profile";

  const rows = [
    ["Range", weapon.stats?.range],
    ["Attacks", weapon.stats?.attacks],
    ["Skill", weapon.stats?.skill],
    ["Strength", weapon.stats?.strength],
    ["AP", weapon.stats?.ap],
    ["Damage", weapon.stats?.damage]
  ];

  rows.forEach(([label, value]) => {
    const block = document.createElement("div");
    block.className = "weapon-stat-block";

    const statLabel = document.createElement("strong");
    statLabel.textContent = label;

    const statValue = document.createElement("span");
    statValue.textContent = value || "-";

    block.append(statLabel, statValue);
    profile.appendChild(block);
  });

  const abilities = createWeaponAbilitiesContent(displayWeapon.abilities);

  article.append(header, profile, abilities);
  return article;
}

function renderPhaseTabs(container, activePhase, onChange) {
  clearChildren(container);
  getTabPhases().forEach((phase) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `phase-tab ${phase === activePhase ? "active" : ""}`;
    button.textContent = phase;
    button.addEventListener("click", () => onChange(phase));
    container.appendChild(button);
  });
}

function renderList(container, items, creator, emptyMessage) {
  clearChildren(container);
  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = emptyMessage;
    container.appendChild(empty);
    return;
  }

  items.forEach((item) => container.appendChild(creator(item)));
}

function renderUnitStatline(container, statline = {}) {
  clearChildren(container);

  const fields = STATLINE_FIELDS.filter(({ key }) => {
    if (key === "invulnerableSave") {
      return Boolean(statline[key]);
    }

    return true;
  });

  fields.forEach(({ key, label }) => {
    const item = document.createElement("div");
    item.className = "unit-stat";

    const statLabel = document.createElement("span");
    statLabel.className = "unit-stat-label";
    statLabel.textContent = label;

    const statValue = document.createElement("span");
    statValue.className = "unit-stat-value";
    statValue.textContent = statline[key] || "-";

    item.append(statLabel, statValue);
    container.appendChild(item);
  });
}

function renderUnitKeywords(container, keywords = []) {
  const displayKeywords = keywords.map((keyword) => toDisplayLabel(keyword)).filter(Boolean);
  container.textContent = displayKeywords.length ? `Keywords: ${displayKeywords.join(", ")}` : "Keywords: -";
}

function getAbilityDescription(ability) {
  const rawDescription = String(ability?.description || "").trim();
  if (!rawDescription || rawDescription === ability?.name) {
    return "No details available.";
  }

  return rawDescription;
}

function getFactionAbilities(unitData) {
  const serverRules = Array.isArray(unitData?.factionAbilities) ? unitData.factionAbilities : [];
  if (serverRules.length) {
    return serverRules;
  }

  return getFactionRules(unitData?.faction);
}

function normalizeAbilityKey(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function getNonFactionAbilities(unitData, abilities) {
  const factionAbilities = getFactionAbilities(unitData);
  const factionRuleNames = new Set(factionAbilities.map((ability) => normalizeAbilityKey(ability.name)));
  const factionRuleDescriptions = factionAbilities.map((ability) => normalizeAbilityKey(ability.description));
  const unitFaction = normalizeAbilityKey(unitData?.faction);

  return abilities.filter((ability) => {
    const abilityName = normalizeAbilityKey(ability?.name);
    const abilityDescription = normalizeAbilityKey(ability?.description);

    if (factionRuleNames.has(abilityName)) {
      return false;
    }

    if (factionRuleDescriptions.includes(abilityDescription)) {
      return false;
    }

    if (Array.from(factionRuleNames).some((ruleName) => abilityDescription.includes(ruleName))) {
      return false;
    }

    if (unitFaction && abilityDescription.startsWith(`if your army faction is ${unitFaction}`)) {
      return false;
    }

    if (abilityDescription.startsWith("faction:")) {
      return false;
    }

    return true;
  });
}

export function renderUnitView({
  unit,
  unitData,
  activePhase,
  activeDetachmentId,
  onPhaseChange,
  elements
}) {
  elements.unitName.textContent = unitData.name || "Unknown Unit";
  renderUnitStatline(elements.unitStatline, unitData.statline);
  renderUnitKeywords(elements.unitKeywords, unitData.keywords);
  elements.unitMeta.textContent = `Source: ${unitData.sourcePath}`;
  elements.detachmentSelect.value = activeDetachmentId;

  renderPhaseTabs(elements.phaseTabs, activePhase, onPhaseChange);

  const filtered = filterByPhase(unitData, activePhase);
  const detachment = getDetachmentViewModel(unitData, activeDetachmentId, activePhase);
  const coreStratagems = getCoreStratagemsViewModel(unitData, activePhase);
  const factionAbilities = getFactionAbilities(unitData);
  const nonFactionAbilities = getNonFactionAbilities(unitData, filtered.abilities || []);

  renderList(
    elements.factionAbilityList,
    factionAbilities,
    (ability) => createCard(ability.name, getAbilityDescription(ability), ability.kind),
    "No faction rules available."
  );

  renderList(
    elements.abilityList,
    nonFactionAbilities,
    (ability) => createCard(ability.name, getAbilityDescription(ability)),
    "No abilities in this phase."
  );

  renderList(
    elements.weaponList,
    filtered.weapons,
    createWeaponCard,
    "No weapons used in this phase."
  );

  renderList(
    elements.detachmentAbilityList,
    detachment.abilities,
    (ability) => createCard(ability.name, ability.body, ability.kind),
    activeDetachmentId === "none" ? "No detachment selected." : "No detachment effects in this phase."
  );

  renderList(
    elements.detachmentStratagemList,
    detachment.stratagems,
    (stratagem) => createCard(stratagem.name, stratagem.body, stratagem.kind),
    activeDetachmentId === "none" ? "No detachment selected." : "No detachment stratagems in this phase."
  );

  renderList(
    elements.coreStratagemList,
    coreStratagems,
    (stratagem) => createCard(stratagem.name, stratagem.body, stratagem.kind),
    "No core stratagems for this unit in this phase."
  );
}
