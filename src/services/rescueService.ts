import { demoRescueRequests, demoRescueUnits } from "../data/demoData";
import type { RescueRequest, RescueStatus } from "../types/responseOperations";
import { findNearestAvailableRescueUnit, validateRescueRequest } from "../utils/rescue";
import { canTransitionRescueStatus } from "../utils/statusTransitions";
import { apiRequest, API_ENDPOINTS } from "./apiClient";
import { nextId, readStore, writeStore } from "./localStore";

const REQUEST_STORE_KEY = "relay.member3.rescueRequests";
const UNIT_STORE_KEY = "relay.member3.rescueUnits";

export const rescueService = {
  async getRequests(): Promise<RescueRequest[]> {
    return (await apiRequest<RescueRequest[]>(API_ENDPOINTS.rescueRequests)) ?? readStore(REQUEST_STORE_KEY, demoRescueRequests);
  },

  async getUnits() {
    return readStore(UNIT_STORE_KEY, demoRescueUnits);
  },

  async createRequest(input: Omit<RescueRequest, "id" | "status" | "assignedRescueUnitId" | "timestamp">): Promise<RescueRequest> {
    const validationError = validateRescueRequest(input);
    if (validationError) throw new Error(validationError);

    const requests = readStore<RescueRequest[]>(REQUEST_STORE_KEY, demoRescueRequests);
    const request: RescueRequest = {
      ...input,
      id: nextId("RR", requests.map((item) => item.id)),
      status: "pending",
      assignedRescueUnitId: null,
      timestamp: new Date().toISOString()
    };

    const apiResult = await apiRequest<RescueRequest>(API_ENDPOINTS.rescueRequests, {
      method: "POST",
      body: JSON.stringify(request)
    });
    const savedRequests = writeStore(REQUEST_STORE_KEY, [...requests, request]);
    return apiResult ?? savedRequests[savedRequests.length - 1];
  },

  async recommendUnit(requestId: string) {
    const requests = await this.getRequests();
    const units = await this.getUnits();
    const request = requests.find((item) => item.id === requestId);
    if (!request) throw new Error("Rescue request not found.");
    return findNearestAvailableRescueUnit(request, units);
  },

  async assignUnit(requestId: string, rescueUnitId?: string): Promise<RescueRequest> {
    const requests = readStore<RescueRequest[]>(REQUEST_STORE_KEY, demoRescueRequests);
    const units = readStore(UNIT_STORE_KEY, demoRescueUnits);
    const request = requests.find((item) => item.id === requestId);
    if (!request) throw new Error("Rescue request not found.");
    if (!canTransitionRescueStatus(request.status, "assigned")) throw new Error("Invalid status transition.");

    const unit = rescueUnitId ? units.find((item) => item.id === rescueUnitId && item.available) : findNearestAvailableRescueUnit(request, units);
    if (!unit) throw new Error("No available rescue unit found.");

    writeStore(UNIT_STORE_KEY, units.map((item) => (item.id === unit.id ? { ...item, available: false } : item)));
    return updateRequest(requestId, { status: "assigned", assignedRescueUnitId: unit.id });
  },

  async transition(requestId: string, status: RescueStatus): Promise<RescueRequest> {
    const requests = readStore<RescueRequest[]>(REQUEST_STORE_KEY, demoRescueRequests);
    const request = requests.find((item) => item.id === requestId);
    if (!request) throw new Error("Rescue request not found.");
    if (!canTransitionRescueStatus(request.status, status)) throw new Error("Invalid status transition.");
    return updateRequest(requestId, { status });
  }
};

async function updateRequest(requestId: string, patch: Partial<RescueRequest>): Promise<RescueRequest> {
  const requests = readStore<RescueRequest[]>(REQUEST_STORE_KEY, demoRescueRequests);
  const updated = requests.map((request) => (request.id === requestId ? { ...request, ...patch } : request));
  const saved = updated.find((request) => request.id === requestId);
  if (!saved) throw new Error("Rescue request not found.");

  const apiResult = await apiRequest<RescueRequest>(`${API_ENDPOINTS.rescueRequests}/${requestId}`, {
    method: "PUT",
    body: JSON.stringify(saved)
  });
  if (apiResult) return apiResult;
  writeStore(REQUEST_STORE_KEY, updated);
  return saved;
}
