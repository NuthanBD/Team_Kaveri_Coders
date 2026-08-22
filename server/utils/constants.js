const STATUS = Object.freeze({
  incident: Object.freeze(["reported", "verified", "resolved"]),
  shelter: Object.freeze(["available", "near_capacity", "critical", "over_capacity", "closed"]),
  rescueRequest: Object.freeze(["pending", "assigned", "dispatched", "completed", "cancelled"]),
  supply: Object.freeze(["requested", "dispatched", "delivered", "verified", "cancelled"]),
  missingPerson: Object.freeze(["missing", "possible_match", "found", "reunited"]),
  sync: Object.freeze(["pending", "syncing", "synced", "failed"])
});

const DEFAULT_STATUS = Object.freeze({
  incident: STATUS.incident[0],
  shelter: STATUS.shelter[0],
  rescueRequest: STATUS.rescueRequest[0],
  supply: STATUS.supply[0],
  missingPerson: STATUS.missingPerson[0],
  sync: STATUS.sync[0]
});

const SEVERITY_VALUES = Object.freeze({
  low: 25,
  medium: 50,
  high: 75,
  critical: 100
});

const EVENT_TYPES = Object.freeze([
  "INCIDENT_REPORTED",
  "INCIDENT_VERIFIED",
  "SHELTER_CREATED",
  "SHELTER_UPDATED",
  "VICTIM_REGISTERED",
  "VICTIM_ALLOCATED",
  "RESCUE_REQUESTED",
  "RESCUE_ASSIGNED",
  "RESCUE_DISPATCHED",
  "RESCUE_COMPLETED",
  "MISSING_PERSON_REPORTED",
  "FOUND_PERSON_REPORTED",
  "SUPPLY_REQUESTED",
  "SUPPLY_DISPATCHED",
  "SUPPLY_DELIVERED",
  "SUPPLY_VERIFIED"
]);

const MEDICAL_PRIORITIES = Object.freeze(Object.keys(SEVERITY_VALUES));

module.exports = {
  DEFAULT_STATUS,
  EVENT_TYPES,
  MEDICAL_PRIORITIES,
  SEVERITY_VALUES,
  STATUS
};
