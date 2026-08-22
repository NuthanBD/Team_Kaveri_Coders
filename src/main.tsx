import React from "react";
import ReactDOM from "react-dom/client";
import { Activity, ClipboardList, PackageCheck, Search, ShieldCheck, Truck } from "lucide-react";
import "./styles.css";
import { ResponseOperationsApp } from "./components/ResponseOperationsApp";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ResponseOperationsApp
      icons={{
        Activity,
        ClipboardList,
        PackageCheck,
        Search,
        ShieldCheck,
        Truck
      }}
    />
  </React.StrictMode>
);
