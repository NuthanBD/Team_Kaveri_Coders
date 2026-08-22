import { demoSupplies } from "../data/demoData";
import type { Supply, SupplyStatus } from "../types/responseOperations";
import { canTransitionSupplyStatus } from "../utils/statusTransitions";
import { apiRequest, API_ENDPOINTS } from "./apiClient";
import { eventService } from "./eventService";
import { nextId, readStore, writeStore } from "./localStore";

const STORE_KEY = "relay.member3.supplies";
const DEVICE_ID = "R-001";

export const supplyService = {
  async getSupplies(): Promise<Supply[]> {
    return (await apiRequest<Supply[]>(API_ENDPOINTS.supplies)) ?? readStore(STORE_KEY, demoSupplies);
  },

  async createRequest(input: Omit<Supply, "id" | "status" | "timestamp">): Promise<Supply> {
    validateSupply(input);
    const supplies = readStore<Supply[]>(STORE_KEY, demoSupplies);
    const supply: Supply = {
      ...input,
      id: nextId("SUP", supplies.map((item) => item.id)),
      status: "requested",
      timestamp: new Date().toISOString()
    };
    await eventService.emitSupplyEvent({
      eventType: "SUPPLY_REQUESTED",
      entityType: "supply",
      entityId: supply.id,
      payload: {
        shelterId: supply.shelterId,
        type: supply.type,
        quantity: supply.quantity,
        reason: supply.reason,
        requestedBy: supply.requestedBy
      },
      deviceId: DEVICE_ID
    });

    const apiResult = await apiRequest<Supply>(API_ENDPOINTS.supplies, {
      method: "POST",
      body: JSON.stringify(supply)
    });
    const savedSupplies = writeStore(STORE_KEY, [...supplies, supply]);
    return apiResult ?? savedSupplies[savedSupplies.length - 1];
  },

  async transition(supplyId: string, status: SupplyStatus, payload: Partial<Supply> = {}): Promise<Supply> {
    const supplies = readStore<Supply[]>(STORE_KEY, demoSupplies);
    const supply = supplies.find((item) => item.id === supplyId);
    if (!supply) throw new Error("Supply not found.");
    if (!canTransitionSupplyStatus(supply.status, status)) throw new Error("Invalid status transition.");

    const updatedSupply: Supply = { ...supply, ...payload, status };
    await eventService.emitSupplyEvent({
      eventType: eventTypeForStatus(status),
      entityType: "supply",
      entityId: supplyId,
      payload: { ...updatedSupply },
      deviceId: DEVICE_ID
    });

    const updated = supplies.map((item) => (item.id === supplyId ? updatedSupply : item));
    const apiResult = await apiRequest<Supply>(`${API_ENDPOINTS.supplies}/${supplyId}`, {
      method: "PUT",
      body: JSON.stringify(updatedSupply)
    });
    if (apiResult) return apiResult;
    writeStore(STORE_KEY, updated);
    return updatedSupply;
  }
};

function validateSupply(input: Pick<Supply, "shelterId" | "type" | "quantity">): void {
  if (!input.shelterId.trim()) throw new Error("Shelter ID is required.");
  if (!input.type) throw new Error("Supply type is required.");
  if (!Number.isFinite(input.quantity) || input.quantity <= 0) throw new Error("Supply quantity must be greater than zero.");
}

function eventTypeForStatus(status: SupplyStatus) {
  if (status === "dispatched") return "SUPPLY_DISPATCHED";
  if (status === "delivered") return "SUPPLY_DELIVERED";
  if (status === "verified") return "SUPPLY_VERIFIED";
  throw new Error("Supply event is not required for this status.");
}
