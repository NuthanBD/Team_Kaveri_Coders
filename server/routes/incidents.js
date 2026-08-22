const express = require("express");
const { normalizeSeverity } = require("../algorithms/risk");
const { createIncident, isValidIncidentStatus, listIncidents } = require("../services/incidentService");

const router = express.Router();

function isValidCoordinate(latitude, longitude) {
  const lat = Number(latitude);
  const lon = Number(longitude);
  return Number.isFinite(lat) && lat >= -90 && lat <= 90 && Number.isFinite(lon) && lon >= -180 && lon <= 180;
}

function isIsoTimestamp(timestamp) {
  return !timestamp || !Number.isNaN(Date.parse(timestamp));
}

function validateIncident(payload) {
  if (!payload.type || !payload.description || !payload.reporterId) {
    return "type, description, and reporterId are required";
  }
  if (!isValidCoordinate(payload.latitude, payload.longitude)) {
    return "latitude must be between -90 and 90 and longitude must be between -180 and 180";
  }
  if (normalizeSeverity(payload.severity) === null) {
    return "severity must be a valid severity label or a number from 0 to 100";
  }
  if (payload.status && !isValidIncidentStatus(payload.status)) {
    return "invalid incident status";
  }
  if (!isIsoTimestamp(payload.timestamp)) {
    return "timestamp must be a valid ISO 8601 value";
  }
  return null;
}

router.get("/", (req, res) => {
  res.json(listIncidents());
});

router.post("/", (req, res, next) => {
  try {
    const validationError = validateIncident(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    return res.status(201).json(createIncident(req.body));
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
