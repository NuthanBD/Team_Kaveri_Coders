import { useEffect, useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import type { EvidenceEvent, MissingPerson, RescueRequest, RescueStatus, RescueType, Supply, SupplyStatus, SupplyType } from "../types/responseOperations";
import { eventService } from "../services/eventService";
import { missingPersonService } from "../services/missingPersonService";
import { rescueService } from "../services/rescueService";
import { supplyService } from "../services/supplyService";
import { calculatePriorityScore, getPriorityLabel } from "../utils/rescue";

interface Props {
  icons: Record<"Activity" | "ClipboardList" | "PackageCheck" | "Search" | "ShieldCheck" | "Truck", LucideIcon>;
}

type View = "rescue" | "missing" | "supplies";

export function ResponseOperationsApp({ icons }: Props) {
  const [view, setView] = useState<View>("rescue");
  const [requests, setRequests] = useState<RescueRequest[]>([]);
  const [people, setPeople] = useState<MissingPerson[]>([]);
  const [supplies, setSupplies] = useState<Supply[]>([]);
  const [events, setEvents] = useState<EvidenceEvent[]>([]);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    setRequests(await rescueService.getRequests());
    setPeople(await missingPersonService.getMissing());
    setSupplies(await supplyService.getSupplies());
    setEvents(await eventService.listEvents());
  };

  useEffect(() => {
    refresh().catch(() => setError("Unable to load response operations."));
  }, []);

  const runAction = async (action: () => Promise<unknown>) => {
    setError(null);
    try {
      await action();
      await refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to complete action.");
    }
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">RELAY</p>
          <h1>Response Operations</h1>
        </div>
        <div className="metric-strip">
          <Metric label="Active Rescue" value={requests.filter((item) => !["completed", "cancelled"].includes(item.status)).length} />
          <Metric label="Missing Cases" value={people.filter((item) => item.status === "missing" || item.status === "possible_match").length} />
          <Metric label="Open Supplies" value={supplies.filter((item) => item.status !== "verified" && item.status !== "cancelled").length} />
        </div>
      </header>

      <nav className="tabs" aria-label="Response operations views">
        <Tab active={view === "rescue"} icon={icons.Truck} label="Rescue Requests" onClick={() => setView("rescue")} />
        <Tab active={view === "missing"} icon={icons.Search} label="Missing & Found" onClick={() => setView("missing")} />
        <Tab active={view === "supplies"} icon={icons.PackageCheck} label="Supplies" onClick={() => setView("supplies")} />
      </nav>

      {error && <div className="error-banner">{error}</div>}

      {view === "rescue" && <RescuePanel requests={requests} runAction={runAction} icon={icons.Activity} />}
      {view === "missing" && <MissingPanel people={people} runAction={runAction} icon={icons.ClipboardList} />}
      {view === "supplies" && <SupplyPanel supplies={supplies} events={events} runAction={runAction} icon={icons.ShieldCheck} />}
    </main>
  );
}

function RescuePanel({ requests, runAction, icon: Icon }: { requests: RescueRequest[]; runAction: (action: () => Promise<unknown>) => void; icon: LucideIcon }) {
  const [statusFilter, setStatusFilter] = useState<RescueStatus | "all">("all");
  const [type, setType] = useState<RescueType>("medical");
  const [severity, setSeverity] = useState(95);
  const [victimCount, setVictimCount] = useState(2);
  const [cannotTravel, setCannotTravel] = useState(true);
  const [latitude, setLatitude] = useState(15.84);
  const [longitude, setLongitude] = useState(74.501);
  const filtered = statusFilter === "all" ? requests : requests.filter((item) => item.status === statusFilter);

  return (
    <section className="workspace">
      <form
        className="panel"
        onSubmit={(event) => {
          event.preventDefault();
          runAction(() => rescueService.createRequest({ type, severity, victimCount, cannotTravel, latitude, longitude }));
        }}
      >
        <PanelTitle icon={Icon} title="Create Rescue Request" />
        <div className="form-grid">
          <label>Type<select value={type} onChange={(event) => setType(event.target.value as RescueType)}><option value="medical">Medical</option><option value="trapped">Trapped</option><option value="evacuation">Evacuation</option><option value="other">Other</option></select></label>
          <label>Severity<input type="number" min="0" max="100" value={severity} onChange={(event) => setSeverity(Number(event.target.value))} /></label>
          <label>Victims<input type="number" min="1" value={victimCount} onChange={(event) => setVictimCount(Number(event.target.value))} /></label>
          <label>Latitude<input type="number" step="0.001" value={latitude} onChange={(event) => setLatitude(Number(event.target.value))} /></label>
          <label>Longitude<input type="number" step="0.001" value={longitude} onChange={(event) => setLongitude(Number(event.target.value))} /></label>
          <label className="checkbox"><input type="checkbox" checked={cannotTravel} onChange={(event) => setCannotTravel(event.target.checked)} /> Cannot travel</label>
        </div>
        <button type="submit">Create Request</button>
      </form>

      <div className="panel wide">
        <div className="section-header">
          <PanelTitle icon={Icon} title="Rescue Requests" />
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as RescueStatus | "all")}>
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="assigned">Assigned</option>
            <option value="dispatched">Dispatched</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <div className="card-list">
          {filtered.map((request) => (
            <RescueCard key={request.id} request={request} runAction={runAction} />
          ))}
        </div>
      </div>
    </section>
  );
}

