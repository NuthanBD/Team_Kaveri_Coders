export type RescueStatus = "pending" | "assigned" | "dispatched" | "completed" | "cancelled";
export type RescueType = "medical" | "trapped" | "evacuation" | "other";
export type MissingPersonStatus = "missing" | "possible_match" | "found" | "reunited";
export type SupplyStatus = "requested" | "dispatched" | "delivered" | "verified" | "cancelled";
export type SyncStatus = "pending" | "syncing" | "synced" | "failed";
export type SupplyType = "food" | "water" | "medicine" | "blanket" | "other";

export interface Location {
  latitude: number;
  longitude: number;
}

export interface RescueRequest extends Location {
  id: string;
  severity: number;
  victimCount: number;
  type: RescueType;
  cannotTravel: boolean;
  status: RescueStatus;
  assignedRescueUnitId: string | null;
  timestamp: string;
}

export interface RescueUnit extends Location {
  id: string;
  name: string;
  available: boolean;
}

export interface MissingPerson {
  id: string;
  name: string;
  age: number | null;
  description: string;
  lastSeenLatitude: number | null;
  lastSeenLongitude: number | null;
  photo: string | null;
  status: MissingPersonStatus;
  timestamp: string;
  foundLatitude?: number | null;
  foundLongitude?: number | null;
  foundTimestamp?: string | null;
}

export interface Supply {
  id: string;
  shelterId: string;
  type: SupplyType;
  quantity: number;
  status: SupplyStatus;
  timestamp: string;
  reason?: string;
  requestedBy?: string;
  deliveredQuantity?: number;
  deliveredBy?: string;
  deliveryNote?: string;
  deliveredTimestamp?: string;
}

export interface EvidenceEvent {
  id: string;
  eventType: "SUPPLY_REQUESTED" | "SUPPLY_DISPATCHED" | "SUPPLY_DELIVERED" | "SUPPLY_VERIFIED";
  entityType: "supply";
  entityId: string;
  payload: Record<string, unknown>;
  deviceId: string;
  timestamp: string;
  previousHash: string | null;
  hash: string | null;
  syncStatus: SyncStatus;
}

export interface MatchResult {
  personId: string;
  score: number;
}
