import type { RescueRequest, RescueUnit } from "../types/responseOperations";
import { calculateDistanceKm, isValidLatitude, isValidLongitude } from "./distance";

export function calculatePriorityScore(request: Pick<RescueRequest, "severity" | "victimCount" | "type" | "cannotTravel">): number {
  const severity = clamp(request.severity, 0, 100);
  const medicalUrgency = request.type === "medical" ? 100 : request.type === "trapped" ? 80 : request.type === "evacuation" ? 55 : 35;
  const victimFactor = clamp(request.victimCount * 20, 0, 100);
  const immobilityFactor = request.cannotTravel ? 100 : 0;

  return Math.round(severity * 0.5 + medicalUrgency * 0.25 + victimFactor * 0.15 + immobilityFactor * 0.1);
}

export function getPriorityLabel(score: number): "Critical" | "High" | "Medium" | "Low" {
  if (score >= 85) return "Critical";
  if (score >= 70) return "High";
  if (score >= 45) return "Medium";
  return "Low";
}

export function findNearestAvailableRescueUnit(request: RescueRequest, units: RescueUnit[]): RescueUnit | null {
  return units
    .filter((unit) => unit.available)
    .map((unit) => ({ unit, distance: calculateDistanceKm(request.latitude, request.longitude, unit.latitude, unit.longitude) }))
    .sort((a, b) => a.distance - b.distance)[0]?.unit ?? null;
}

export function validateRescueRequest(request: Pick<RescueRequest, "latitude" | "longitude" | "severity" | "victimCount" | "type">): string | null {
  if (!isValidLatitude(request.latitude) || !isValidLongitude(request.longitude)) return "Please enter valid coordinates.";
  if (!Number.isFinite(request.victimCount) || request.victimCount <= 0) return "Please enter a valid victim count.";
  if (!Number.isFinite(request.severity) || request.severity < 0 || request.severity > 100) return "Severity must be between 0 and 100.";
  if (!request.type) return "Rescue type is required.";
  return null;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}
