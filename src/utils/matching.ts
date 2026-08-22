import type { MissingPerson } from "../types/responseOperations";
import { calculateDistanceKm } from "./distance";

export function calculateMatchScore(missingPerson: MissingPerson, foundPerson: MissingPerson): number {
  const nameScore = jaccardSimilarity(missingPerson.name, foundPerson.name) * 40;
  const ageScore = scoreAge(missingPerson.age, foundPerson.age) * 20;
  const descriptionScore = jaccardSimilarity(missingPerson.description, foundPerson.description) * 30;
  const locationScore = scoreLocation(missingPerson, foundPerson) * 10;

  return Math.round(nameScore + ageScore + descriptionScore + locationScore);
}

export function jaccardSimilarity(left: string, right: string): number {
  const leftTokens = tokenize(left);
  const rightTokens = tokenize(right);
  if (leftTokens.size === 0 && rightTokens.size === 0) return 1;
  const intersection = [...leftTokens].filter((token) => rightTokens.has(token)).length;
  const union = new Set([...leftTokens, ...rightTokens]).size;
  return union === 0 ? 0 : intersection / union;
}

function scoreAge(left: number | null, right: number | null): number {
  if (left === null || right === null) return 0.5;
  const gap = Math.abs(left - right);
  if (gap === 0) return 1;
  if (gap <= 2) return 0.8;
  if (gap <= 5) return 0.5;
  return 0;
}

function scoreLocation(missingPerson: MissingPerson, foundPerson: MissingPerson): number {
  if (
    missingPerson.lastSeenLatitude === null ||
    missingPerson.lastSeenLongitude === null ||
    foundPerson.foundLatitude === undefined ||
    foundPerson.foundLatitude === null ||
    foundPerson.foundLongitude === undefined ||
    foundPerson.foundLongitude === null
  ) {
    return 0.5;
  }
  const distance = calculateDistanceKm(
    missingPerson.lastSeenLatitude,
    missingPerson.lastSeenLongitude,
    foundPerson.foundLatitude,
    foundPerson.foundLongitude
  );
  if (distance <= 1) return 1;
  if (distance <= 5) return 0.7;
  if (distance <= 20) return 0.35;
  return 0;
}

function tokenize(value: string): Set<string> {
  return new Set(value.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean));
}
