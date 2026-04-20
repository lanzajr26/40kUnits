const DETACHMENTS = [
  {
    id: "peerless-bladesmen",
    name: "Peerless Bladesmen",
    abilities: [
      {
        name: "Exquisite Swordsmanship",
        kind: "Detachment Rule",
        description: "In the Fight phase, a unit that charged this turn can choose either Lethal Hits or Sustained Hits 1 for its melee weapons.",
        phases: ["Fight"],
        appliesTo: () => true
      },
      {
        name: "Faultless Opportunist",
        kind: "Enhancement",
        description: "Character bearer only. The bearer’s unit can use Heroic Intervention for 0CP, even if another unit already used that Stratagem this phase.",
        phases: ["Charge"],
        appliesTo: (unit) => hasTag(unit, "character")
      },
      {
        name: "Blinding Speed",
        kind: "Enhancement",
        description: "Character bearer only. Once per battle at the start of the Fight phase, the bearer’s unit gains Fights First until end of phase.",
        phases: ["Fight"],
        appliesTo: (unit) => hasTag(unit, "character")
      },
      {
        name: "Distortion",
        kind: "Enhancement",
        description: "Character bearer only. The bearer’s melee weapons gain +1 Attacks and +1 Damage.",
        phases: ["Fight"],
        appliesTo: (unit) => hasTag(unit, "character")
      },
      {
        name: "Rise to the Challenge",
        kind: "Enhancement",
        description: "Infantry character bearer only. Once per battle at the end of the Fight phase, if the bearer is within Engagement Range of three or more enemy models, it can fight again and still choose an Exquisite Swordsmanship option for those attacks.",
        phases: ["Fight"],
        appliesTo: (unit) => hasTag(unit, "character") && hasTag(unit, "infantry")
      }
    ],
    stratagems: [
      {
        name: "Deft Parry",
        kind: "Battle Tactic Stratagem",
        cp: "1CP",
        description: "Fight phase, after an enemy unit selects its targets. A targeted Emperor's Children unit is harder to strike: attacks against it are at -1 to hit until end of phase.",
        phases: ["Fight"],
        appliesTo: () => true
      },
      {
        name: "Death Ecstasy",
        kind: "Strategic Ploy Stratagem",
        cp: "2CP",
        description: "Fight phase, after an enemy unit selects its targets. Models destroyed from the targeted unit that have not fought this phase can fight before being removed.",
        phases: ["Fight"],
        appliesTo: () => true
      },
      {
        name: "Incessant Violence",
        kind: "Battle Tactic Stratagem",
        cp: "1CP",
        description: "Fight phase, just before your unit consolidates. That unit can consolidate up to 6 inches instead of 3, as long as it ends in Engagement Range of an enemy unit.",
        phases: ["Fight"],
        appliesTo: () => true
      },
      {
        name: "Cruel Bladesman",
        kind: "Battle Tactic Stratagem",
        cp: "1CP",
        description: "Fight phase. A unit that charged this turn and has not fought yet improves the Armour Penetration of its melee weapons by 1 for the phase.",
        phases: ["Fight"],
        appliesTo: () => true
      },
      {
        name: "Terrifying Spectacle",
        kind: "Strategic Ploy Stratagem",
        cp: "1CP",
        description: "Opponent's Command phase. A unit that charged last turn and destroyed an enemy unit in the previous Fight phase forces nearby enemies to take Battle-shock tests, with an extra penalty for units below half-strength.",
        phases: ["Command"],
        appliesTo: () => true
      },
      {
        name: "Cut Down the Weak",
        kind: "Strategic Ploy Stratagem",
        cp: "2CP",
        description: "Opponent's Movement phase, after an enemy Falls Back. A nearby eligible unit can declare a charge against that enemy; walkers qualify, but non-walker vehicles do not.",
        phases: ["Movement"],
        appliesTo: (unit) => !hasTag(unit, "vehicle") || hasTag(unit, "walker")
      }
    ]
  },
  {
    id: "coterie-of-the-conceited",
    name: "Coterie of the Conceited",
    abilities: [
      {
        name: "Pledges to the Dark Prince",
        kind: "Detachment Rule",
        description: "At the start of each battle round, if your Warlord is on the battlefield, you pledge how many enemy units will be destroyed. Meeting that pledge earns Pact points; failing it wounds your Warlord. Pact points stack bonuses, from hit re-rolls at 1+, to wound re-rolls at 3+, to Lethal Hits and Sustained Hits 1 in melee at 5+, and Critical Hits on 5+ at 7+.",
        phases: ["Command", "Movement", "Shooting", "Charge", "Fight"],
        appliesTo: () => true
      },
      {
        name: "Pledge of Eternal Servitude",
        kind: "Enhancement",
        description: "Character bearer only. The first time the bearer is destroyed, take a Leadership test at the end of the phase; if passed, it returns to the battlefield as close as possible to where it fell, not in Engagement Range, with D6 remaining wounds.",
        phases: ["Command", "Movement", "Shooting", "Charge", "Fight"],
        appliesTo: (unit) => hasTag(unit, "character")
      },
      {
        name: "Pledge of Dark Glory",
        kind: "Enhancement",
        description: "Character bearer only. While the bearer is leading a unit, that unit gains +1 Leadership and +1 Objective Control.",
        phases: ["Command"],
        appliesTo: (unit) => hasTag(unit, "character")
      },
      {
        name: "Pledge of Mortal Pain",
        kind: "Enhancement",
        description: "Character bearer only. At the start of your Shooting phase, pick one visible enemy within 12 inches; it takes a Leadership test, with an extra penalty if Battle-shocked, and suffers 3 mortal wounds if it fails.",
        phases: ["Shooting"],
        appliesTo: (unit) => hasTag(unit, "character")
      },
      {
        name: "Pledge of Unholy Fortune",
        kind: "Enhancement",
        description: "Character bearer only. Once per turn, after a hit roll, wound roll or saving throw for the bearer's unit, if the bearer is not Battle-shocked, you can change that result to an unmodified 6.",
        phases: ["Shooting", "Fight"],
        appliesTo: (unit) => hasTag(unit, "character")
      }
    ],
    stratagems: [
      {
        name: "Protection of the Dark Prince",
        kind: "Strategic Ploy Stratagem",
        cp: "1CP",
        description: "Any phase, just after a model in your unit has an attack or mortal wound allocated to it. Until end of phase, the unit gains Feel No Pain 6+, and Feel No Pain 4+ against mortal wounds.",
        phases: ["Command", "Movement", "Shooting", "Charge", "Fight"],
        appliesTo: () => true
      },
      {
        name: "Unshakeable Opponents",
        kind: "Epic Deed Stratagem",
        cp: "1CP",
        description: "Command phase. Until end of turn, the chosen unit can ignore modifiers to Ballistic Skill or Weapon Skill, and to hit and wound rolls.",
        phases: ["Command"],
        appliesTo: () => true
      },
      {
        name: "Embrace the Pain",
        kind: "Strategic Ploy Stratagem",
        cp: "1CP",
        description: "Start of the Fight phase. An Emperor's Children Infantry unit forces enemy models in Engagement Range to direct their attacks into it.",
        phases: ["Fight"],
        appliesTo: (unit) => hasTag(unit, "infantry")
      },
      {
        name: "Martial Perfection",
        kind: "Battle Tactic Stratagem",
        cp: "1CP",
        description: "Fight phase. A unit that has not yet fought this phase can re-roll hit rolls until end of phase.",
        phases: ["Fight"],
        appliesTo: () => true
      },
      {
        name: "Unbound Arrogance",
        kind: "Epic Deed Stratagem",
        cp: "1CP",
        description: "Shooting or Fight phase, just after your unit destroys an enemy unit. Increase your pledge to Slaanesh by 1 for the battle round. This can only be used once per battle round.",
        phases: ["Shooting", "Fight"],
        appliesTo: () => true
      },
      {
        name: "Armour of Abhorrence",
        kind: "Wargear Stratagem",
        cp: "1CP",
        description: "Opponent's Shooting or Fight phase, after an enemy unit selects your unit as a target. Until that attacker finishes its attacks, worsen the Armour Penetration of attacks into your unit by 1.",
        phases: ["Shooting", "Fight"],
        appliesTo: () => true
      }
    ]
  },
  {
    id: "court-of-the-phoenician",
    name: "Court of the Phoenician",
    abilities: [
      {
        name: "Sensational Performance",
        kind: "Detachment Rule",
        description: "In the Fight phase, a unit that charged this turn can opt into a more selective attack sequence: it cannot target units it started the turn in Engagement Range of, and it cannot target a unit another friendly unit has already attacked this phase. In return, its melee weapons gain +1 Strength and +1 Armour Penetration for the phase.",
        phases: ["Fight"],
        appliesTo: () => true
      },
      {
        name: "Master of the Pageant",
        kind: "Detachment Rule",
        description: "Once per battle round, when Fulgrim is targeted with Sinuous Breach or Prideful Superiority, reduce that Stratagem's CP cost by 1.",
        phases: ["Movement", "Charge", "Fight"],
        appliesTo: (unit) => hasTag(unit, "fulgrim")
      },
      {
        name: "Tears of the Phoenix",
        kind: "Enhancement",
        description: "Character bearer only. The bearer's unit can ignore modifiers to Weapon Skill, Hit rolls and Wound rolls for its melee attacks.",
        phases: ["Fight"],
        appliesTo: (unit) => hasTag(unit, "character")
      },
      {
        name: "Exalted Patron",
        kind: "Enhancement",
        description: "Lord Exultant only. The bearer gains +1 inch Move and can attach to Flawless Blades during Declare Battle Formations.",
        phases: ["Movement", "All"],
        appliesTo: (unit) => hasTag(unit, "lord-exultant")
      },
      {
        name: "Soulstain Made Manifest",
        kind: "Enhancement",
        description: "Character bearer only. At the start of the Fight phase, pick an enemy unit in Engagement Range of the bearer; it must take a Battle-shock test at -1.",
        phases: ["Fight"],
        appliesTo: (unit) => hasTag(unit, "character")
      },
      {
        name: "Spiritsliver",
        kind: "Enhancement",
        description: "Daemon Prince only. The bearer's melee weapons gain +1 Strength and +1 Attacks.",
        phases: ["Fight"],
        appliesTo: (unit) => hasTag(unit, "daemon-prince")
      }
    ],
    stratagems: [
      {
        name: "Contemptuous Disregard",
        kind: "Stratagem",
        cp: "1CP",
        description: "Opponent's Shooting phase or the Fight phase. A targeted unit becomes harder to wound by attacks whose Strength is greater than that unit's Toughness, imposing -1 to wound until end of phase.",
        phases: ["Shooting", "Fight"],
        appliesTo: () => true
      },
      {
        name: "Prideful Superiority",
        kind: "Stratagem",
        cp: "2CP",
        description: "Fight phase. A unit that has not yet fought this phase re-rolls hits and wounds against enemy Character units until end of phase.",
        phases: ["Fight"],
        appliesTo: () => true
      },
      {
        name: "Sinuous Breach",
        kind: "Stratagem",
        cp: "1CP",
        description: "Movement or Charge phase. An Emperor's Children Daemon unit can move or charge through terrain features horizontally for the phase.",
        phases: ["Movement", "Charge"],
        appliesTo: (unit) => hasTag(unit, "daemon")
      },
      {
        name: "Close-Quarters Excruciation",
        kind: "Stratagem",
        cp: "1CP",
        description: "Shooting phase. A unit shooting at eligible targets within 12 inches gains +1 Strength and +1 Armour Penetration on those attacks for the phase.",
        phases: ["Shooting"],
        appliesTo: () => true
      },
      {
        name: "Euphoric Inspiration",
        kind: "Stratagem",
        cp: "1CP",
        description: "Charge phase. An Emperor's Children Daemon unit lets nearby friendly Emperor's Children units within 6 inches re-roll Charge rolls for the phase.",
        phases: ["Charge"],
        appliesTo: (unit) => hasTag(unit, "daemon")
      },
      {
        name: "Catalytic Stimulus",
        kind: "Stratagem",
        cp: "1CP",
        description: "Opponent's Shooting phase, after a unit loses wounds. That unit can make a Stimulus move by rolling a D6 and moving up to that many inches toward the nearest enemy unit, including into Engagement Range.",
        phases: ["Shooting"],
        appliesTo: () => true
      }
    ]
  }
];

