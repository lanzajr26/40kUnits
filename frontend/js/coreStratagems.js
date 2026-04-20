const CORE_STRATAGEMS = [
  {
    name: "Command Re-roll",
    kind: "Battle Tactic Stratagem",
    cp: "1CP",
    description: "Any phase, after an Advance roll, Charge roll, Desperate Escape test, Hazardous test, hit roll, wound roll, damage roll, saving throw, or attacks characteristic roll for a unit or model from your army. Re-roll that one roll, test, or saving throw.",
    phases: ["Command", "Movement", "Shooting", "Charge", "Fight"],
    appliesTo: () => true
  },
  {
    name: "Counter-offensive",
    kind: "Strategic Ploy Stratagem",
    cp: "2CP",
    description: "Fight phase, just after an enemy unit has fought. One of your units in Engagement Range that has not yet fought this phase fights next.",
    phases: ["Fight"],
    appliesTo: () => true
  },
  {
    name: "Epic Challenge",
    kind: "Epic Deed Stratagem",
    cp: "1CP",
    description: "Fight phase, when one of your Character units that is within Engagement Range of an Attached unit is selected to fight. One Character model in that unit gains Precision on all melee attacks until end of phase.",
    phases: ["Fight"],
    appliesTo: (unit) => hasTag(unit, "character")
  },
  {
    name: "Insane Bravery",
    kind: "Epic Deed Stratagem",
    cp: "1CP",
    description: "Battle-shock step of your Command phase, just before one of your units takes a Battle-shock test. That unit automatically passes. This can only be used once per battle.",
    phases: ["Command"],
    appliesTo: () => true
  },
  {
    name: "Grenade",
    kind: "Wargear Stratagem",
    cp: "1CP",
    description: "Your Shooting phase. One of your Grenades units that has not Advanced, Fallen Back, or shot, and is not in Engagement Range, can throw a grenade: pick one visible enemy within 8 inches of one Grenades model in that unit and roll six D6; each 4+ inflicts 1 mortal wound.",
    phases: ["Shooting"],
    appliesTo: (unit) => hasTag(unit, "grenades")
  },
  {
    name: "Tank Shock",
    kind: "Strategic Ploy Stratagem",
    cp: "1CP",
    description: "Your Charge phase, just after one of your Vehicle units ends a Charge move. Select an enemy in Engagement Range and one Vehicle model in your unit; roll D6 equal to that model's Toughness and each 5+ deals 1 mortal wound, to a maximum of 6.",
    phases: ["Charge"],
    appliesTo: (unit) => hasTag(unit, "vehicle")
  },
  {
    name: "Rapid Ingress",
    kind: "Strategic Ploy Stratagem",
    cp: "1CP",
    description: "End of your opponent's Movement phase. One of your units in Reserves can arrive as if it were your Reinforcements step; units with Deep Strike can use that rule even though it is not your Movement phase.",
    phases: ["Movement"],
    appliesTo: () => true
  },
  {
    name: "Fire Overwatch",
    kind: "Strategic Ploy Stratagem",
    cp: "1CP",
    description: "Your opponent's Movement or Charge phase, after an enemy is set up, starts or ends a move, or declares a charge. One of your units within 24 inches that would be eligible to shoot can shoot that enemy as if it were your Shooting phase. This cannot target Titanic units, only hits on unmodified 6s, and can only be used once per turn.",
    phases: ["Movement", "Charge"],
    appliesTo: (unit) => !hasTag(unit, "titanic")
  },
  {
    name: "Go to Ground",
    kind: "Battle Tactic Stratagem",
    cp: "1CP",
    description: "Your opponent's Shooting phase, after an enemy selects targets. One of your targeted Infantry units gains a 6+ invulnerable save and the Benefit of Cover until end of phase.",
    phases: ["Shooting"],
    appliesTo: (unit) => hasTag(unit, "infantry")
  },
  {
    name: "Smokescreen",
    kind: "Wargear Stratagem",
    cp: "1CP",
    description: "Your opponent's Shooting phase, after an enemy selects targets. One of your targeted Smoke units gains the Benefit of Cover and Stealth until end of phase.",
    phases: ["Shooting"],
    appliesTo: (unit) => hasTag(unit, "smoke")
  },
  {
    name: "Heroic Intervention",
    kind: "Strategic Ploy Stratagem",
    cp: "1CP",
    description: "Your opponent's Charge phase, just after an enemy ends a Charge move. One of your units within 6 inches that would be eligible to charge that enemy can immediately declare and resolve a charge against only that unit. Vehicles can only use this if they are Walkers, and successful charges do not gain a Charge bonus.",
    phases: ["Charge"],
    appliesTo: (unit) => !hasTag(unit, "vehicle") || hasTag(unit, "walker")
  }
];

function hasTag(unit, tag) {
  return Array.isArray(unit?.tags) && unit.tags.includes(tag);
}

function withDisplayMetadata(entry) {
  const suffix = entry.cp ? ` | ${entry.cp}` : "";

  return {
    ...entry,
    body: `${entry.kind}${suffix}. ${entry.description}`
  };
}

export function getCoreStratagemsViewModel(unit, activePhase) {
  const filterForPhase = (entry) => activePhase === "All" || entry.phases.includes(activePhase);
  const filterForUnit = (entry) => !entry.appliesTo || entry.appliesTo(unit);

  return CORE_STRATAGEMS.filter(filterForUnit).filter(filterForPhase).map(withDisplayMetadata);
}