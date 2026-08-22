const express = require("express");
const { db } = require("../db/database");
const { DEFAULT_STATUS, EVENT_TYPES, STATUS } = require("../utils/constants");
const { generateId } = require("../utils/idGenerator");

const router = express.Router();

function rowToEvent(row) {
  return {
    id: row.id,
    eventType: row.event_type,
    entityType: row.entity_type,
    entityId: row.entity_id,
    payload: JSON.parse(row.payload),
    deviceId: row.device_id,
    timestamp: row.timestamp,
    previousHash: row.previous_hash,
    hash: row.hash,
    syncStatus: row.sync_status
  };
}

function validateEvent(payload) {
  if (!payload.eventType || !payload.entityType || !payload.entityId || !payload.deviceId) {
    return "eventType, entityType, entityId, and deviceId are required";
  }
  if (payload.eventType && !EVENT_TYPES.includes(payload.eventType)) {
    return "invalid eventType";
  }
  if (payload.syncStatus && !STATUS.sync.includes(payload.syncStatus)) {
    return "invalid syncStatus";
  }
  if (payload.timestamp && Number.isNaN(Date.parse(payload.timestamp))) {
    return "timestamp must be a valid ISO 8601 value";
  }
  if (payload.payload !== undefined && (typeof payload.payload !== "object" || payload.payload === null || Array.isArray(payload.payload))) {
    return "payload must be an object";
  }
  return null;
}

router.post("/", (req, res, next) => {
  try {
    const validationError = validateEvent(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const event = {
      id: req.body.id || generateId(db, "event"),
      eventType: req.body.eventType,
      entityType: req.body.entityType,
      entityId: req.body.entityId,
      payload: req.body.payload || {},
      deviceId: req.body.deviceId,
      timestamp: req.body.timestamp || new Date().toISOString(),
      previousHash: req.body.previousHash || null,
      hash: req.body.hash || null,
      syncStatus: req.body.syncStatus || DEFAULT_STATUS.sync
    };

    const existing = db.prepare("SELECT id FROM events WHERE id = ?").get(event.id);
    if (existing) {
      return res.status(409).json({ error: "Event already exists" });
    }

    db.prepare(`
      INSERT INTO events (
        id, event_type, entity_type, entity_id, payload, device_id,
        timestamp, previous_hash, hash, sync_status
      )
      VALUES (
        @id, @eventType, @entityType, @entityId, @payload, @deviceId,
        @timestamp, @previousHash, @hash, @syncStatus
      )
    `).run({
      ...event,
      payload: JSON.stringify(event.payload)
    });

    const stored = rowToEvent(db.prepare("SELECT * FROM events WHERE id = ?").get(event.id));
    return res.status(201).json({
      synced: true,
      eventId: stored.id,
      syncStatus: stored.syncStatus,
      event: stored
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
