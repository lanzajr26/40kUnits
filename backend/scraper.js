const fetch = require("node-fetch");
const cheerio = require("cheerio");

const BASE_URL = "https://wahapedia.ru";
const PHASES = ["Command", "Movement", "Shooting", "Charge", "Fight"];

const PHASE_PATTERNS = [
  { phase: "Command", regex: /\bcommand phase\b|\bstart of your command\b|\bend of your command\b/i },
  { phase: "Movement", regex: /\bmovement phase\b|\bnormal move\b|\badvance\b|\bfall back\b|\bwhen this unit moves\b/i },
  { phase: "Shooting", regex: /\bshooting phase\b|\bselected to shoot\b|\bshoot\b|\boverwatch\b/i },
  { phase: "Charge", regex: /\bcharge phase\b|\bdeclared a charge\b|\bcharging\b|\bcharge move\b/i },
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

function extractSectionAbilities($, abilityNode, sectionName) {
  const abilities = [];

  const rawText = normalizeText($(abilityNode).text());
  if (!rawText) {
    return abilities;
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

    const weaponName = normalizeText(nameCell.text());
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
      abilities: "",
      phases: inferWeaponPhases(currentType)
    });
  });

  return weapons;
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

  const abilities = dedupeAbilities(extractAbilitiesFromDatasheet($));
  const weapons = extractWeaponsFromDatasheet($);

  return {
    name,
    faction,
    sourcePath: safePath,
    abilities,
    weapons,
    supportedPhases: PHASES
  };
}

module.exports = {
  fetchUnitData,
  inferAbilityPhases
};