function RescueCard({ request, runAction }: { request: RescueRequest; runAction: (action: () => Promise<unknown>) => void }) {
  const score = calculatePriorityScore(request);
  const label = getPriorityLabel(score);
  const [recommended, setRecommended] = useState<string | null>(null);

  useEffect(() => {
    rescueService.recommendUnit(request.id).then((unit) => setRecommended(unit?.id ?? null)).catch(() => setRecommended(null));
  }, [request.id, request.status]);

  return (
    <article className="record-card">
      <div className="record-top">
        <strong>{request.id}</strong>
        <StatusBadge status={request.status} />
      </div>
      <div className="record-grid">
        <span>Type: {titleCase(request.type)}</span>
        <span>Severity: {request.severity}</span>
        <span>{request.victimCount} victims</span>
        <span>{request.cannotTravel ? "Cannot Travel" : "Can Travel"}</span>
        <span>Priority: {score} ({label})</span>
        <span>Assigned: {request.assignedRescueUnitId ?? "None"}</span>
        <span>Recommended: {recommended ?? "No unit"}</span>
        <span>{new Date(request.timestamp).toLocaleString()}</span>
      </div>
      <div className="actions">
        {request.status === "pending" && <button onClick={() => runAction(() => rescueService.assignUnit(request.id))}>Assign Unit</button>}
        {request.status === "assigned" && <button onClick={() => runAction(() => rescueService.transition(request.id, "dispatched"))}>Dispatch</button>}
        {request.status === "dispatched" && <button onClick={() => runAction(() => rescueService.transition(request.id, "completed"))}>Complete</button>}
        {["pending", "assigned", "dispatched"].includes(request.status) && <button className="secondary" onClick={() => runAction(() => rescueService.transition(request.id, "cancelled"))}>Cancel</button>}
      </div>
    </article>
  );
}

function MissingPanel({ people, runAction, icon: Icon }: { people: MissingPerson[]; runAction: (action: () => Promise<unknown>) => void; icon: LucideIcon }) {
  const [name, setName] = useState("Rahul");
  const [age, setAge] = useState(28);
  const [description, setDescription] = useState("Blue shirt, injured left arm");
  const [lastSeenLatitude, setLastSeenLatitude] = useState(15.84);
  const [lastSeenLongitude, setLastSeenLongitude] = useState(74.5);
  const [activeStatus, setActiveStatus] = useState<MissingPerson["status"]>("missing");
  const visiblePeople = people.filter((person) => person.status === activeStatus);

  return (
    <section className="workspace">
      <form className="panel" onSubmit={(event) => {
        event.preventDefault();
        runAction(() => missingPersonService.reportMissing({ name, age, description, lastSeenLatitude, lastSeenLongitude, photo: null }));
      }}>
        <PanelTitle icon={Icon} title="Report Missing Person" />
        <div className="form-grid">
          <label>Name<input value={name} onChange={(event) => setName(event.target.value)} /></label>
          <label>Age<input type="number" min="0" value={age} onChange={(event) => setAge(Number(event.target.value))} /></label>
          <label className="span-2">Description<input value={description} onChange={(event) => setDescription(event.target.value)} /></label>
          <label>Last Seen Latitude<input type="number" step="0.001" value={lastSeenLatitude} onChange={(event) => setLastSeenLatitude(Number(event.target.value))} /></label>
          <label>Last Seen Longitude<input type="number" step="0.001" value={lastSeenLongitude} onChange={(event) => setLastSeenLongitude(Number(event.target.value))} /></label>
        </div>
        <button type="submit">Report Missing</button>
      </form>

      <div className="panel wide">
        <div className="section-header">
          <PanelTitle icon={Icon} title="Missing & Found" />
          <select value={activeStatus} onChange={(event) => setActiveStatus(event.target.value as MissingPerson["status"])}>
            <option value="missing">Missing</option>
            <option value="possible_match">Possible Matches</option>
            <option value="found">Found</option>
            <option value="reunited">Reunited</option>
          </select>
        </div>
        <div className="card-list">
          {visiblePeople.map((person) => <MissingCard key={person.id} person={person} runAction={runAction} />)}
        </div>
      </div>
    </section>
  );
}

