import { useEffect, useState } from "react";
import StatusBadge from "../components/StatusBadge";
import { shelters } from "../data/demoData";
import { createShelter, getShelters } from "../services/api";
import { getOccupancyPercent } from "../utils/risk";

export default function Shelters() {
  const [records, setRecords] = useState(shelters);
  const [form, setForm] = useState({ name: "", latitude: "15.85", longitude: "74.50", capacity: "100", occupied: "0", foodAvailable: "0" });

  useEffect(() => { getShelters(shelters).then((items) => setRecords(items.map((item) => ({ ...item, area: item.area ?? `${item.latitude}, ${item.longitude}`, status: item.status ?? "Available" })))); }, []);

  async function submit(event) {
    event.preventDefault();
    const created = await createShelter({ ...form, latitude: Number(form.latitude), longitude: Number(form.longitude), capacity: Number(form.capacity), occupied: Number(form.occupied), foodAvailable: Number(form.foodAvailable) });
    setRecords((current) => [...current, { ...created, area: `${created.latitude}, ${created.longitude}` }]);
    setForm({ name: "", latitude: "15.85", longitude: "74.50", capacity: "100", occupied: "0", foodAvailable: "0" });
  }
  return (
    <section className="p-8">
      <div className="mb-8">
        <p className="mb-2 text-sm text-red-400">RELIEF NETWORK</p>
        <h1 className="text-3xl font-bold tracking-tight">Shelters</h1>
        <p className="mt-2 text-sm text-white/40">
          Live capacity and intake status for district relief centers.
        </p>
      </div>

      <form className="mb-6 grid gap-3 rounded-2xl border border-white/10 bg-white/[0.025] p-5 md:grid-cols-3" onSubmit={submit}>
        <input className="md:col-span-3" placeholder="Shelter or camp name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
        <input placeholder="Latitude" value={form.latitude} onChange={(event) => setForm({ ...form, latitude: event.target.value })} required />
        <input placeholder="Longitude" value={form.longitude} onChange={(event) => setForm({ ...form, longitude: event.target.value })} required />
        <input type="number" min="1" placeholder="Capacity" value={form.capacity} onChange={(event) => setForm({ ...form, capacity: event.target.value })} required />
        <input type="number" min="0" placeholder="Occupancy" value={form.occupied} onChange={(event) => setForm({ ...form, occupied: event.target.value })} />
        <input type="number" min="0" placeholder="Food stock" value={form.foodAvailable} onChange={(event) => setForm({ ...form, foodAvailable: event.target.value })} />
        <button type="submit">Add Shelter</button>
      </form>

      <div className="grid gap-4 xl:grid-cols-3">
        {records.map((shelter) => {
          const occupancy = getOccupancyPercent(
            shelter.occupied,
            shelter.capacity,
          );

          return (
            <article
              key={shelter.id}
              className="rounded-2xl border border-white/10 bg-white/[0.025] p-5 transition hover:border-white/20 hover:bg-white/[0.04]"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-semibold">{shelter.name}</h3>
                  <p className="mt-1 text-sm text-white/40">{shelter.area}</p>
                </div>
                <StatusBadge>{shelter.status}</StatusBadge>
              </div>

              <div className="mt-6">
                <div className="flex items-end justify-between">
                  <p className="text-sm text-white/40">Occupancy</p>
                  <p className="text-sm font-medium">
                    {shelter.occupied}/{shelter.capacity}
                  </p>
                </div>

                <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className={`h-full rounded-full ${
                      occupancy >= 100 ? "bg-red-500" : "bg-emerald-400"
                    }`}
                    style={{ width: `${occupancy}%` }}
                  />
                </div>

                <p className="mt-2 text-xs text-white/35">
                  {occupancy}% capacity used
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
