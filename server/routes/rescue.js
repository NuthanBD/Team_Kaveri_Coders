const express = require("express");
const { normalizeSeverity } = require("../algorithms/risk");
const { db } = require("../db/database");
const { DEFAULT_STATUS, STATUS } = require("../utils/constants");
const { generateId } = require("../utils/idGenerator");

const router = express.Router();

function rowToRescueRequest(row) {
  return {
    id: row.id,
    latitude: row.latitude,
    longitude: row.longitude,
    severity: row.severity,
    victimCount: row.victim_count,
    type: row.type,
    cannotTravel: Boolean(row.cannot_travel),
    status: row.status,
    assignedRescueUnitId: row.assigned_rescue_unit_id,
    timestamp: row.timestamp
  };
}

function getRequestById(id) {
  const row = db.prepare("SELECT * FROM rescue_requests WHERE id = ?").get(id);
  return row ? rowToRescueRequest(row) : null;
}

function rescueUnitExists(id) {
  return Boolean(db.prepare("SELECT id FROM rescue_units WHERE id = ?").get(id));
}

function isValidCoordinate(latitude, longitude) {
  const lat = Number(latitude);
  const lon = Number(longitude);
  return Number.isFinite(lat) && lat >= -90 && lat <= 90 && Number.isFinite(lon) && lon >= -180 && lon <= 180;
}

function validateRescueRequest(payload, { partial = false } = {}) {
  if (!partial && (payload.latitude === undefined || payload.longitude === undefined || payload.severity === undefined)) {
    return "latitude, longitude, and severity are required";
  }
  if (!partial && (payload.victimCount === undefined || !payload.type)) {
    return "victimCount and type are required";
  }
  if ((payload.latitude !== undefined || payload.longitude !== undefined) && !isValidCoordinate(payload.latitude, payload.longitude)) {
    return "latitude must be between -90 and 90 and longitude must be between -180 and 180";
  }
  if (payload.severity !== undefined && normalizeSeverity(payload.severity) === null) {
    return "severity must be a valid severity label or a number from 0 to 100";
  }
  if (payload.victimCount !== undefined && (!Number.isFinite(Number(payload.victimCount)) || Number(payload.victimCount) <= 0)) {
    return "victimCount must be greater than zero";
  }
  if (payload.status && !STATUS.rescueRequest.includes(payload.status)) {
    return "invalid rescue request status";
  }
  if (payload.timestamp && Number.isNaN(Date.parse(payload.timestamp))) {
    return "timestamp must be a valid ISO 8601 value";
  }
  return null;
}

router.get("/", (req, res) => {
  res.json(db.prepare("SELECT * FROM rescue_requests ORDER BY timestamp DESC, id DESC").all().map(rowToRescueRequest));
});

router.post("/", (req, res, next) => {
  try {
    const validationError = validateRescueRequest(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }
    if (req.body.assignedRescueUnitId && !rescueUnitExists(req.body.assignedRescueUnitId)) {
      return res.status(404).json({ error: "Rescue Unit not found" });
    }

    const rescueRequest = {
      id: generateId(db, "rescueRequest"),
      latitude: Number(req.body.latitude),
      longitude: Number(req.body.longitude),
      severity: normalizeSeverity(req.body.severity),
      victimCount: Number(req.body.victimCount),
      type: req.body.type.trim(),
      cannotTravel: Boolean(req.body.cannotTravel),
      status: req.body.status || DEFAULT_STATUS.rescueRequest,
      assignedRescueUnitId: req.body.assignedRescueUnitId || null,
      timestamp: req.body.timestamp || new Date().toISOString()
    };

    db.prepare(`
      INSERT INTO rescue_requests (
        id, latitude, longitude, severity, victim_count, type,
        cannot_travel, status, assigned_rescue_unit_id, timestamp
      )
      VALUES (
        @id, @latitude, @longitude, @severity, @victimCount, @type,
        @cannotTravel, @status, @assignedRescueUnitId, @timestamp
      )
    `).run({
      ...rescueRequest,
      cannotTravel: rescueRequest.cannotTravel ? 1 : 0
    });

    return res.status(201).json(rescueRequest);
  } catch (error) {
    return next(error);
  }
});

router.put("/:id", (req, res, next) => {
  try {
    const existing = getRequestById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: "Rescue Request not found" });
    }

    const validationPayload = { ...existing, ...req.body };
    const validationError = validateRescueRequest(validationPayload, { partial: true });
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }
    if (req.body.assignedRescueUnitId && !rescueUnitExists(req.body.assignedRescueUnitId)) {
      return res.status(404).json({ error: "Rescue Unit not found" });
    }

    const updated = {
      ...existing,
      latitude: req.body.latitude !== undefined ? Number(req.body.latitude) : existing.latitude,
      longitude: req.body.longitude !== undefined ? Number(req.body.longitude) : existing.longitude,
      severity: req.body.severity !== undefined ? normalizeSeverity(req.body.severity) : existing.severity,
      victimCount: req.body.victimCount !== undefined ? Number(req.body.victimCount) : existing.victimCount,
      type: req.body.type !== undefined ? req.body.type.trim() : existing.type,
      cannotTravel: req.body.cannotTravel !== undefined ? Boolean(req.body.cannotTravel) : existing.cannotTravel,
      status: req.body.status || existing.status,
      assignedRescueUnitId:
        req.body.assignedRescueUnitId !== undefined ? req.body.assignedRescueUnitId : existing.assignedRescueUnitId,
      timestamp: req.body.timestamp || existing.timestamp
    };

    db.prepare(`
      UPDATE rescue_requests
      SET
        latitude = @latitude,
        longitude = @longitude,
        severity = @severity,
        victim_count = @victimCount,
        type = @type,
        cannot_travel = @cannotTravel,
        status = @status,
        assigned_rescue_unit_id = @assignedRescueUnitId,
        timestamp = @timestamp
      WHERE id = @id
    `).run({
      ...updated,
      cannotTravel: updated.cannotTravel ? 1 : 0
    });

    return res.json(updated);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
