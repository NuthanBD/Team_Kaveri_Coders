export const DATABASE_NAME = "relayDB";
export const API_BASE_URL = "/api";
export const SYNC_ENDPOINT = `${API_BASE_URL}/sync`;

export const NETWORK_STATUS = Object.freeze({
  ONLINE: "online",
  OFFLINE: "offline"
});

export const SYNC_STATUS = Object.freeze({
  PENDING: "pending",
  SYNCING: "syncing",
  SYNCED: "synced",
  FAILED: "failed"
});

export const ENTITY_TYPES = Object.freeze({
  INCIDENT: "incident",
  SHELTER: "shelter",
  VICTIM: "victim",
  RESCUE_REQUEST: "rescueRequest",
  RESCUE_UNIT: "rescueUnit",
  MISSING_PERSON: "missingPerson",
  SUPPLY: "supply"
});

export const TABLE_BY_ENTITY_TYPE = Object.freeze({
  incident: "incidents",
  shelter: "shelters",
  victim: "victims",
  rescueRequest: "rescueRequests",
  rescueUnit: "rescueUnits",
  missingPerson: "missingPersons",
  supply: "supplies"
});

export const EVENT_TYPES = Object.freeze({
  INCIDENT_REPORTED: "INCIDENT_REPORTED",
  INCIDENT_VERIFIED: "INCIDENT_VERIFIED",
  SHELTER_CREATED: "SHELTER_CREATED",
  SHELTER_UPDATED: "SHELTER_UPDATED",
  VICTIM_REGISTERED: "VICTIM_REGISTERED",
  VICTIM_ALLOCATED: "VICTIM_ALLOCATED",
  RESCUE_REQUESTED: "RESCUE_REQUESTED",
  RESCUE_ASSIGNED: "RESCUE_ASSIGNED",
  RESCUE_DISPATCHED: "RESCUE_DISPATCHED",
  RESCUE_COMPLETED: "RESCUE_COMPLETED",
  MISSING_PERSON_REPORTED: "MISSING_PERSON_REPORTED",
  FOUND_PERSON_REPORTED: "FOUND_PERSON_REPORTED",
  SUPPLY_REQUESTED: "SUPPLY_REQUESTED",
  SUPPLY_DISPATCHED: "SUPPLY_DISPATCHED",
  SUPPLY_DELIVERED: "SUPPLY_DELIVERED",
  SUPPLY_VERIFIED: "SUPPLY_VERIFIED"
});

export const ID_PREFIXES = Object.freeze({
  incident: "INC",
  shelter: "S",
  victim: "V",
  rescueRequest: "RR",
  rescueUnit: "RU",
  missingPerson: "MP",
  supply: "SUP",
  event: "EV",
  device: "R"
});

export const DEFAULT_DEVICE_ID = "R-001";
