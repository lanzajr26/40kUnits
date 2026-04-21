const express = require("express");
const cors = require("cors");
const path = require("path");
const { fetchUnitData } = require("./scraper");
const { loadCache, saveCache } = require("./cache");
const { UNITS } = require("./unitList");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const frontendPath = path.resolve(__dirname, "..", "frontend");
app.use(express.static(frontendPath));

let unitCache = loadCache();

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/unit", async (req, res) => {
  const { wahapediaPath } = req.query;

  if (!wahapediaPath || typeof wahapediaPath !== "string") {
    return res.status(400).json({ error: "wahapediaPath query parameter is required." });
  }

  if (!wahapediaPath.startsWith("/wh40k10ed/")) {
    return res.status(400).json({ error: "wahapediaPath must start with /wh40k10ed/." });
  }

  if (unitCache[wahapediaPath]) {
    return res.json(unitCache[wahapediaPath]);
  }

  try {
    const unitData = await fetchUnitData(wahapediaPath);
    unitCache[wahapediaPath] = unitData;
    saveCache(unitCache);
    res.json(unitData);
  } catch (error) {
    res.status(502).json({
      error: "Failed to load datasheet from Wahapedia.",
      details: error.message
    });
  }
});

app.post("/api/sync", async (_req, res) => {
  const results = { synced: 0, failed: [] };

  for (const unit of UNITS) {
    try {
      await new Promise((resolve) => setTimeout(resolve, 300));
      const unitData = await fetchUnitData(unit.wahapediaPath);
      unitCache[unit.wahapediaPath] = unitData;
      results.synced++;
    } catch (error) {
      results.failed.push({ name: unit.name, error: error.message });
    }
  }

  saveCache(unitCache);
  res.json(results);
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

app.listen(PORT, () => {
  console.log(`40kUnits server running at http://localhost:${PORT}`);
});
