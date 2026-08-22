import { describe, expect, it } from "vitest";
import type { MissingPerson, RescueRequest, RescueUnit } from "../types/responseOperations";
import { calculateDistanceKm } from "../utils/distance";
import { calculateMatchScore } from "../utils/matching";
import { calculatePriorityScore, findNearestAvailableRescueUnit, getPriorityLabel, validateRescueRequest } from "../utils/rescue";
import { canTransitionMissingPersonStatus, canTransitionRescueStatus, canTransitionSupplyStatus } from "../utils/statusTransitions";

const rescueRequest: RescueRequest = {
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
};

describe("rescue operations", () => {
  it("calculates deterministic critical priority", () => {
    const score = calculatePriorityScore(rescueRequest);
    expect(score).toBe(89);
    expect(getPriorityLabel(score)).toBe("Critical");
  });

  it("finds the nearest available rescue unit", () => {
    const units: RescueUnit[] = [
      { id: "RU-002", name: "Far Unit", latitude: 16, longitude: 75, available: true },
      { id: "RU-001", name: "Medical Vehicle 1", latitude: 15.835, longitude: 74.495, available: true }
    ];
    expect(findNearestAvailableRescueUnit(rescueRequest, units)?.id).toBe("RU-001");
  });

  it("rejects invalid rescue request fields", () => {
    expect(validateRescueRequest({ ...rescueRequest, victimCount: 0 })).toBe("Please enter a valid victim count.");
    expect(validateRescueRequest({ ...rescueRequest, latitude: 200 })).toBe("Please enter valid coordinates.");
  });
});

describe("missing and found", () => {
  it("scores a close possible match", () => {
    const missingPerson: MissingPerson = {
      id: "MP-001",
      name: "Rahul",
      age: 28,
      description: "Blue shirt, injured left arm",
      lastSeenLatitude: 15.84,
      lastSeenLongitude: 74.5,
      photo: null,
      status: "missing",
      timestamp: "2026-08-22T11:40:00Z"
    };
    const foundPerson: MissingPerson = {
      ...missingPerson,
      id: "MP-002",
      status: "found",
      foundLatitude: 15.841,
      foundLongitude: 74.501
    };
    expect(calculateMatchScore(missingPerson, foundPerson)).toBeGreaterThanOrEqual(90);
  });
});

describe("status transitions", () => {
  it("allows only official rescue transitions", () => {
    expect(canTransitionRescueStatus("pending", "assigned")).toBe(true);
    expect(canTransitionRescueStatus("pending", "completed")).toBe(false);
  });

  it("allows only official missing person transitions", () => {
    expect(canTransitionMissingPersonStatus("missing", "possible_match")).toBe(true);
    expect(canTransitionMissingPersonStatus("missing", "reunited")).toBe(false);
  });

  it("allows only official supply transitions", () => {
    expect(canTransitionSupplyStatus("requested", "dispatched")).toBe(true);
    expect(canTransitionSupplyStatus("requested", "verified")).toBe(false);
  });
});

describe("distance utility", () => {
  it("returns kilometers for valid coordinates", () => {
    expect(calculateDistanceKm(15.84, 74.501, 15.835, 74.495)).toBeGreaterThan(0);
  });
});
