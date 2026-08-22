import { ShieldAlert } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

export default function Register() {
  const { isAuthenticated, register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    try {
      register({ name, email, password, role: "RESCUER" }).then(() => {
        navigate("/dashboard", { replace: true });
      }).catch((registerError) => setError(registerError.message));
    } catch (registerError) {
      setError(registerError.message);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080b12] px-6 py-10 text-white">
      <div className="w-full max-w-md">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/15 text-red-400">
            <ShieldAlert size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">RELAY</h1>
            <p className="text-xs uppercase tracking-[0.2em] text-white/40">
              Emergency Response
            </p>
          </div>
        </div>

        <section className="rounded-2xl border border-white/10 bg-white/[0.025] p-6 shadow-2xl shadow-black/30">
          <p className="mb-2 text-sm text-red-400">FIELD ACCESS</p>
          <h2 className="text-3xl font-bold tracking-tight">
            Register Rescuer
          </h2>
          <p className="mt-2 text-sm text-white/45">
            New accounts are created with Rescuer access only.
          </p>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <label className="block">
              <span className="text-xs uppercase tracking-wider text-white/35">
                Name
              </span>
              <input
                className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none transition placeholder:text-white/25 focus:border-red-400/60"
                onChange={(event) => setName(event.target.value)}
                placeholder="Responder name"
                required
                value={name}
              />
            </label>

            <label className="block">
              <span className="text-xs uppercase tracking-wider text-white/35">
                Email
              </span>
              <input
                className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none transition placeholder:text-white/25 focus:border-red-400/60"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="responder@relay.local"
                required
                type="email"
                value={email}
              />
            </label>

            <label className="block">
              <span className="text-xs uppercase tracking-wider text-white/35">
                Password
              </span>
              <input
                className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none transition placeholder:text-white/25 focus:border-red-400/60"
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Minimum 8 characters"
                required
                type="password"
                value={password}
              />
            </label>

            {error && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                {error}
              </div>
            )}

            <button
              className="w-full rounded-xl bg-red-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-400"
              type="submit"
            >
              Create Rescuer Account
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-white/45">
            Already assigned?{" "}
            <Link className="text-red-300 hover:text-red-200" to="/login">
              Return to login
            </Link>
          </p>
        </section>
      </div>
    </main>
  );
}
