import { useEffect, useState } from "react";
import { isOnline, subscribeNetworkStatus } from "../services/networkService";
import { NETWORK_STATUS } from "../utils/constants";

export function useNetworkStatus() {
  const [state, setState] = useState(() => ({
    online: isOnline(),
    status: isOnline() ? NETWORK_STATUS.ONLINE : NETWORK_STATUS.OFFLINE
  }));

  useEffect(() => subscribeNetworkStatus(setState), []);

  return state;
}
