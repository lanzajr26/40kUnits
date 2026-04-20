const fs = require("fs");
const cheerio = require("cheerio");
const { extractWeaponsFromDatasheet } = require("./scraper");

async function main() {
  const html = fs.readFileSync("./tmp-maulerfiend.html", "utf8");
  const $ = cheerio.load(html);
  const weapons = extractWeaponsFromDatasheet($);
  const weapon = weapons.find((entry) => entry.name.toLowerCase() === "lasher tendrils");
  fs.writeFileSync("./tmp-maulerfiend-weapon-output.json", `${JSON.stringify(weapon, null, 2)}\n`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});