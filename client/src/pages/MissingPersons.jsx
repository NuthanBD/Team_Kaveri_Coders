import { useEffect, useState } from "react";
import StatusBadge from "../components/StatusBadge";
import { missingPersons } from "../data/demoData";
import { missingPersonService } from "../features/responseOperations/services/missingPersonService";

export default function MissingPersons() {
  const [records, setRecords] = useState(missingPersons);
  const [form, setForm] = useState({ name: "", age: "", description: "", lastSeenLatitude: "15.85", lastSeenLongitude: "74.50", familyContact: "" });
  const [error, setError] = useState("");

  useEffect(() => { missingPersonService.getMissing().then(setRecords); }, []);

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      const created = await missingPersonService.reportMissing({ age: Number(form.age), description: form.description, lastSeenLatitude: Number(form.lastSeenLatitude), lastSeenLongitude: Number(form.lastSeenLongitude), name: form.name, photo: null, familyContact: form.familyContact, reporterId: "R-001" });
      setRecords((current) => [created, ...current]);
      setForm({ name: "", age: "", description: "", lastSeenLatitude: "15.85", lastSeenLongitude: "74.50", familyContact: "" });
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Missing-person report could not be saved."); }
  }

  async function markFound(person) {
    const updated = await missingPersonService.transition(person.id, "found");
    setRecords((current) => current.map((item) => item.id === updated.id ? updated : item));
  }
  return (
    <section className="p-8">
      <div className="mb-8">
        <p className="mb-2 text-sm text-red-400">SEARCH COORDINATION</p>
        <h1 className="text-3xl font-bold tracking-tight">Missing Persons</h1>
        <p className="mt-2 text-sm text-white/40">
          Active tracing records and recent updates from field teams.
        </p>
      </div>

      <form className="mb-6 grid gap-3 rounded-2xl border border-white/10 bg-white/[0.025] p-5 md:grid-cols-2" onSubmit={submit}>
        <input placeholder="Full name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
        <input type="number" min="0" placeholder="Age" value={form.age} onChange={(event) => setForm({ ...form, age: event.target.value })} required />
        <input className="md:col-span-2" placeholder="Description and identifying features" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required />
        <input placeholder="Family contact" value={form.familyContact} onChange={(event) => setForm({ ...form, familyContact: event.target.value })} />
        <input placeholder="Last-seen latitude" value={form.lastSeenLatitude} onChange={(event) => setForm({ ...form, lastSeenLatitude: event.target.value })} required />
        <input placeholder="Last-seen longitude" value={form.lastSeenLongitude} onChange={(event) => setForm({ ...form, lastSeenLongitude: event.target.value })} required />
        <button type="submit">Report Missing Person</button>
        {error && <p className="text-sm text-red-300">{error}</p>}
      </form>

      <div className="grid gap-4 xl:grid-cols-3">
        {records.map((person) => (
          <article
            key={person.id}
            className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 transition hover:border-white/20 hover:bg-white/[0.04]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-semibold">{person.name}</h3>
                <p className="mt-1 text-sm text-white/40">Age {person.age}</p>
              </div>
              <StatusBadge>{person.status}</StatusBadge>
            </div>

            <div className="mt-6 space-y-3 text-sm">
              <div>
                <p className="text-xs uppercase tracking-wider text-white/30">
                  Last seen
                </p>
                <p className="mt-1 text-white/70">{person.lastSeen ?? `${person.lastSeenLatitude}, ${person.lastSeenLongitude}`}</p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-wider text-white/30">
                  Reported
                </p>
                <p className="mt-1 text-white/70">{person.reported ?? new Date(person.timestamp).toLocaleString()}</p>
              </div>
            </div>
            {person.status === "missing" && <button className="mt-4 rounded-lg bg-emerald-600 px-3 py-2 text-sm" type="button" onClick={() => markFound(person)}>Mark Found</button>}
          </article>
        ))}
      </div>
    </section>
  );
}
