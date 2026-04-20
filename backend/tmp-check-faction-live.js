const fs = require("fs");
const cheerio = require("cheerio");
const { fetchUnitData } = require("./scraper");
(async () => {
  const data = await fetchUnitData("/wh40k10ed/factions/emperor-s-children/Lord-Exultant");
  const faction = data.abilities.find((ability) => ability.name === "Thrill Seekers");
  console.log(JSON.stringify(faction, null, 2));
})();
