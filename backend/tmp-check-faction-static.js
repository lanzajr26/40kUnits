const fs = require("fs");
const cheerio = require("cheerio");
const { fetchUnitData } = require("./scraper");
(async () => {
  const data = await fetchUnitData("/wh40k10ed/factions/emperor-s-children/Lord-Exultant");
  console.log(JSON.stringify({ faction: data.faction, factionAbilities: data.factionAbilities }, null, 2));
})();
