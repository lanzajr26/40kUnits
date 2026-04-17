const express = require("express");
const cors = require("cors");
const path = require("path");
const { fetchUnitData } = require("./scraper");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const frontendPath = path.resolve(__dirname, "..", "frontend");
app.use(express.static(frontendPath));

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

  try {
    const unitData = await fetchUnitData(wahapediaPath);
    res.json(unitData);
  } catch (error) {
    res.status(502).json({
      error: "Failed to load datasheet from Wahapedia.",
      details: error.message
    });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});

app.listen(PORT, () => {
  console.log(`40kUnits server running at http://localhost:${PORT}`);
});
