import type { MissingPersonStatus, RescueStatus, SupplyStatus } from "../types/responseOperations";

const rescueTransitions: Record<RescueStatus, RescueStatus[]> = {
  pending: ["assigned", "cancelled"],
  assigned: ["dispatched", "cancelled"],
  dispatched: ["completed", "cancelled"],
  completed: [],
  cancelled: []
};

const missingTransitions: Record<MissingPersonStatus, MissingPersonStatus[]> = {
  missing: ["possible_match", "found"],
  possible_match: ["found", "missing"],
  found: ["reunited"],
  reunited: []
};

const supplyTransitions: Record<SupplyStatus, SupplyStatus[]> = {
  requested: ["dispatched", "cancelled"],
  dispatched: ["delivered", "cancelled"],
  delivered: ["verified"],
  verified: [],
  cancelled: []
};

export function canTransitionRescueStatus(from: RescueStatus, to: RescueStatus): boolean {
  return rescueTransitions[from].includes(to);
}

export function canTransitionMissingPersonStatus(from: MissingPersonStatus, to: MissingPersonStatus): boolean {
  return missingTransitions[from].includes(to);
}

export function canTransitionSupplyStatus(from: SupplyStatus, to: SupplyStatus): boolean {
  return supplyTransitions[from].includes(to);
}
