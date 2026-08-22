import { demoMissingPersons } from "../data/demoData";
import type { MatchResult, MissingPerson, MissingPersonStatus } from "../types/responseOperations";
import { calculateMatchScore } from "../utils/matching";
import { isValidLatitude, isValidLongitude } from "../utils/distance";
import { canTransitionMissingPersonStatus } from "../utils/statusTransitions";
import { apiRequest, API_ENDPOINTS } from "./apiClient";
import { nextId, readStore, writeStore } from "./localStore";

const STORE_KEY = "relay.member3.missingPersons";

export const missingPersonService = {
  async getMissing(): Promise<MissingPerson[]> {
    return (await apiRequest<MissingPerson[]>(API_ENDPOINTS.missingPersons)) ?? readStore(STORE_KEY, demoMissingPersons);
  },

  async reportMissing(input: Omit<MissingPerson, "id" | "status" | "timestamp">): Promise<MissingPerson> {
    validatePerson(input);
    const people = readStore<MissingPerson[]>(STORE_KEY, demoMissingPersons);
    const person: MissingPerson = {
      ...input,
      id: nextId("MP", people.map((item) => item.id)),
      status: "missing",
      timestamp: new Date().toISOString()
    };

    const apiResult = await apiRequest<MissingPerson>(API_ENDPOINTS.missingPersons, {
      method: "POST",
      body: JSON.stringify(person)
    });
    const savedPeople = writeStore(STORE_KEY, [...people, person]);
    return apiResult ?? savedPeople[savedPeople.length - 1];
  },

  async reportFound(input: Omit<MissingPerson, "id" | "status" | "timestamp">): Promise<MissingPerson> {
    validatePerson(input);
    const people = readStore<MissingPerson[]>(STORE_KEY, demoMissingPersons);
    const person: MissingPerson = {
      ...input,
      id: nextId("MP", people.map((item) => item.id)),
      status: "found",
      timestamp: new Date().toISOString(),
      foundTimestamp: new Date().toISOString()
    };
    const savedPeople = writeStore(STORE_KEY, [...people, person]);
    return savedPeople[savedPeople.length - 1];
  },

  async findMatches(foundPerson: MissingPerson): Promise<MatchResult[]> {
    const people = await this.getMissing();
    return people
      .filter((person) => person.status === "missing" || person.status === "possible_match")
      .map((person) => ({ personId: person.id, score: calculateMatchScore(person, foundPerson) }))
      .filter((match) => match.score >= 50)
      .sort((a, b) => b.score - a.score);
  },

  async transition(personId: string, status: MissingPersonStatus): Promise<MissingPerson> {
    const people = readStore<MissingPerson[]>(STORE_KEY, demoMissingPersons);
    const person = people.find((item) => item.id === personId);
    if (!person) throw new Error("Missing person not found.");
    if (!canTransitionMissingPersonStatus(person.status, status)) throw new Error("Invalid status transition.");
    const updated = people.map((item) => (item.id === personId ? { ...item, status } : item));
    writeStore(STORE_KEY, updated);
    return updated.find((item) => item.id === personId)!;
  }
};

function validatePerson(input: Pick<MissingPerson, "name" | "age" | "lastSeenLatitude" | "lastSeenLongitude">): void {
  if (!input.name.trim()) throw new Error("Name is required.");
  if (input.age !== null && (!Number.isFinite(input.age) || input.age < 0 || input.age > 120)) throw new Error("Please enter a valid age.");
  if (input.lastSeenLatitude !== null && !isValidLatitude(input.lastSeenLatitude)) throw new Error("Please enter a valid latitude.");
  if (input.lastSeenLongitude !== null && !isValidLongitude(input.lastSeenLongitude)) throw new Error("Please enter a valid longitude.");
}
