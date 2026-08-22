import { useEffect, useState } from "react";
import StatusBadge from "../components/StatusBadge";
import { incidents } from "../data/demoData";
import { createIncident, getResource } from "../services/api";

export default function Incidents() {
  const [records, setRecords] = useState(incidents);
  const [form, setForm] = useState({ type: "flood", severity: "high", latitude: "15.85", longitude: "74.50", description: "", hashtag: "" });
  const [error, setError] = useState("");

  useEffect(() => { getResource("/api/incidents", incidents).then((items) => setRecords(items.map((item) => ({ ...item, location: item.location ?? `${item.latitude}, ${item.longitude}`, severity: typeof item.severity === "number" ? (item.severity >= 85 ? "Critical" : item.severity >= 65 ? "High" : item.severity >= 40 ? "Medium" : "Low") : item.severity, time: item.time ?? new Date(item.timestamp).toLocaleString() })))); }, []);

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      const created = await createIncident({ ...form, latitude: Number(form.latitude), longitude: Number(form.longitude), reporterId: "R-001" });
      setRecords((current) => [{ ...created, location: `${created.latitude}, ${created.longitude}`, time: "Just now" }, ...current]);
      setForm((current) => ({ ...current, description: "", hashtag: "" }));
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Incident could not be saved."); }
  }
  return (
    <section className="p-8">
      <div className="mb-8">
        <p className="mb-2 text-sm text-red-400">INCIDENT COMMAND</p>
        <h1 className="text-3xl font-bold tracking-tight">Incidents</h1>
        <p className="mt-2 text-sm text-white/40">
          Reported emergencies sorted by response priority.
        </p>
      </div>

      <form className="mb-6 grid gap-4 rounded-2xl border border-white/10 bg-white/[0.025] p-5 md:grid-cols-2" onSubmit={submit}>
        <label className="grid gap-2 text-xs font-medium uppercase tracking-wider text-white/45">
          Incident type
          <input className="rounded-lg border border-white/10 bg-[#111722] px-3 py-3 text-sm normal-case tracking-normal text-white outline-none placeholder:text-white/30 focus:border-red-400" placeholder="Flood, landslide, road block" value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })} required />
        </label>
        <label className="grid gap-2 text-xs font-medium uppercase tracking-wider text-white/45">
          Severity
          <select className="rounded-lg border border-white/10 bg-[#111722] px-3 py-3 text-sm normal-case tracking-normal text-white outline-none focus:border-red-400" value={form.severity} onChange={(event) => setForm({ ...form, severity: event.target.value })}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="critical">Critical</option></select>
        </label>
        <label className="grid gap-2 text-xs font-medium uppercase tracking-wider text-white/45">
          Latitude
          <input className="rounded-lg border border-white/10 bg-[#111722] px-3 py-3 text-sm normal-case tracking-normal text-white outline-none placeholder:text-white/30 focus:border-red-400" placeholder="15.850" value={form.latitude} onChange={(event) => setForm({ ...form, latitude: event.target.value })} required />
        </label>
        <label className="grid gap-2 text-xs font-medium uppercase tracking-wider text-white/45">
          Longitude
          <input className="rounded-lg border border-white/10 bg-[#111722] px-3 py-3 text-sm normal-case tracking-normal text-white outline-none placeholder:text-white/30 focus:border-red-400" placeholder="74.500" value={form.longitude} onChange={(event) => setForm({ ...form, longitude: event.target.value })} required />
        </label>
        <label className="grid gap-2 text-xs font-medium uppercase tracking-wider text-white/45 md:col-span-2">
          Description
          <input className="rounded-lg border border-white/10 bg-[#111722] px-3 py-3 text-sm normal-case tracking-normal text-white outline-none placeholder:text-white/30 focus:border-red-400" placeholder="Describe what is happening" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required />
        </label>
        <label className="grid gap-2 text-xs font-medium uppercase tracking-wider text-white/45">
          Hashtag
          <input className="rounded-lg border border-white/10 bg-[#111722] px-3 py-3 text-sm normal-case tracking-normal text-white outline-none placeholder:text-white/30 focus:border-red-400" placeholder="#FloodedRoad" value={form.hashtag} onChange={(event) => setForm({ ...form, hashtag: event.target.value })} />
        </label>
        <button className="self-end" type="submit">Report Incident</button>
        {error && <p className="text-sm text-red-300">{error}</p>}
      </form>

      <div className="rounded-2xl border border-white/10 bg-white/[0.025]">
        <div className="grid grid-cols-[1fr_1fr_auto_auto] gap-4 border-b border-white/10 p-5 text-xs uppercase tracking-wider text-white/35">
          <span>Type</span>
          <span>Location</span>
          <span>Severity</span>
          <span>Reported</span>
        </div>

        <div className="divide-y divide-white/10">
          {records.map((incident) => (
            <div
              key={incident.id}
              className="grid grid-cols-[1fr_1fr_auto_auto] items-center gap-4 p-5 transition hover:bg-white/[0.025]"
            >
              <p className="font-medium">{incident.type}</p>
              <p className="text-sm text-white/45">{incident.location}</p>
              <StatusBadge>{incident.severity}</StatusBadge>
              <p className="text-xs text-white/35">{incident.time}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
