const express = require("express");
const {
  createShelter,
  getShelterById,
  listShelters,
  updateShelter
} = require("../services/shelterService");

const router = express.Router();

function isValidCoordinate(latitude, longitude) {
  const lat = Number(latitude);
  const lon = Number(longitude);
  return Number.isFinite(lat) && lat >= -90 && lat <= 90 && Number.isFinite(lon) && lon >= -180 && lon <= 180;
}

function isNonNegativeNumber(value) {
  const numberValue = Number(value);
  return Number.isFinite(numberValue) && numberValue >= 0;
}

function validateShelter(payload, { partial = false } = {}) {
  if (!partial && !payload.name) {
    return "name is required";
  }
  if (!partial && (payload.capacity === undefined || payload.latitude === undefined || payload.longitude === undefined)) {
    return "latitude, longitude, and capacity are required";
  }
  if ((payload.latitude !== undefined || payload.longitude !== undefined) && !isValidCoordinate(payload.latitude, payload.longitude)) {
    return "latitude must be between -90 and 90 and longitude must be between -180 and 180";
  }
  if (payload.capacity !== undefined && !isNonNegativeNumber(payload.capacity)) {
    return "capacity must be zero or greater";
  }
  if (payload.occupied !== undefined && !isNonNegativeNumber(payload.occupied)) {
    return "occupied must be zero or greater";
  }
  if (payload.foodAvailable !== undefined && !isNonNegativeNumber(payload.foodAvailable)) {
    return "foodAvailable must be zero or greater";
  }
  return null;
}

router.get("/", (req, res) => {
  const includeTransfers = req.query.includeTransfers === "true";
  res.json(listShelters({ includeTransferRecommendations: includeTransfers }));
});

router.post("/", (req, res, next) => {
  try {
    const validationError = validateShelter(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    return res.status(201).json(createShelter(req.body));
  } catch (error) {
    return next(error);
  }
});

router.put("/:id", (req, res, next) => {
  try {
    if (!getShelterById(req.params.id)) {
      return res.status(404).json({ error: "Shelter not found" });
    }

    const existing = getShelterById(req.params.id);
    const validationPayload = {
      ...existing,
      ...req.body
    };
    const validationError = validateShelter(validationPayload, { partial: true });
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    return res.json(updateShelter(req.params.id, req.body));
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
