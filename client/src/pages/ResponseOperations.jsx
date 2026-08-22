import { Activity, ClipboardList, PackageCheck, Search, ShieldCheck, Truck } from "lucide-react";
import { ResponseOperationsApp } from "../features/responseOperations/ResponseOperationsApp";
import "../features/responseOperations/styles.css";

export default function ResponseOperations() {
  return (
    <ResponseOperationsApp
      icons={{ Activity, ClipboardList, PackageCheck, Search, ShieldCheck, Truck }}
    />
  );
}