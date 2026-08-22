import { useEffect, useState } from "react";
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
    type: "bridge_blocked",
    description: "Road access is blocked after heavy rainfall.",
    severity: "medium",
    latitude: 15.85,
    longitude: 74.51,
    reporterId: "R-001",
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

  useEffect(() => {
    return networkService.subscribeNetworkStatus((state) => {
      if (state.online) syncEvents();
    });
    // The subscription must be registered once for the lifetime of the offline screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
          <p>RELAY OPERATIONS</p>
          <h1>Offline Operations</h1>
        </div>
        <span className={network.online ? "status online" : "status offline"}>
          {network.status}
        </span>
      </section>

      <section className="toolbar" aria-label="Offline operations">
        <button type="button" onClick={() => networkService.simulateNetworkStatus(false)}>
          Work Offline
        </button>
        <button type="button" onClick={() => networkService.simulateNetworkStatus(true)}>
          Restore Connection
        </button>
        <button type="button" onClick={createOfflineIncident}>
          Report Offline Incident
        </button>
        <button type="button" onClick={refreshPendingEvents}>
          Refresh Queue
        </button>
        <button type="button" onClick={syncEvents}>
          Sync Pending Work
        </button>
        <button type="button" onClick={verifyLedger}>
          Verify Evidence
        </button>
        <button type="button" onClick={generateRelay}>
          Create QR Relay
        </button>
      </section>

      <section className="demo-grid">
        <article>
          <div className="panel-heading"><h2>Pending Work</h2><span className="count">{pendingEvents.length}</span></div>
          {pendingEvents.length ? (
            <div className="event-list">
              {pendingEvents.map((event) => (
                <div className="event-row" key={event.id}>
                  <div><strong>{event.eventType.replaceAll("_", " ")}</strong><span>{event.entityId}</span></div>
                  <span className={`sync-pill ${event.syncStatus}`}>{event.syncStatus}</span>
                </div>
              ))}
            </div>
          ) : <p className="empty-state">No pending operations.</p>}
        </article>
        <article>
          <div className="panel-heading"><h2>Evidence Ledger</h2><span className={`ledger-dot ${ledgerResult?.valid ? "valid" : ""}`} /></div>
          {ledgerResult ? (
            <div className={`ledger-state ${ledgerResult.valid ? "valid" : "invalid"}`}>
              <strong>{ledgerResult.valid ? "Verified" : "Review required"}</strong>
              <span>{ledgerResult.valid ? "Evidence chain is intact." : `Issue found at ${ledgerResult.brokenEventId}.`}</span>
            </div>
          ) : <p className="empty-state">Verify the local evidence chain.</p>}
        </article>
        <article>
          <div className="panel-heading"><h2>Field Relay</h2></div>
          {qrCode ? (
            <div className="relay-result"><img src={qrCode} alt="QR relay packet" /><div><strong>Relay ready</strong><span>{getRelayEventCount(relayPacket)} event(s) packaged</span><span>Device R-001</span></div></div>
          ) : <p className="empty-state">Create a QR packet for low-bandwidth transfer.</p>}
        </article>
      </section>

      <p className="message">{message}</p>
    </main>
  );
}

function getRelayEventCount(serializedPacket) {
  try {
    return JSON.parse(serializedPacket).events?.length ?? 0;
  } catch {
    return 0;
  }
}
