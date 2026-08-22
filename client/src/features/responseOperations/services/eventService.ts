import { demoEvents } from "../data/demoData";
import type { EvidenceEvent } from "../types/responseOperations";
import { nextId, readStore, writeStore } from "./localStore";

const EVENT_STORE_KEY = "relay.member3.events";

export const eventService = {
  async emitSupplyEvent(event: Omit<EvidenceEvent, "id" | "timestamp" | "previousHash" | "hash" | "syncStatus">): Promise<EvidenceEvent> {
    const events = readStore<EvidenceEvent[]>(EVENT_STORE_KEY, demoEvents);
    const nextEvent: EvidenceEvent = {
      ...event,
      id: nextId("EV", events.map((item) => item.id)),
      timestamp: new Date().toISOString(),
      previousHash: null,
      hash: null,
      syncStatus: "pending"
    };
    writeStore(EVENT_STORE_KEY, [...events, nextEvent]);
    return nextEvent;
  },

  async listEvents(): Promise<EvidenceEvent[]> {
    return readStore<EvidenceEvent[]>(EVENT_STORE_KEY, demoEvents);
  }
};
