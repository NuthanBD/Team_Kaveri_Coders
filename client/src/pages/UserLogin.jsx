import { ShieldAlert } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

export default function UserLogin() {
  const { isAuthenticated, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  if (isAuthenticated) return <Navigate to="/help" replace />;

  async function submit(event) {
    event.preventDefault();
    setError("");
    try {
      const user = await login(email, password);
      if (user.role !== "USER") throw new Error("Use the responder login for this account.");
      navigate("/help", { replace: true });
    } catch (caught) { setError(caught.message); }
  }

  return <AuthCard eyebrow="CITIZEN ACCESS" title="Request Help" subtitle="Sign in to report an emergency or track your request." onSubmit={submit} error={error} fields={{ email, password, setEmail, setPassword }} footer={<><span>New here?</span> <Link className="text-red-300" to="/user-register">Create a citizen account</Link><span className="mx-2 text-white/20">|</span><Link className="text-red-300" to="/login">Responder login</Link></>} />;
}

export function AuthCard({ eyebrow, title, subtitle, onSubmit, error, fields, footer }) {
  return <main className="flex min-h-screen items-center justify-center bg-[#080b12] px-6 py-10 text-white"><div className="w-full max-w-md"><div className="mb-8 flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/15 text-red-400"><ShieldAlert size={24} /></div><div><h1 className="text-2xl font-bold">RELAY</h1><p className="text-xs uppercase tracking-[0.2em] text-white/40">Emergency Response</p></div></div><section className="rounded-2xl border border-white/10 bg-white/[0.025] p-6"><p className="mb-2 text-sm text-red-400">{eyebrow}</p><h2 className="text-3xl font-bold">{title}</h2><p className="mt-2 text-sm text-white/45">{subtitle}</p><form className="mt-6 space-y-4" onSubmit={onSubmit}>{fields.name !== undefined && <label className="block text-xs uppercase tracking-wider text-white/45">Name<input className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white" required value={fields.name} onChange={(event) => fields.setName(event.target.value)} /></label>}<label className="block text-xs uppercase tracking-wider text-white/45">Email<input className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white" type="email" required value={fields.email} onChange={(event) => fields.setEmail(event.target.value)} /></label><label className="block text-xs uppercase tracking-wider text-white/45">Password<input className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-white" type="password" required value={fields.password} onChange={(event) => fields.setPassword(event.target.value)} /></label>{error && <p className="text-sm text-red-300">{error}</p>}<button className="w-full rounded-xl bg-red-500 px-4 py-3 text-sm font-semibold" type="submit">Continue</button></form><p className="mt-5 text-center text-sm text-white/45">{footer}</p></section></div></main>;
}