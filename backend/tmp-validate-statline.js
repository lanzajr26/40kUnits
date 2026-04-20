const fs = require("fs");
const cheerio = require("cheerio");
const { extractStatlineFromDatasheet, extractKeywordsFromDatasheet } = require("./scraper");
for (const file of ["tmp-lord-exultant.html", "tmp-maulerfiend.html"]) {
  const html = fs.readFileSync(file, "utf8");
  const $ = cheerio.load(html);
  console.log(file);
  console.log(JSON.stringify({
    statline: extractStatlineFromDatasheet($),
    keywords: extractKeywordsFromDatasheet($).slice(0, 6)
  }, null, 2));
}
