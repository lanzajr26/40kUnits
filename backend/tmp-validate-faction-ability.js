const fs = require("fs");
const cheerio = require("cheerio");
const { extractAbilitiesFromDatasheet } = require("./scraper");
const html = fs.readFileSync("tmp-lord-exultant.html", "utf8");
const $ = cheerio.load(html);
const factionAbility = extractAbilitiesFromDatasheet($).find((ability) => ability.name === "Thrill Seekers");
console.log(JSON.stringify(factionAbility, null, 2));