function MissingCard({ person, runAction }: { person: MissingPerson; runAction: (action: () => Promise<unknown>) => void }) {
  const demoFoundPerson = useMemo<MissingPerson>(() => ({
    ...person,
    id: `${person.id}-FOUND`,
    status: "found",
    foundLatitude: person.lastSeenLatitude,
    foundLongitude: person.lastSeenLongitude,
    foundTimestamp: new Date().toISOString()
  }), [person]);

  return (
    <article className="record-card">
      <div className="record-top"><strong>{person.id}</strong><StatusBadge status={person.status} /></div>
      <div className="record-grid">
        <span>Name: {person.name}</span>
        <span>Age: {person.age ?? "Unknown"}</span>
        <span className="span-2">{person.description}</span>
        <span>Last Seen: {person.lastSeenLatitude}, {person.lastSeenLongitude}</span>
        <span>{new Date(person.timestamp).toLocaleString()}</span>
      </div>
      <div className="actions">
        {person.status === "missing" && <button onClick={() => runAction(async () => {
          const matches = await missingPersonService.findMatches(demoFoundPerson);
          if (matches.length === 0) throw new Error("No possible match found.");
          await missingPersonService.transition(person.id, "possible_match");
        })}>Find Possible Match</button>}
        {(person.status === "missing" || person.status === "possible_match") && <button onClick={() => runAction(() => missingPersonService.transition(person.id, "found"))}>Mark Found</button>}
        {person.status === "found" && <button onClick={() => runAction(() => missingPersonService.transition(person.id, "reunited"))}>Mark Reunited</button>}
      </div>
    </article>
  );
}

function SupplyPanel({ supplies, events, runAction, icon: Icon }: { supplies: Supply[]; events: EvidenceEvent[]; runAction: (action: () => Promise<unknown>) => void; icon: LucideIcon }) {
  const [shelterId, setShelterId] = useState("S-002");
  const [type, setType] = useState<SupplyType>("food");
  const [quantity, setQuantity] = useState(300);
  const [reason, setReason] = useState("Food stock below required level");

  return (
    <section className="workspace">
      <form className="panel" onSubmit={(event) => {
        event.preventDefault();
        runAction(() => supplyService.createRequest({ shelterId, type, quantity, reason, requestedBy: "R-001" }));
      }}>
        <PanelTitle icon={Icon} title="Create Supply Request" />
        <div className="form-grid">
          <label>Shelter ID<input value={shelterId} onChange={(event) => setShelterId(event.target.value)} /></label>
          <label>Type<select value={type} onChange={(event) => setType(event.target.value as SupplyType)}><option value="food">Food</option><option value="water">Water</option><option value="medicine">Medicine</option><option value="blanket">Blanket</option><option value="other">Other</option></select></label>
          <label>Quantity<input type="number" min="1" value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} /></label>
          <label className="span-2">Reason<input value={reason} onChange={(event) => setReason(event.target.value)} /></label>
        </div>
        <button type="submit">Request Supply</button>
      </form>

      <div className="panel wide">
        <PanelTitle icon={Icon} title="Supply Tracking" />
        <div className="card-list">
          {supplies.map((supply) => <SupplyCard key={supply.id} supply={supply} runAction={runAction} />)}
        </div>
      </div>

      <div className="panel wide">
        <PanelTitle icon={Icon} title="Evidence Events" />
        <div className="event-list">
          {events.map((event) => <code key={event.id}>{event.id} {event.eventType} {event.entityId} {event.syncStatus}</code>)}
          {events.length === 0 && <p className="muted">Supply actions will create pending evidence events for Member 4.</p>}
        </div>
      </div>
    </section>
  );
}

function SupplyCard({ supply, runAction }: { supply: Supply; runAction: (action: () => Promise<unknown>) => void }) {
  return (
    <article className="record-card">
      <div className="record-top"><strong>{supply.id}</strong><StatusBadge status={supply.status} /></div>
      <div className="record-grid">
        <span>Shelter: {supply.shelterId}</span>
        <span>Type: {titleCase(supply.type)}</span>
        <span>Quantity: {supply.quantity}</span>
        <span>{supply.reason ?? "No reason supplied"}</span>
      </div>
      <div className="actions">
        {supply.status === "requested" && <button onClick={() => runAction(() => supplyService.transition(supply.id, "dispatched"))}>Dispatch</button>}
        {supply.status === "dispatched" && <button onClick={() => runAction(() => supplyService.transition(supply.id, "delivered", { deliveredQuantity: supply.quantity, deliveredBy: "R-001", deliveredTimestamp: new Date().toISOString() }))}>Mark Delivered</button>}
        {supply.status === "delivered" && <button onClick={() => runAction(() => supplyService.transition(supply.id, "verified"))}>Verify</button>}
        {["requested", "dispatched"].includes(supply.status) && <button className="secondary" onClick={() => runAction(() => supplyService.transition(supply.id, "cancelled"))}>Cancel</button>}
      </div>
    </article>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return <div className="metric"><span>{label}</span><strong>{value}</strong></div>;
}

function Tab({ active, icon: Icon, label, onClick }: { active: boolean; icon: LucideIcon; label: string; onClick: () => void }) {
  return <button className={active ? "tab active" : "tab"} onClick={onClick}><Icon size={18} />{label}</button>;
}

function PanelTitle({ icon: Icon, title }: { icon: LucideIcon; title: string }) {
  return <h2><Icon size={18} />{title}</h2>;
}

function StatusBadge({ status }: { status: string }) {
  return <span className={`badge ${status}`}>{status.replace("_", " ")}</span>;
}

function titleCase(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
