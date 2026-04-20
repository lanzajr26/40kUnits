const fetch = require("node-fetch");
const cheerio = require("cheerio");
const { getFactionRules } = require("./factionRules");

const BASE_URL = "https://wahapedia.ru";
const PHASES = ["Command", "Movement", "Shooting", "Charge", "Fight"];

const PHASE_PATTERNS = [
  { phase: "Command", regex: /\bcommand phase\b|\bstart of your command\b|\bend of your command\b/i },
  { phase: "Movement", regex: /\bmovement phase\b|\bnormal move\b|\badvance(?:d)?\b|\bfell back\b|\bfall back\b|\bwhen this unit moves\b/i },
  { phase: "Shooting", regex: /\bshooting phase\b|\bselected to shoot\b|\bshoot\b|\boverwatch\b/i },
  { phase: "Charge", regex: /\bcharge phase\b|\bdeclare a charge\b|\bdeclared a charge\b|\bcharging\b|\bcharge move\b/i },
  { phase: "Fight", regex: /\bfight phase\b|\bselected to fight\b|\bfights? first\b|\bfights? on death\b|\bmelee\b/i }
];

function normalizeText(value) {
  return (value || "").replace(/\s+/g, " ").trim();
}

function inferAbilityPhases(text) {
  const description = normalizeText(text);
  const matches = PHASE_PATTERNS.filter(({ regex }) => regex.test(description)).map(({ phase }) => phase);
  return matches.length ? Array.from(new Set(matches)) : ["Passive"];
}

function inferWeaponPhases(typeText) {
  const type = normalizeText(typeText).toLowerCase();
  if (type.includes("melee")) {
    return ["Fight"];
  }
  return ["Shooting"];
}

function toDisplayLabel(value) {
  return normalizeText(value)
    .split(" ")
    .filter(Boolean)
    .map((part) => (/^\d/.test(part) ? part : `${part.charAt(0).toUpperCase()}${part.slice(1).toLowerCase()}`))
    .join(" ");
}

