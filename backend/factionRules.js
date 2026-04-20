const FACTION_RULES = {
  "emperor's children": [
    {
      name: "Thrill Seekers",
      kind: "Faction Rule",
      description:
        "If your Army Faction is EMPEROR'S CHILDREN, this unit is eligible to shoot and declare a charge in a turn in which it Advanced or Fell Back, but when doing so: it cannot target a unit it was within Engagement Range of at the start of the turn, and it cannot target a unit that was the target of another unit's charge or attack this phase."
    }
  ]
};

function normalizeFactionKey(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function getFactionRules(factionName) {
  const key = normalizeFactionKey(factionName);
  return (FACTION_RULES[key] || []).map((rule) => ({ ...rule }));
}

module.exports = {
  getFactionRules,
  normalizeFactionKey
};