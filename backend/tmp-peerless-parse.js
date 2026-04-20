const cheerio = require("cheerio");
const fs = require("fs");
const path = require("path");

function textOf($, node) {
  return $(node).text().replace(/\s+/g, " ").trim();
}

(async () => {
  const html = fs.readFileSync(path.join(__dirname, "wahapedia-emperors-children.html"), "utf8");
  const $ = cheerio.load(html);

  const ruleAnchor = $('a[name="Exquisite-Swordsmanship"]');
  const ruleHeading = ruleAnchor.next("h3");
  const ruleText = [];
  let current = ruleHeading.next();

  while (current.length) {
    if (current.is('div.BreakInsideAvoid') && current.find('a[name="Enhancements-1"]').length) {
      break;
    }

    const text = textOf($, current);
    if (text) {
      ruleText.push({ tag: current.get(0).tagName, className: current.attr("class") || "", text });
    }
    current = current.next();
  }

  const enhancements = [];
  const enhancementSection = $('a[name="Enhancements-1"]').parent();
  enhancementSection.children('div.BreakInsideAvoid').each((_, el) => {
    const name = textOf($, $(el).find('ul.EnhancementsPts li span').first());
    if (!name) {
      return;
    }
    enhancements.push({
      name,
      text: textOf($, el)
    });
  });

  const stratagems = [];
  const stratagemSection = $('a[name="Stratagems-1"]').parent().next('div.Columns2');
  stratagemSection.find('div.str10Wrap').each((_, el) => {
    const type = textOf($, $(el).find('.str10Type').first());
    if (!type.includes('Peerless Bladesmen')) {
      return;
    }
    stratagems.push({
      name: textOf($, $(el).find('.str10Name').first()),
      type,
      text: textOf($, $(el).find('.str10Text').first())
    });
  });

  const payload = {
    ruleName: textOf($, ruleHeading),
    ruleText,
    enhancements,
    stratagems
  };

  fs.writeFileSync(path.join(__dirname, "tmp-peerless-data.json"), JSON.stringify(payload, null, 2));
  console.log(`wrote ${payload.enhancements.length} enhancements and ${payload.stratagems.length} stratagems`);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