function hasTag(unit, tag) {
  return Array.isArray(unit?.tags) && unit.tags.includes(tag);
}

function withDisplayMetadata(entry) {
  const prefix = entry.kind === "Enhancement" ? "Enhancement" : entry.kind;
  const suffix = entry.cp ? ` | ${entry.cp}` : "";

  return {
    ...entry,
    body: `${prefix}${suffix}. ${entry.description}`
  };
}

export function getDetachmentOptions() {
  return [
    { id: "none", name: "No detachment" },
    ...DETACHMENTS.map(({ id, name }) => ({ id, name }))
  ];
}

export function getDetachmentById(detachmentId) {
  return DETACHMENTS.find((detachment) => detachment.id === detachmentId) || null;
}

export function getDetachmentViewModel(unit, detachmentId, activePhase) {
  const detachment = getDetachmentById(detachmentId);
  if (!detachment) {
    return {
      name: "No detachment",
      abilities: [],
      stratagems: []
    };
  }

  const filterForPhase = (entry) => activePhase === "All" || entry.phases.includes(activePhase);
  const filterForUnit = (entry) => !entry.appliesTo || entry.appliesTo(unit);

  return {
    name: detachment.name,
    abilities: detachment.abilities.filter(filterForUnit).filter(filterForPhase).map(withDisplayMetadata),
    stratagems: detachment.stratagems.filter(filterForUnit).filter(filterForPhase).map(withDisplayMetadata)
  };
}