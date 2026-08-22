import { NETWORK_STATUS } from "../utils/constants";

let simulatedOnline = null;
const subscribers = new Set();

function browserOnline() {
  return typeof navigator === "undefined" ? true : navigator.onLine;
}

function currentOnline() {
  return simulatedOnline ?? browserOnline();
}

function notifySubscribers() {
  const online = currentOnline();
  const status = online ? NETWORK_STATUS.ONLINE : NETWORK_STATUS.OFFLINE;
  subscribers.forEach((callback) => callback({ online, status }));
}

if (typeof window !== "undefined") {
  window.addEventListener("online", notifySubscribers);
  window.addEventListener("offline", notifySubscribers);
}

export function isOnline() {
  return currentOnline();
}

export function subscribeNetworkStatus(callback) {
  subscribers.add(callback);
  callback({
    online: currentOnline(),
    status: currentOnline() ? NETWORK_STATUS.ONLINE : NETWORK_STATUS.OFFLINE
  });

  return () => subscribers.delete(callback);
}

export function simulateNetworkStatus(online) {
  simulatedOnline = online;
  notifySubscribers();
}

export function clearSimulatedNetworkStatus() {
  simulatedOnline = null;
  notifySubscribers();
}

export const networkService = {
  isOnline,
  subscribeNetworkStatus,
  simulateNetworkStatus,
  clearSimulatedNetworkStatus
};
