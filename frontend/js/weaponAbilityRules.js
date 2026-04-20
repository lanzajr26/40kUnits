const WEAPON_ABILITY_RULES = [
  {
    pattern: /^anti-(.+)\s+(\d\+)$/i,
    getSummary: (match) =>
      `Each time an attack is made with this weapon against a ${match[1]} target, an unmodified Wound roll of ${match[2]} scores a Critical Wound.`
  },
  {
    pattern: /^assault$/i,
    summary: "Weapons with [ASSAULT] in their profile are known as Assault weapons. If a unit that Advanced this turn contains any models equipped with Assault weapons, it is still eligible to shoot in this turn's Shooting phase."
  },
  {
    pattern: /^blast$/i,
    summary: "Each time a Blast weapon targets a unit, add 1 to that weapon's Attacks characteristic for every five models in the target unit (rounding down). A Blast weapon can never be used to make attacks against a unit that is within Engagement Range of one or more units from the attacking model's army."
  },
  {
    pattern: /^devastating wounds$/i,
    summary: "Weapons with [DEVASTATING WOUNDS] in their profile are known as Devastating Wounds weapons. Each time an attack is made with such a weapon, if that attack scores a Critical Wound, no saving throw of any kind can be made against that attack and the damage characteristic of that attack is inflicted as mortal wounds."
  },
  {
    pattern: /^extra attacks$/i,
    summary: "Weapons with [EXTRA ATTACKS] in their profile are known as Extra Attacks weapons. Each time the bearer of one or more Extra Attacks weapons fights, it makes attacks with each of the Extra Attacks melee weapons it is equipped with and it makes attacks with one of the melee weapons it is equipped with that does not have the [EXTRA ATTACKS] ability, if any."
  },
  {
    pattern: /^hazardous$/i,
    summary: "Weapons with [HAZARDOUS] in their profile are known as Hazardous weapons. Each time a unit is selected to shoot or fight, after that unit has resolved all of its attacks, for each Hazardous weapon used, that unit must take one Hazardous test by rolling one D6. For each roll of 1, one model equipped with a Hazardous weapon is destroyed, or suffers 3 mortal wounds if it is a Character, Monster or Vehicle."
  },
  {
    pattern: /^heavy$/i,
    summary: "Weapons with [HEAVY] in their profile are known as Heavy weapons. Each time an attack is made with such a weapon, if the attacking model's unit Remained Stationary this turn, add 1 to that attack's Hit roll."
  },
  {
    pattern: /^ignores cover$/i,
    summary: "Weapons with [IGNORES COVER] in their profile are known as Ignores Cover weapons. Each time an attack is made with such a weapon, the target cannot have the Benefit of Cover against that attack."
  },
  {
    pattern: /^indirect fire$/i,
    summary: "Weapons with [INDIRECT FIRE] in their profile are known as Indirect Fire weapons. Such weapons can target enemy units that are not visible to the bearer. Each time an attack is made with such a weapon that targets a unit not visible to the bearer, worsen the attack's Hit roll by 1 and the target has the Benefit of Cover against that attack."
  },
  {
    pattern: /^lance$/i,
    summary: "Each time an attack is made with such a lance weapon, if the bearer made a Charge move this turn, add 1 to that attack's Wound roll."
  },
  {
    pattern: /^lethal hits$/i,
    summary: "Weapons with [LETHAL HITS] in their profile are known as Lethal Hits weapons. Each time an attack is made with such a weapon, a Critical Hit automatically wounds the target."
  },
  {
    pattern: /^melta\s+(\d+)$/i,
    getSummary: (match) =>
      `Weapons with [MELTA ${match[1]}] in their profile are known as Melta weapons. Each time an attack made with such a weapon targets a unit within half that weapon's range, that attack's Damage characteristic is increased by ${match[1]}.`
  },
  {
    pattern: /^one shot$/i,
    summary: "Weapons with [ONE SHOT] in their profile are known as One Shot weapons. The bearer can only shoot such a weapon once per battle."
  },
  {
    pattern: /^pistol$/i,
    summary: "Weapons with [PISTOL] in their profile are known as Pistols. A model can make attacks with a Pistol even while its unit is in Engagement Range of one or more enemy units, but it can only target one of those enemy units when it does so."
  },
  {
    pattern: /^precision$/i,
    summary: "Weapons with [PRECISION] in their profile are known as Precision weapons. Each time an attack made with such a weapon successfully wounds an Attached unit, if a Character model in that unit is visible to the attacking model, the attacking model's player can choose to have that attack allocated to that Character model instead of following the normal attack sequence."
  },
  {
    pattern: /^psychic$/i,
    summary: "Weapons with [PSYCHIC] in their profile are known as Psychic weapons. If a rule applies to Psychic attacks, it applies to attacks made with such weapons."
  },
  {
    pattern: /^rapid fire\s+(\d+)$/i,
    getSummary: (match) =>
      `Weapons with [RAPID FIRE ${match[1]}] in their profile are known as Rapid Fire weapons. Each time such a weapon targets a unit within half that weapon's range, the Attacks characteristic of that weapon is increased by ${match[1]}.`
  },
  {
    pattern: /^sustained hits\s+(\d+)$/i,
    getSummary: (match) =>
      `Weapons with [SUSTAINED HITS ${match[1]}] in their profile are known as Sustained Hits weapons. Each time an attack is made with such a weapon, if a Critical Hit is scored, that attack scores ${match[1]} additional hit${match[1] === "1" ? "" : "s"} on the target.`
  },
  {
    pattern: /^torrent$/i,
    summary: "Weapons with [TORRENT] in their profile are known as Torrent weapons. Each time an attack is made with such a weapon, that attack automatically hits the target."
  },
  {
    pattern: /^twin-linked$/i,
    summary: "Weapons with [TWIN-LINKED] in their profile are known as Twin-linked weapons. Each time an attack is made with such a weapon, you can re-roll that attack's Wound roll."
  }
];

export function getWeaponAbilitySummary(abilityName) {
  const normalized = String(abilityName || "").trim();
  if (!normalized) {
    return "";
  }

  for (const rule of WEAPON_ABILITY_RULES) {
    const match = normalized.match(rule.pattern);
    if (!match) {
      continue;
    }

    return rule.getSummary ? rule.getSummary(match) : rule.summary;
  }

  return "";
}