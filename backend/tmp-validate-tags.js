const fs = require("fs");
const cheerio = require("cheerio");
const { extractKeywordsFromDatasheet, deriveUnitTags } = require("./scraper");

async function main() {
  const units = [
    { name: "Lord Exultant", file: "./tmp-lord-exultant.html" }
  ];

  for (const unit of units) {
    const html = fs.readFileSync(unit.file, "utf8");
    const $ = cheerio.load(html);
    const keywords = extractKeywordsFromDatasheet($);
    const tags = deriveUnitTags(unit.name, keywords);

    console.log(JSON.stringify({
      name: unit.name,
      keywords,
      tags
    }, null, 2));
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});