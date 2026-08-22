import React from "react";
import { createRoot } from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import OfflineDemo from "./demo/OfflineDemo";

registerSW({ immediate: true });

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <OfflineDemo />
  </React.StrictMode>
);
