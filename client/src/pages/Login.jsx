import { ShieldAlert } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

export default function Login() {
  const { isAuthenticated, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname ?? "/dashboard";

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  function handleSubmit(event) {
    event.preventDefault();
    setError("");

    try {
      login(email, password).then((session) => {
        navigate(session.role === "USER" ? "/help" : from, { replace: true });
      }).catch((loginError) => setError(loginError.message));
    } catch (loginError) {
      setError(loginError.message);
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
          <p className="mb-2 text-sm text-red-400">SECURE OPERATIONS</p>
          <h2 className="text-3xl font-bold tracking-tight">Login</h2>
          <p className="mt-2 text-sm text-white/45">
            Secure access for Admin and Rescuer teams.
          </p>

          <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
            <label className="block">
              <span className="text-xs uppercase tracking-wider text-white/35">
                Email
              </span>
              <input
                className="mt-2 w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm outline-none transition placeholder:text-white/25 focus:border-red-400/60"
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@relay.local"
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
                placeholder="Password"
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
              Enter Operations
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-white/45">
            New field responder?{" "}
            <Link className="text-red-300 hover:text-red-200" to="/register">
              Register as Rescuer
            </Link>
            <span className="mx-2 text-white/20">|</span>
            <Link className="text-red-300 hover:text-red-200" to="/user-login">Request help</Link>
          </p>
        </section>
      </div>
    </main>
  );
}
