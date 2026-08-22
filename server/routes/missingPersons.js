const express = require("express");
const { db } = require("../db/database");
const { DEFAULT_STATUS, STATUS } = require("../utils/constants");
const { generateId } = require("../utils/idGenerator");

const router = express.Router();

function rowToMissingPerson(row) {
  return {
    id: row.id,
    name: row.name,
    age: row.age,
    description: row.description,
    lastSeenLatitude: row.last_seen_latitude,
    lastSeenLongitude: row.last_seen_longitude,
    photo: row.photo,
    status: row.status,
    timestamp: row.timestamp
  };
}

function isValidCoordinate(latitude, longitude) {
  const lat = Number(latitude);
  const lon = Number(longitude);
  return Number.isFinite(lat) && lat >= -90 && lat <= 90 && Number.isFinite(lon) && lon >= -180 && lon <= 180;
}

function validateMissingPerson(payload) {
  if (!payload.name || !payload.description) {
    return "name and description are required";
  }
  if (payload.age === undefined || !Number.isFinite(Number(payload.age)) || Number(payload.age) < 0) {
    return "age must be zero or greater";
  }
  if (!isValidCoordinate(payload.lastSeenLatitude, payload.lastSeenLongitude)) {
    return "lastSeenLatitude must be between -90 and 90 and lastSeenLongitude must be between -180 and 180";
  }
  if (payload.status && !STATUS.missingPerson.includes(payload.status)) {
    return "invalid missing person status";
  }
  if (payload.timestamp && Number.isNaN(Date.parse(payload.timestamp))) {
    return "timestamp must be a valid ISO 8601 value";
  }
  return null;
}

router.get("/", (req, res) => {
  res.json(db.prepare("SELECT * FROM missing_persons ORDER BY timestamp DESC, id DESC").all().map(rowToMissingPerson));
});

router.post("/", (req, res, next) => {
  try {
    const validationError = validateMissingPerson(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const missingPerson = {
      id: generateId(db, "missingPerson"),
      name: req.body.name.trim(),
      age: Number(req.body.age),
      description: req.body.description.trim(),
      lastSeenLatitude: Number(req.body.lastSeenLatitude),
      lastSeenLongitude: Number(req.body.lastSeenLongitude),
      photo: req.body.photo || null,
      status: req.body.status || DEFAULT_STATUS.missingPerson,
      timestamp: req.body.timestamp || new Date().toISOString()
    };

    db.prepare(`
      INSERT INTO missing_persons (
        id, name, age, description, last_seen_latitude,
        last_seen_longitude, photo, status, timestamp
      )
      VALUES (
        @id, @name, @age, @description, @lastSeenLatitude,
        @lastSeenLongitude, @photo, @status, @timestamp
      )
    `).run(missingPerson);

    return res.status(201).json(missingPerson);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
