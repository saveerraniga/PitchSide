import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Button, Card, TogglePill } from "../components/ui/Primitives";
import type { UserRole } from "../types";

interface AuthPageProps {
  /** "login" starts by asking for credentials; "signup" jumps straight to
   * the account-creation form since the person has already said they're new. */
  mode: "login" | "signup";
}

export default function AuthPage({ mode }: AuthPageProps) {
  const { logIn, signUp } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState<"login" | "create">(mode === "signup" ? "create" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [role, setRole] = useState<UserRole>("athlete");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await logIn(email, password);
      navigate("/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't sign in.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !email.trim() || !password) return;
    setError(null);
    setSubmitting(true);
    try {
      const user = await signUp(firstName, lastName, email, password, role);
      navigate(user.role === "coach" ? "/profile/edit" : "/coaches");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't create your account.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-3xl font-extrabold text-pitch-black">
        {step === "login" ? "Sign in" : "Create your account"}
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        {step === "login"
          ? "Sign in with your email and password."
          : "Tell us a bit about you to get started."}
      </p>

      <Card className="mt-6 p-5">
        {error && (
          <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">{error}</p>
        )}

        {step === "login" ? (
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400"
                placeholder="jordan@example.com"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400"
                placeholder="••••••••"
              />
            </div>
            <Button type="submit" className="w-full" size="lg" disabled={submitting}>
              {submitting ? "Signing in…" : "Sign in"}
            </Button>
            <button
              type="button"
              onClick={() => {
                setStep("create");
                setError(null);
              }}
              className="w-full text-center text-xs text-slate-400 hover:text-sky-600"
            >
              New here? Create an account instead
            </button>
          </form>
        ) : (
          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                  First name
                </label>
                <input
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400"
                  placeholder="Jordan"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Last name
                </label>
                <input
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400"
                  placeholder="Smith"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400"
                placeholder="jordan@example.com"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-400">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-sky-400"
                placeholder="At least 8 characters"
              />
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                I am a...
              </p>
              <div className="flex flex-wrap gap-2">
                <TogglePill label="Athlete" active={role === "athlete"} onClick={() => setRole("athlete")} />
                <TogglePill label="Parent" active={role === "parent"} onClick={() => setRole("parent")} />
                <TogglePill label="Coach" active={role === "coach"} onClick={() => setRole("coach")} />
              </div>
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={submitting}>
              {submitting
                ? "Creating account…"
                : role === "coach"
                  ? "Continue to build my coach profile"
                  : "Create account"}
            </Button>

            {mode === "login" && (
              <button
                type="button"
                onClick={() => {
                  setStep("login");
                  setError(null);
                }}
                className="w-full text-center text-xs text-slate-400 hover:text-sky-600"
              >
                ← Back to sign in
              </button>
            )}
          </form>
        )}
      </Card>
    </div>
  );
}
