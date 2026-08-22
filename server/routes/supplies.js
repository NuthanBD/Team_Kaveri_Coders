const express = require("express");
const { db } = require("../db/database");
const { getShelterById } = require("../services/shelterService");
const { DEFAULT_STATUS, STATUS } = require("../utils/constants");
const { generateId } = require("../utils/idGenerator");

const router = express.Router();

function rowToSupply(row) {
  return {
    id: row.id,
    shelterId: row.shelter_id,
    type: row.type,
    quantity: row.quantity,
    status: row.status,
    timestamp: row.timestamp
  };
}

function getSupplyById(id) {
  const row = db.prepare("SELECT * FROM supplies WHERE id = ?").get(id);
  return row ? rowToSupply(row) : null;
}

function validateSupply(payload, { partial = false } = {}) {
  if (!partial && (!payload.shelterId || !payload.type || payload.quantity === undefined)) {
    return "shelterId, type, and quantity are required";
  }
  if (payload.quantity !== undefined && (!Number.isFinite(Number(payload.quantity)) || Number(payload.quantity) <= 0)) {
    return "quantity must be greater than zero";
  }
  if (payload.status && !STATUS.supply.includes(payload.status)) {
    return "invalid supply status";
  }
  if (payload.timestamp && Number.isNaN(Date.parse(payload.timestamp))) {
    return "timestamp must be a valid ISO 8601 value";
  }
  return null;
}

router.get("/", (req, res) => {
  res.json(db.prepare("SELECT * FROM supplies ORDER BY timestamp DESC, id DESC").all().map(rowToSupply));
});

router.post("/", (req, res, next) => {
  try {
    const validationError = validateSupply(req.body);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }
    if (!getShelterById(req.body.shelterId)) {
      return res.status(404).json({ error: "Shelter not found" });
    }

    const supply = {
      id: generateId(db, "supply"),
      shelterId: req.body.shelterId,
      type: req.body.type.trim(),
      quantity: Number(req.body.quantity),
      status: req.body.status || DEFAULT_STATUS.supply,
      timestamp: req.body.timestamp || new Date().toISOString()
    };

    db.prepare(`
      INSERT INTO supplies (id, shelter_id, type, quantity, status, timestamp)
      VALUES (@id, @shelterId, @type, @quantity, @status, @timestamp)
    `).run(supply);

    return res.status(201).json(supply);
  } catch (error) {
    return next(error);
  }
});

router.put("/:id", (req, res, next) => {
  try {
    const existing = getSupplyById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: "Supply not found" });
    }

    const validationError = validateSupply({ ...existing, ...req.body }, { partial: true });
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }
    if (req.body.shelterId && !getShelterById(req.body.shelterId)) {
      return res.status(404).json({ error: "Shelter not found" });
    }

    const updated = {
      ...existing,
      shelterId: req.body.shelterId || existing.shelterId,
      type: req.body.type !== undefined ? req.body.type.trim() : existing.type,
      quantity: req.body.quantity !== undefined ? Number(req.body.quantity) : existing.quantity,
      status: req.body.status || existing.status,
      timestamp: req.body.timestamp || existing.timestamp
    };

    db.prepare(`
      UPDATE supplies
      SET
        shelter_id = @shelterId,
        type = @type,
        quantity = @quantity,
        status = @status,
        timestamp = @timestamp
      WHERE id = @id
    `).run(updated);

    return res.json(updated);
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
