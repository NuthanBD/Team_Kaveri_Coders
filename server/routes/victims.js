const express = require("express");
const { db } = require("../db/database");
const { getShelterById } = require("../services/shelterService");
const { MEDICAL_PRIORITIES } = require("../utils/constants");
const { generateId } = require("../utils/idGenerator");

const router = express.Router();

function rowToVictim(row) {
  return {
    id: row.id,
    latitude: row.latitude,
    longitude: row.longitude,
    peopleCount: row.people_count,
    medicalPriority: row.medical_priority,
    cannotTravel: Boolean(row.cannot_travel),
    assignedShelterId: row.assigned_shelter_id
  };
}

function isValidCoordinate(latitude, longitude) {
  const lat = Number(latitude);
  const lon = Number(longitude);
  return Number.isFinite(lat) && lat >= -90 && lat <= 90 && Number.isFinite(lon) && lon >= -180 && lon <= 180;
}

function validateVictim(payload) {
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
  return null;
}

router.get("/", (req, res) => {
  res.json(db.prepare("SELECT * FROM victims ORDER BY id").all().map(rowToVictim));
});

router.post("/", (req, res, next) => {
  try {
    const validationError = validateVictim(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }
    if (req.body.assignedShelterId && !getShelterById(req.body.assignedShelterId)) {
      return res.status(404).json({ error: "Shelter not found" });
    }

    const victim = {
      id: generateId(db, "victim"),
      latitude: Number(req.body.latitude),
      longitude: Number(req.body.longitude),
      peopleCount: Number(req.body.peopleCount),
      medicalPriority: req.body.medicalPriority || MEDICAL_PRIORITIES[1],
      cannotTravel: Boolean(req.body.cannotTravel),
      assignedShelterId: req.body.assignedShelterId || null
    };

    db.prepare(`
      INSERT INTO victims (
        id, latitude, longitude, people_count, medical_priority,
        cannot_travel, assigned_shelter_id
      )
      VALUES (
        @id, @latitude, @longitude, @peopleCount, @medicalPriority,
        @cannotTravel, @assignedShelterId
      )
    `).run({
      ...victim,
      cannotTravel: victim.cannotTravel ? 1 : 0
    });

    return res.status(201).json(victim);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
