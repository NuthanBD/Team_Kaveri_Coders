const { calculateDistanceKm } = require("./distance");
const { STATUS } = require("../utils/constants");

function roundDistance(distanceKm) {
  return Number(distanceKm.toFixed(2));
}

function recommendShelter(victimGroup, shelters) {
  const peopleCount = Number(victimGroup.peopleCount);
  const capacityFeasibleShelters = shelters
    .filter((shelter) => shelter.status !== STATUS.shelter[4])
    .map((shelter) => {
      const availableCapacity = shelter.capacity - shelter.occupied;
      const distance = calculateDistanceKm(
        victimGroup.latitude,
        victimGroup.longitude,
        shelter.latitude,
        shelter.longitude
      );
      const foodShortage = Math.max(0, peopleCount - shelter.foodAvailable);

      return {
        shelter,
        availableCapacity,
        distance,
        foodShortage
      };
    })
    .filter((candidate) => candidate.availableCapacity >= peopleCount);

  if (capacityFeasibleShelters.length === 0) {
    return {
      recommendedShelterId: null,
      reason: "No shelter currently satisfies capacity/resource constraints"
    };
  }

  const maxDistance = Math.max(...capacityFeasibleShelters.map((candidate) => candidate.distance), 1);
  const scored = capacityFeasibleShelters
    .map((candidate) => {
      const normalizedDistance = candidate.distance / maxDistance;
      const occupancyRatio =
        candidate.shelter.capacity === 0 ? 1 : candidate.shelter.occupied / candidate.shelter.capacity;
      const resourceShortage = peopleCount === 0 ? 0 : candidate.foodShortage / peopleCount;
      const allocationScore = 0.5 * normalizedDistance + 0.3 * occupancyRatio + 0.2 * resourceShortage;

      return {
        ...candidate,
        allocationScore
      };
    })
    .sort((a, b) => {
      if (a.allocationScore !== b.allocationScore) {
        return a.allocationScore - b.allocationScore;
      }
      return a.distance - b.distance;
    });

  const winner = scored[0];
  const hasSufficientFood = winner.shelter.foodAvailable >= peopleCount;

  return {
    recommendedShelterId: winner.shelter.id,
    distanceKm: roundDistance(winner.distance),
    availableCapacity: winner.availableCapacity,
    foodAvailable: winner.shelter.foodAvailable,
    reason: hasSufficientFood
      ? "Nearest feasible shelter with sufficient capacity and food"
      : "Nearest feasible shelter with sufficient capacity; food shortage noted"
  };
}

module.exports = {
  recommendShelter,
  roundDistance
};
