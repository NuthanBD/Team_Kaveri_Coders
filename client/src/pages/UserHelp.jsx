import { useState } from "react";
import { useAuth } from "../auth/useAuth";
import { createHelpRequest } from "../services/userHelp";

export default function UserHelp() {
  const { user, logout } = useAuth();
  const [location, setLocation] = useState(null);
  const [locationMessage, setLocationMessage] = useState("Location access is required to dispatch nearby help.");
  const [form, setForm] = useState({ type: "medical", severity: 90, victimCount: 1, cannotTravel: true });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function requestLocation() {
    if (!navigator.geolocation) { setLocationMessage("Location is not supported on this device."); return; }
    setLocationMessage("Requesting your location permission...");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setLocation({ latitude: coords.latitude, longitude: coords.longitude }); setLocationMessage("Location ready for dispatch."); },
      () => setLocationMessage("Location permission was not granted. Enable it to send a precise request.")
    );
  }

  async function submit(event) {
    event.preventDefault(); setError(""); setMessage("");
    if (!location) { setError("Please allow location access before sending a help request."); return; }
    try {
      const request = await createHelpRequest({ ...location, type: form.type, severity: Number(form.severity), victimCount: Number(form.victimCount), cannotTravel: form.cannotTravel, requesterId: user.id });
      setMessage(`Help request ${request.id} was sent to rescue operations.`);
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Help request could not be sent."); }
  }

  return <main className="min-h-screen bg-[#080b12] px-6 py-10 text-white"><div className="mx-auto max-w-3xl"><header className="mb-8 flex items-start justify-between gap-4"><div><p className="text-sm text-red-400">RELAY CITIZEN ACCESS</p><h1 className="mt-2 text-3xl font-bold">Request Emergency Help</h1><p className="mt-2 text-sm text-white/45">Your request will appear in the responder operations queue.</p></div><button className="rounded-lg border border-white/10 px-3 py-2 text-sm" onClick={logout} type="button">Sign out</button></header><section className="rounded-2xl border border-white/10 bg-white/[0.025] p-6"><h2 className="text-xl font-semibold">Send a request</h2><p className="mt-2 text-sm text-white/45">Signed in as {user.name}.</p><button className="mt-5 rounded-lg border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200" onClick={requestLocation} type="button">{location ? `Location ready: ${location.latitude.toFixed(5)}, ${location.longitude.toFixed(5)}` : "Allow location access"}</button><p className="mt-2 text-xs text-white/40">{locationMessage}</p><form className="mt-6 grid gap-4 md:grid-cols-2" onSubmit={submit}><label className="grid gap-2 text-sm text-white/60">Emergency type<select className="rounded-lg border border-white/10 bg-[#111722] p-3 text-white" value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })}><option value="medical">Medical emergency</option><option value="trapped">Trapped or unsafe</option><option value="evacuation">Evacuation</option><option value="other">Other help</option></select></label><label className="grid gap-2 text-sm text-white/60">Severity<input className="rounded-lg border border-white/10 bg-[#111722] p-3 text-white" type="number" min="0" max="100" value={form.severity} onChange={(event) => setForm({ ...form, severity: event.target.value })} /></label><label className="grid gap-2 text-sm text-white/60">People needing help<input className="rounded-lg border border-white/10 bg-[#111722] p-3 text-white" type="number" min="1" value={form.victimCount} onChange={(event) => setForm({ ...form, victimCount: event.target.value })} /></label><label className="flex items-center gap-3 self-end text-sm text-white/70"><input type="checkbox" checked={form.cannotTravel} onChange={(event) => setForm({ ...form, cannotTravel: event.target.checked })} /> Cannot travel to safety</label><button className="rounded-lg bg-red-500 px-4 py-3 font-semibold md:col-span-2" type="submit">Send Help Request</button></form>{error && <p className="mt-4 text-sm text-red-300">{error}</p>}{message && <p className="mt-4 rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-200">{message}</p>}</section></div></main>;
}