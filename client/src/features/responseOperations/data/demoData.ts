import type { EvidenceEvent, MissingPerson, RescueRequest, RescueUnit, Supply } from "../types/responseOperations";

export const demoRescueRequests: RescueRequest[] = [
  {
    id: "RR-001",
    latitude: 15.84,
    longitude: 74.501,
    severity: 95,
    victimCount: 2,
    type: "medical",
    cannotTravel: true,
    status: "pending",
    assignedRescueUnitId: null,
    timestamp: "2026-08-22T11:35:00Z"
  }
];

export const demoRescueUnits: RescueUnit[] = [
  { id: "RU-001", name: "Medical Vehicle 1", latitude: 15.835, longitude: 74.495, available: true },
  { id: "RU-002", name: "Evacuation Team 1", latitude: 15.855, longitude: 74.52, available: true }
];

export const demoMissingPersons: MissingPerson[] = [
  {
    id: "MP-001",
    name: "Rahul",
    age: 28,
    description: "Blue shirt, injured left arm",
    lastSeenLatitude: 15.84,
    lastSeenLongitude: 74.5,
    photo: null,
    status: "missing",
    timestamp: "2026-08-22T11:40:00Z"
  }
];

export const demoSupplies: Supply[] = [
  {
    id: "SUP-001",
    shelterId: "S-002",
    type: "food",
    quantity: 300,
    status: "requested",
    timestamp: "2026-08-22T11:42:00Z",
    reason: "Food stock below required level",
    requestedBy: "R-001"
  }
];

export const demoEvents: EvidenceEvent[] = [];
