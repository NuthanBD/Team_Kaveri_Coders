import { useState } from "react";
import { createDonation } from "../services/api";

export default function Donations() {
  const [form, setForm] = useState({ donorName: "", donorEmail: "", amount: "", campaign: "Emergency relief fund" });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      const donation = await createDonation({ ...form, amount: Number(form.amount) });
      setResult(donation);
      setForm({ donorName: "", donorEmail: "", amount: "", campaign: "Emergency relief fund" });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Donation could not be recorded.");
    }
  }

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <section className="p-8">
      <div className="mb-8">
        <p className="mb-2 text-sm text-red-400">RELIEF FUND</p>
        <h1 className="text-3xl font-bold tracking-tight">Donations</h1>
        <p className="mt-2 text-sm text-white/40">Support emergency response and recovery operations.</p>
      </div>
      <form className="max-w-xl space-y-4 rounded-2xl border border-white/10 bg-white/[0.025] p-6" onSubmit={submit}>
        <label className="block text-sm text-white/60">Name<input className="mt-2 w-full rounded-lg border border-white/10 bg-black/20 p-3 text-white" required value={form.donorName} onChange={(event) => update("donorName", event.target.value)} /></label>
        <label className="block text-sm text-white/60">Email<input type="email" className="mt-2 w-full rounded-lg border border-white/10 bg-black/20 p-3 text-white" value={form.donorEmail} onChange={(event) => update("donorEmail", event.target.value)} /></label>
        <label className="block text-sm text-white/60">Campaign<input className="mt-2 w-full rounded-lg border border-white/10 bg-black/20 p-3 text-white" required value={form.campaign} onChange={(event) => update("campaign", event.target.value)} /></label>
        <label className="block text-sm text-white/60">Amount<input type="number" min="1" step="0.01" className="mt-2 w-full rounded-lg border border-white/10 bg-black/20 p-3 text-white" required value={form.amount} onChange={(event) => update("amount", event.target.value)} /></label>
        <button className="rounded-lg bg-red-500 px-4 py-3 font-medium text-white" type="submit">Record Donation</button>
        {error && <p className="text-sm text-red-300">{error}</p>}
        {result && <p className="rounded-lg border border-emerald-400/20 bg-emerald-400/10 p-3 text-sm text-emerald-200">Donation {result.id} recorded as {result.status}.</p>}
      </form>
    </section>
  );
}