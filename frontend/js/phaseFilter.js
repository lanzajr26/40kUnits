const TAB_PHASES = ["Command", "Movement", "Shooting", "Charge", "Fight", "All"];

function isPassiveAbility(ability) {
  return Array.isArray(ability.phases) && ability.phases.includes("Passive");
}

export function getTabPhases() {
  return TAB_PHASES;
}

export function filterByPhase(unitData, phase) {
  if (!unitData) {
    return { abilities: [], weapons: [] };
  }

  if (phase === "All") {
    return {
      abilities: unitData.abilities || [],
      weapons: unitData.weapons || []
    };
  }

  const abilities = (unitData.abilities || []).filter((ability) => {
    if (!Array.isArray(ability.phases)) {
      return false;
    }
    return ability.phases.includes(phase) || isPassiveAbility(ability);
  });

  const weapons = (unitData.weapons || []).filter((weapon) => {
    if (!Array.isArray(weapon.phases)) {
      return false;
    }
    return weapon.phases.includes(phase);
  });

  return { abilities, weapons };
}
