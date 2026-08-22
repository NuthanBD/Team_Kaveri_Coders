import { useState } from "react";
import {
  EVENT_TYPES,
  offlineService,
  relayService,
  repositories,
  syncService,
  useNetworkStatus,
  verifyLedgerIntegrity
} from "../index";
import { networkService } from "../services/networkService";
import "../styles/offline-demo.css";

function sampleIncident() {
  return {
    id: "INC-001",
    title: "Bridge access blocked",
    description: "Road access is blocked after heavy rainfall.",
    severity: "medium",
    location: {
      latitude: 15.85,
      longitude: 74.51
    },
    timestamp: new Date().toISOString()
  };
}

export default function OfflineDemo() {
  const network = useNetworkStatus();
  const [pendingEvents, setPendingEvents] = useState([]);
  const [ledgerResult, setLedgerResult] = useState(null);
  const [relayPacket, setRelayPacket] = useState("");
  const [qrCode, setQrCode] = useState("");
  const [message, setMessage] = useState("Ready");

  async function refreshPendingEvents() {
    const events = await repositories.syncQueue.getAll();
    setPendingEvents(events.filter((event) => event.syncStatus !== "synced"));
    return events;
  }

  async function createOfflineIncident() {
    networkService.simulateNetworkStatus(false);
    const incident = sampleIncident();

    const result = await offlineService.createEntity({
      entityType: "incident",
      entityId: incident.id,
      eventType: EVENT_TYPES.INCIDENT_REPORTED,
      data: incident
    });

    await refreshPendingEvents();
    setMessage(`Created ${result.record.id} with Event ${result.event.id}`);
  }

  async function syncEvents() {
    const result = await syncService.syncPendingEvents();
    await refreshPendingEvents();
    setMessage(result.error ?? `Synced ${result.synced} pending Event(s)`);
  }

  async function verifyLedger() {
    const result = await verifyLedgerIntegrity();
    setLedgerResult(result);
    setMessage(result.valid ? "Ledger valid" : `Ledger broken at ${result.brokenEventId}`);
  }

  async function generateRelay() {
    const packet = await relayService.createRelayPacket();
    const serialized = relayService.serializeRelayPacket(packet);
    const image = await relayService.generateRelayQRCode(packet);
    setRelayPacket(serialized);
    setQrCode(image);
    setMessage(`Relay packet contains ${packet.events.length} pending Event(s)`);
  }

  return (
    <main className="relay-demo">
      <section className="demo-header">
        <div>
          <p>RELAY Member 4</p>
          <h1>Offline Infrastructure Demo</h1>
        </div>
        <span className={network.online ? "status online" : "status offline"}>
          {network.status}
        </span>
      </section>

      <section className="toolbar" aria-label="Developer actions">
        <button type="button" onClick={() => networkService.simulateNetworkStatus(false)}>
          Simulate Offline
        </button>
        <button type="button" onClick={() => networkService.simulateNetworkStatus(true)}>
          Simulate Online
        </button>
        <button type="button" onClick={createOfflineIncident}>
          Create Offline Incident
        </button>
        <button type="button" onClick={refreshPendingEvents}>
          View Pending Events
        </button>
        <button type="button" onClick={syncEvents}>
          Sync Pending Events
        </button>
        <button type="button" onClick={verifyLedger}>
          Verify Ledger
        </button>
        <button type="button" onClick={generateRelay}>
          Generate QR Relay
        </button>
      </section>

      <section className="demo-grid">
        <article>
          <h2>Pending Events</h2>
          <pre>{JSON.stringify(pendingEvents, null, 2)}</pre>
        </article>
        <article>
          <h2>Ledger</h2>
          <pre>{JSON.stringify(ledgerResult, null, 2)}</pre>
        </article>
        <article>
          <h2>QR Relay</h2>
          {qrCode ? <img src={qrCode} alt="QR relay packet" /> : null}
          <pre>{relayPacket}</pre>
        </article>
      </section>

      <p className="message">{message}</p>
    </main>
  );
}
