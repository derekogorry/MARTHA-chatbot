import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import MarthaAvatar from "../components/avatar/MarthaAvatar";
import { useAuth } from "../context/AuthContext";
import { ApiError } from "../services/authApi";

type Mode = "signin" | "register";

const inputClass =
  "w-full rounded-xl border border-slate-500 bg-navy-950 px-4 py-2.5 text-sm text-white placeholder:text-slate-400 focus:border-orange-300 focus:outline-none focus:ring-1 focus:ring-orange-300";

export default function LoginPage() {
  const navigate = useNavigate();
  const { session, login, register } = useAuth();

  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Already signed in with an account: skip this page.
  // (An anonymous guest has no email, so they may still sign in.)
  if (session?.email) return <Navigate to="/chat" replace />;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "register") {
      if (password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
      }
      if (password !== confirm) {
        setError("Passwords do not match.");
        return;
      }
    }

    setSubmitting(true);
    try {
      if (mode === "signin") await login(email.trim(), password);
      else await register(email.trim(), password);
      navigate("/chat");
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not reach the server. Is the backend running?",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = () => {
    setMode(mode === "signin" ? "register" : "signin");
    setError(null);
    setConfirm("");
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-navy-950 px-4 py-10 text-white">
      <MarthaAvatar
        state="greeting"
        size={120}
        className="drop-shadow-[0_0_14px_rgba(255,255,255,0.35)]"
      />
      <h1 className="mt-3 text-2xl font-bold [text-shadow:0_2px_8px_rgba(0,0,0,0.45)]">
        {mode === "signin" ? "Sign in" : "Create an account"}
      </h1>

      <form
        onSubmit={onSubmit}
        className="mt-6 w-full max-w-sm space-y-3 rounded-3xl border-2 border-orange-300/70 bg-navy-900/80 p-6 shadow-xl"
      >
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-medium text-slate-100">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="password" className="mb-1 block text-sm font-medium text-slate-100">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            autoComplete={mode === "signin" ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
        </div>
        {mode === "register" && (
          <div>
            <label htmlFor="confirm" className="mb-1 block text-sm font-medium text-slate-100">
              Confirm password
            </label>
            <input
              id="confirm"
              type="password"
              required
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className={inputClass}
            />
            <p className="mt-2 text-xs text-slate-300">
              Use your work email (@itsmarta.com) for employee access. This check is
              simulated in the prototype.
            </p>
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-400/50 bg-red-500/15 px-3 py-2 text-sm text-red-200"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-full bg-marta-blue px-5 py-2.5 font-medium text-white transition hover:brightness-110 disabled:opacity-50"
        >
          {submitting ? "Please wait..." : mode === "signin" ? "Sign in" : "Create account"}
        </button>
      </form>

      <button
        onClick={switchMode}
        className="mt-4 text-sm text-orange-300 underline-offset-4 hover:text-orange-200 hover:underline"
      >
        {mode === "signin" ? "New here? Create an account" : "Already have an account? Sign in"}
      </button>
      <Link to="/" className="mt-2 text-sm text-slate-300 hover:text-white">
        Back
      </Link>
    </main>
  );
}
