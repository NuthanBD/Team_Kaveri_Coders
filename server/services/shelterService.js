const { roundDistance } = require("../algorithms/allocation");
const { calculateDistanceKm } = require("../algorithms/distance");
const { db } = require("../db/database");
const { STATUS } = require("../utils/constants");
const { generateId } = require("../utils/idGenerator");

function calculateShelterStatus(occupied, capacity) {
  if (capacity === 0) {
    return occupied > 0 ? STATUS.shelter[3] : STATUS.shelter[0];
  }

  const occupancyRate = (occupied / capacity) * 100;
  if (occupancyRate < 70) {
    return STATUS.shelter[0];
  }
  if (occupancyRate < 90) {
    return STATUS.shelter[1];
  }
  if (occupancyRate <= 100) {
    return STATUS.shelter[2];
  }
  return STATUS.shelter[3];
}

function rowToShelter(row) {
  return {
    id: row.id,
    name: row.name,
    latitude: row.latitude,
    longitude: row.longitude,
    capacity: row.capacity,
    occupied: row.occupied,
    foodAvailable: row.food_available,
    waterAvailable: Boolean(row.water_available),
    medicalAvailable: Boolean(row.medical_available),
    status: row.status
  };
}

function listShelters({ includeTransferRecommendations = false } = {}) {
  const shelters = db.prepare("SELECT * FROM shelters ORDER BY id").all().map(rowToShelter);
  if (!includeTransferRecommendations) {
    return shelters;
  }

  return shelters.map((shelter) => ({
    ...shelter,
    transferRecommendation: getOvercapacityTransfer(shelter, shelters)
  }));
}

function getShelterById(id) {
  const row = db.prepare("SELECT * FROM shelters WHERE id = ?").get(id);
  return row ? rowToShelter(row) : null;
}

function createShelter(payload) {
  const shelter = {
    id: generateId(db, "shelter"),
    name: payload.name.trim(),
    latitude: Number(payload.latitude),
    longitude: Number(payload.longitude),
    capacity: Number(payload.capacity),
    occupied: Number(payload.occupied || 0),
    foodAvailable: Number(payload.foodAvailable || 0),
    waterAvailable: Boolean(payload.waterAvailable),
    medicalAvailable: Boolean(payload.medicalAvailable)
  };

  shelter.status = calculateShelterStatus(shelter.occupied, shelter.capacity);

  db.prepare(`
    INSERT INTO shelters (
      id, name, latitude, longitude, capacity, occupied, food_available,
      water_available, medical_available, status
    )
    VALUES (
      @id, @name, @latitude, @longitude, @capacity, @occupied, @foodAvailable,
      @waterAvailable, @medicalAvailable, @status
    )
  `).run({
    ...shelter,
    waterAvailable: shelter.waterAvailable ? 1 : 0,
    medicalAvailable: shelter.medicalAvailable ? 1 : 0
  });

  return withTransferRecommendation(shelter);
}

function updateShelter(id, payload) {
  const existing = getShelterById(id);
  if (!existing) {
    return null;
  }

  const updated = {
    ...existing,
    name: payload.name !== undefined ? payload.name.trim() : existing.name,
    latitude: payload.latitude !== undefined ? Number(payload.latitude) : existing.latitude,
    longitude: payload.longitude !== undefined ? Number(payload.longitude) : existing.longitude,
    capacity: payload.capacity !== undefined ? Number(payload.capacity) : existing.capacity,
    occupied: payload.occupied !== undefined ? Number(payload.occupied) : existing.occupied,
    foodAvailable: payload.foodAvailable !== undefined ? Number(payload.foodAvailable) : existing.foodAvailable,
    waterAvailable:
      payload.waterAvailable !== undefined ? Boolean(payload.waterAvailable) : existing.waterAvailable,
    medicalAvailable:
      payload.medicalAvailable !== undefined ? Boolean(payload.medicalAvailable) : existing.medicalAvailable
  };
  updated.status = calculateShelterStatus(updated.occupied, updated.capacity);

  db.prepare(`
    UPDATE shelters
    SET
      name = @name,
      latitude = @latitude,
      longitude = @longitude,
      capacity = @capacity,
      occupied = @occupied,
      food_available = @foodAvailable,
      water_available = @waterAvailable,
      medical_available = @medicalAvailable,
      status = @status
    WHERE id = @id
  `).run({
    ...updated,
    waterAvailable: updated.waterAvailable ? 1 : 0,
    medicalAvailable: updated.medicalAvailable ? 1 : 0
  });

  return withTransferRecommendation(updated);
}

function getOvercapacityTransfer(shelter, allShelters = listShelters()) {
  if (shelter.occupied <= shelter.capacity) {
    return { transferRequired: false, fromShelterId: shelter.id };
  }

  const overflow = shelter.occupied - shelter.capacity;
  const capacityFeasibleDestinations = allShelters
    .filter((candidate) => candidate.id !== shelter.id && candidate.status !== STATUS.shelter[4])
    .map((candidate) => ({
      shelter: candidate,
      availableCapacity: candidate.capacity - candidate.occupied,
      distanceKm: calculateDistanceKm(
        shelter.latitude,
        shelter.longitude,
        candidate.latitude,
        candidate.longitude
      )
    }))
    .filter((candidate) => candidate.availableCapacity >= overflow);

  if (capacityFeasibleDestinations.length === 0) {
    return {
      transferRequired: true,
      fromShelterId: shelter.id,
      peopleToTransfer: overflow,
      recommendedShelterId: null,
      distanceKm: null,
      reason: "No feasible destination shelter available"
    };
  }

  const foodSufficientDestinations = capacityFeasibleDestinations.filter(
    (candidate) => candidate.shelter.foodAvailable >= overflow
  );
  const destinationPool =
    foodSufficientDestinations.length > 0 ? foodSufficientDestinations : capacityFeasibleDestinations;
  const nearestDestination = destinationPool.sort((a, b) => a.distanceKm - b.distanceKm)[0];

  return {
    transferRequired: true,
    fromShelterId: shelter.id,
    peopleToTransfer: overflow,
    recommendedShelterId: nearestDestination.shelter.id,
    distanceKm: roundDistance(nearestDestination.distanceKm)
  };
}

function withTransferRecommendation(shelter) {
  const transferRecommendation = getOvercapacityTransfer(shelter);
  return transferRecommendation.transferRequired
    ? { ...shelter, transferRecommendation }
    : shelter;
}

module.exports = {
  calculateShelterStatus,
  createShelter,
  getOvercapacityTransfer,
  getShelterById,
  listShelters,
  updateShelter
};
