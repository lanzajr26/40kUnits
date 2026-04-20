const fetch = require("node-fetch");

(async () => {
  const res = await fetch("https://wahapedia.ru/wh40k10ed/factions/emperor-s-children/");
  const html = await res.text();
  const terms = [
    "PEERLESS BLADESMEN",
    "ECPB",
    "Peerless-Bladesmen",
    "peerless-bladesmen",
    "Peerless",
    "Detachment-Rule-1",
    "Exquisite-Swordsmanship",
    "Exquisite Swordsmanship",
    "Enhancements-1",
    "Stratagems-1",
    "FilterPB",
    "PB ",
    "PB</",
    "PB\"",
    "Blinding Speed",
    "Distortion",
    "Flawless Duellist",
    "Elegant Violence",
    "Stimulated by Pain",
    "Gyring Blades",
    "Frenzied Reactions"
  ];

  for (const term of terms) {
    const indexes = [];
    let searchFrom = 0;

    while (searchFrom < html.length) {
      const index = html.indexOf(term, searchFrom);
      if (index < 0) {
        break;
      }
      indexes.push(index);
      searchFrom = index + term.length;
      if (indexes.length === 8) {
        break;
      }
    }

    console.log(`TERM ${term}: ${indexes.join(", ") || -1}`);
    indexes.forEach((index) => {
      console.log(html.slice(Math.max(0, index - 220), Math.min(html.length, index + 900)).replace(/\s+/g, " "));
      console.log("\n---\n");
    });
  }
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