function parseNamedAbilitySegments(rawText) {
  const text = normalizeText(rawText);
  if (!text) {
    return [];
  }

  const normalized = text.replace(/\.([A-Z][A-Za-z'\- ]+?:)/g, ". $1");
  const markerRegex = /([A-Z][A-Za-z'\- ]+):/g;
  const markers = [];
  let match;

  while ((match = markerRegex.exec(normalized)) !== null) {
    markers.push({ index: match.index, name: normalizeText(match[1]) });
  }

  if (!markers.length) {
    return [];
  }

  return markers.map((marker, idx) => {
    const next = markers[idx + 1];
    const start = marker.index + marker.name.length + 1;
    const end = next ? next.index : normalized.length;
    const description = normalizeText(normalized.slice(start, end));
    return {
      name: marker.name,
      description,
      phases: inferAbilityPhases(description)
    };
  }).filter((entry) => entry.description.length > 0);
}

function extractTooltipAbility($, abilityNode, label) {
  const tooltipRef = $(abilityNode).find("[data-tooltip-content]").first().attr("data-tooltip-content");
  if (!tooltipRef || !tooltipRef.startsWith("#")) {
    return null;
  }

  const tooltipNode = $(tooltipRef).first();
  if (!tooltipNode.length) {
    return null;
  }

  const title = normalizeText(tooltipNode.find(".tooltip_header").first().text()) || label;
  const body = tooltipNode.clone();
  body.find(".tooltip_header, .tooltip_link, .ShowFluff").remove();

  const description = normalizeText(body.text());
  if (!description) {
    return null;
  }

  return {
    name: title,
    description,
    phases: inferAbilityPhases(description)
  };
}

function extractSectionAbilities($, abilityNode, sectionName) {
  const abilities = [];

  const rawText = normalizeText($(abilityNode).text());
  if (!rawText) {
    return abilities;
  }

  if (/^FACTION:/i.test(rawText)) {
    const factionAbility = extractTooltipAbility($, abilityNode, "Faction Ability");
    if (factionAbility) {
      abilities.push(factionAbility);
      return abilities;
    }
  }

  const splitAbilities = parseNamedAbilitySegments(rawText);
  if (splitAbilities.length) {
    splitAbilities.forEach((item) => abilities.push(item));
    return abilities;
  }

  abilities.push({
    name: sectionName,
    description: rawText,
    phases: inferAbilityPhases(rawText)
  });

  return abilities;
}

function extractAbilitiesFromDatasheet($) {
  const abilities = [];

  $(".ds2col")
    .first()
    .find("[class*='dsLeft'], [class*='dsRight']")
    .each((_, column) => {
      const children = $(column).children().toArray();
      let currentSection = "General";

      children.forEach((node) => {
        const isHeader = $(node).hasClass("dsHeader");
        if (isHeader) {
          currentSection = normalizeText($(node).text()).toUpperCase();
          return;
        }

        if (!$(node).hasClass("dsAbility")) {
          return;
        }

        if (["WARGEAR OPTIONS", "UNIT COMPOSITION"].includes(currentSection)) {
          return;
        }

        extractSectionAbilities($, node, currentSection).forEach((ability) => abilities.push(ability));
      });
    });

  return abilities;
}

function extractWeaponsFromDatasheet($) {
  const weapons = [];
  const mainTable = $(".wTable").first();
  if (!mainTable.length) {
    return weapons;
  }

  let currentType = "Ranged";

  function extractWeaponNameAndAbilities(nameCell) {
    const abilityBadges = nameCell
      .find(".kwb2")
      .map((__, node) => toDisplayLabel($(node).text()))
      .get()
      .filter(Boolean);

    const baseNameCell = nameCell.clone();
    baseNameCell.find(".kwb2").remove();

    return {
      name: normalizeText(baseNameCell.text()),
      abilities: abilityBadges.join(", ")
    };
  }

  mainTable.find("tr").each((_, row) => {
    const rowText = normalizeText($(row).text()).toUpperCase();
    if (rowText.includes("RANGED WEAPONS")) {
      currentType = "Ranged";
      return;
    }
    if (rowText.includes("MELEE WEAPONS")) {
      currentType = "Melee";
      return;
    }

    const nameCell = $(row).find("td.wTable2_short").first();
    if (!nameCell.length) {
      return;
    }

    const allCells = $(row).find("td");
    const statsCells = allCells.slice(2).map((__, td) => normalizeText($(td).text())).get();
    const weaponProfile = extractWeaponNameAndAbilities(nameCell);

    const weaponName = weaponProfile.name;
    if (!weaponName) {
      return;
    }

    weapons.push({
      name: weaponName,
      type: currentType,
      stats: {
        range: statsCells[0] || "",
        attacks: statsCells[1] || "",
        skill: statsCells[2] || "",
        strength: statsCells[3] || "",
        ap: statsCells[4] || "",
        damage: statsCells[5] || ""
      },
      abilities: weaponProfile.abilities,
      phases: inferWeaponPhases(currentType)
    });
  });

  return weapons;
}

function extractStatlineFromDatasheet($) {
  const statline = {
    movement: "",
    toughness: "",
    save: "",
    wounds: "",
    leadership: "",
    objectiveControl: "",
    invulnerableSave: ""
  };

  $(".dsProfileWrap .dsCharWrap").each((_, node) => {
    const label = normalizeText($(node).find(".dsCharName").first().text()).toLowerCase();
    const value = normalizeText($(node).find(".dsCharValue").first().text());

    if (!label || !value) {
      return;
    }

    if (label === "m") {
      statline.movement = value;
      return;
    }

    if (label === "t") {
      statline.toughness = value;
      return;
    }

    if (label === "sv") {
      statline.save = value;
      return;
    }

    if (label === "w") {
      statline.wounds = value;
      return;
    }

    if (label === "ld") {
      statline.leadership = value;
      return;
    }

    if (label === "oc") {
      statline.objectiveControl = value;
    }
  });

  statline.invulnerableSave = normalizeText($(".dsInvulWrap .dsCharInvulValue").first().text());

  return statline;
}

function dedupeAbilities(abilities) {
  const seen = new Set();
  return abilities.filter((ability) => {
    const key = `${ability.name}::${ability.description}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

function extractKeywordsFromDatasheet($) {
  const keywordColumnText = $(".ds2colKW")
    .first()
    .children("div")
    .map((_, node) => normalizeText($(node).text()))
    .get()
    .find((text) => text.startsWith("KEYWORDS:"));

  if (!keywordColumnText) {
    return [];
  }

  return keywordColumnText
    .replace(/^KEYWORDS:\s*/i, "")
    .split(",")
    .map((entry) => normalizeText(entry))
    .filter(Boolean);
}

function normalizeTag(value) {
  return normalizeText(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function deriveUnitTags(name, keywords) {
  const tags = new Set(keywords.map((keyword) => normalizeTag(keyword)).filter(Boolean));
  const normalizedName = normalizeTag(name);

  if (normalizedName) {
    tags.add(normalizedName);
  }

  if (normalizedName.includes("daemon-prince")) {
    tags.add("daemon-prince");
  }

  return Array.from(tags);
}

function excludeFactionRulesFromAbilities(abilities, factionRules) {
  if (!factionRules.length) {
    return abilities;
  }

  const factionRuleNames = new Set(factionRules.map((rule) => normalizeText(rule.name).toLowerCase()));
  return abilities.filter((ability) => !factionRuleNames.has(normalizeText(ability.name).toLowerCase()));
}

async function fetchUnitData(wahapediaPath) {
  const safePath = wahapediaPath.startsWith("/") ? wahapediaPath : `/${wahapediaPath}`;
  const url = `${BASE_URL}${safePath}`;

  const response = await fetch(url, {
    headers: {
      "User-Agent": "40kUnits/1.0 (+local development app)",
      Accept: "text/html,application/xhtml+xml"
    }
  });

  if (!response.ok) {
    throw new Error(`Wahapedia request failed: ${response.status}`);
  }

  const html = await response.text();
  const $ = cheerio.load(html);

  const titleName = normalizeText($("title").first().text());
  const heading = normalizeText($("h1").first().text());
  const cleanedHeading = normalizeText(heading.split("[")[0]);
  const headingParts = cleanedHeading.split("–").map((part) => normalizeText(part));
  const faction = headingParts.length > 1 ? headingParts[0] : "Unknown Faction";
  const name = titleName || headingParts[headingParts.length - 1] || "Unknown Unit";

  const factionRules = getFactionRules(faction);
  const abilities = excludeFactionRulesFromAbilities(dedupeAbilities(extractAbilitiesFromDatasheet($)), factionRules);
  const weapons = extractWeaponsFromDatasheet($);
  const statline = extractStatlineFromDatasheet($);
  const keywords = extractKeywordsFromDatasheet($);
  const tags = deriveUnitTags(name, keywords);

  return {
    name,
    faction,
    factionAbilities: factionRules,
    sourcePath: safePath,
    abilities,
    statline,
    keywords,
    tags,
    weapons,
    supportedPhases: PHASES
  };
}

module.exports = {
  fetchUnitData,
  inferAbilityPhases,
  extractAbilitiesFromDatasheet,
  extractWeaponsFromDatasheet,
  extractStatlineFromDatasheet,
  extractKeywordsFromDatasheet,
  deriveUnitTags
};
