import { filterByPhase, getTabPhases } from "/js/phaseFilter.js";

function clearChildren(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

function createCard(title, body) {
  const article = document.createElement("article");
  article.className = "card";

  const h4 = document.createElement("h4");
  h4.textContent = title;

  const p = document.createElement("p");
  p.textContent = body || "No details available.";

  article.append(h4, p);
  return article;
}

function createWeaponCard(weapon) {
  const article = document.createElement("article");
  article.className = "card weapon-card";

  const title = document.createElement("h4");
  title.textContent = weapon.name;

  const type = document.createElement("p");
  type.className = "weapon-type";
  type.textContent = weapon.type || "Unknown type";

  const table = document.createElement("table");
  table.className = "weapon-stats";

  const tbody = document.createElement("tbody");
  const rows = [
    ["Range", weapon.stats?.range],
    ["Attacks", weapon.stats?.attacks],
    ["Skill", weapon.stats?.skill],
    ["Strength", weapon.stats?.strength],
    ["AP", weapon.stats?.ap],
    ["Damage", weapon.stats?.damage]
  ];

  rows.forEach(([label, value]) => {
    const tr = document.createElement("tr");
    const th = document.createElement("th");
    th.textContent = label;
    const td = document.createElement("td");
    td.textContent = value || "-";
    tr.append(th, td);
    tbody.appendChild(tr);
  });

  table.appendChild(tbody);

  const abilities = document.createElement("p");
  abilities.textContent = weapon.abilities || "No weapon abilities listed.";

  article.append(title, type, table, abilities);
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

export function renderUnitView({
  unitData,
  activePhase,
  onPhaseChange,
  elements
}) {
  elements.unitName.textContent = unitData.name || "Unknown Unit";
  elements.unitMeta.textContent = `Source: ${unitData.sourcePath}`;

  renderPhaseTabs(elements.phaseTabs, activePhase, onPhaseChange);

  const filtered = filterByPhase(unitData, activePhase);

  renderList(
    elements.abilityList,
    filtered.abilities,
    (ability) => createCard(ability.name, ability.description),
    "No abilities in this phase."
  );

  renderList(
    elements.weaponList,
    filtered.weapons,
    createWeaponCard,
    "No weapons used in this phase."
  );
}
