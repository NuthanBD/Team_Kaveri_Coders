const cors = require("cors");
const express = require("express");
const { normalizeSeverity } = require("./algorithms/risk");
const { dbPath } = require("./db/database");
const incidentsRouter = require("./routes/incidents");
const missingPersonsRouter = require("./routes/missingPersons");
const rescueRouter = require("./routes/rescue");
const sheltersRouter = require("./routes/shelters");
const suppliesRouter = require("./routes/supplies");
const syncRouter = require("./routes/sync");
const victimsRouter = require("./routes/victims");
const { recommendAllocation } = require("./services/allocationService");
const { MEDICAL_PRIORITIES } = require("./utils/constants");

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.use("/api/incidents", incidentsRouter);
app.use("/api/shelters", sheltersRouter);
app.use("/api/victims", victimsRouter);
app.use("/api/rescue-requests", rescueRouter);
app.use("/api/missing-persons", missingPersonsRouter);
app.use("/api/supplies", suppliesRouter);
app.use("/api/sync", syncRouter);

function isValidCoordinate(latitude, longitude) {
  const lat = Number(latitude);
  const lon = Number(longitude);
  return Number.isFinite(lat) && lat >= -90 && lat <= 90 && Number.isFinite(lon) && lon >= -180 && lon <= 180;
}

function validateAllocationRequest(payload) {
  if (payload.latitude === undefined || payload.longitude === undefined || payload.peopleCount === undefined) {
    return "latitude, longitude, and peopleCount are required";
  }
  if (!isValidCoordinate(payload.latitude, payload.longitude)) {
    return "latitude must be between -90 and 90 and longitude must be between -180 and 180";
  }
  if (!Number.isFinite(Number(payload.peopleCount)) || Number(payload.peopleCount) <= 0) {
    return "peopleCount must be greater than zero";
  }
  if (payload.medicalPriority && !MEDICAL_PRIORITIES.includes(payload.medicalPriority)) {
    return "medicalPriority must be low, medium, high, or critical";
  }
  if (payload.severity !== undefined && normalizeSeverity(payload.severity) === null) {
    return "severity must be a valid severity label or a number from 0 to 100";
  }
  return null;
}

app.post("/api/allocation/recommend", (req, res, next) => {
  try {
    const validationError = validateAllocationRequest(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    return res.json(
      recommendAllocation({
        latitude: Number(req.body.latitude),
        longitude: Number(req.body.longitude),
        peopleCount: Number(req.body.peopleCount),
        medicalPriority: req.body.medicalPriority || MEDICAL_PRIORITIES[1],
        cannotTravel: Boolean(req.body.cannotTravel)
      })
    );
  } catch (error) {
    return next(error);
  }
});

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ error: "Unexpected server error" });
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`RELAY backend listening on port ${port}`);
    console.log(`SQLite database: ${dbPath}`);
  });
}

module.exports = app;
