import { rescueService } from "../features/responseOperations/services/rescueService";

export function createHelpRequest(payload) {
  return rescueService.createRequest(payload);
}