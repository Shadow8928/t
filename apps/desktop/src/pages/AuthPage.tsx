import { useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { BrandMark } from "../components/BrandMark";
import { supabaseConfigured, useAuth } from "../lib/auth";

const modes = [
  { id: "signin" as const, label: "Sign in" },
  { id: "signup" as const, label: "Register" },
  { id: "reset" as const, label: "Reset" },
];

export function AuthPage() {
  const { session, localMode, signIn, signUp, resetPassword, enterLocalDemo } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup" | "reset">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  if (session || localMode) return <Navigate to="/" replace />;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setInfo(null);
    if (mode === "signin") {
      setError(await signIn(email, password));
    } else if (mode === "signup") {
      setError(await signUp(email, password, name));
      if (!error) setInfo("Check your email if confirmations are enabled, or sign in.");
    } else {
      setError(await resetPassword(email));
      setInfo("If that account exists, a reset link was sent.");
    }
  }

  return (
    <div className="relative grid h-full place-items-center overflow-hidden px-5">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 animate-soft-in"
        style={{
          background:
            "radial-gradient(ellipse 55% 40% at 50% 18%, var(--accent-glow), transparent 70%)",
        }}
      />

      <div className="relative w-full max-w-[380px] animate-fade-up">
        <div className="flex flex-col items-start gap-4">
          <BrandMark size={80} withWordmark hero />
          <h1 className="sr-only">System</h1>
          <p className="text-[1.05rem] leading-relaxed text-text-secondary">
            Your day. Under control.
          </p>
        </div>

        <div
          className="mt-9 flex gap-5 border-b border-border-subtle"
          role="tablist"
          aria-label="Auth mode"
        >
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={mode === m.id}
              className={[
                "relative -mb-px pb-2.5 text-sm transition-colors",
                mode === m.id ? "text-text-primary" : "text-text-tertiary hover:text-text-secondary",
              ].join(" ")}
              onClick={() => {
                setMode(m.id);
                setError(null);
                setInfo(null);
              }}
            >
              {m.label}
              {mode === m.id && (
                <span
                  aria-hidden
                  className="absolute inset-x-0 bottom-0 h-px bg-accent"
                />
              )}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="mt-6 space-y-3.5">
          {mode === "signup" && (
            <label className="block text-xs text-text-secondary">
              Display name
              <input
                className="field mt-1.5"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
              />
            </label>
          )}
          <label className="block text-xs text-text-secondary">
            Email
            <input
              type="email"
              required
              className="field mt-1.5"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </label>
          {mode !== "reset" && (
            <label className="block text-xs text-text-secondary">
              Password
              <input
                type="password"
                required
                minLength={8}
                className="field mt-1.5"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
              />
            </label>
          )}
          {error && <p className="text-sm text-danger">{error}</p>}
          {info && <p className="text-sm text-accent">{info}</p>}
          <button type="submit" className="btn btn-primary mt-1 w-full py-3">
            {mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}
          </button>
        </form>

        {!supabaseConfigured && (
          <p className="mt-8 text-sm leading-relaxed text-warning">
            Supabase env not set. You can continue in local offline demo mode.
          </p>
        )}
        <button
          type="button"
          className="mt-3 text-sm text-accent transition-colors hover:text-accent-strong"
          onClick={enterLocalDemo}
        >
          Continue offline (local demo)
        </button>
      </div>
    </div>
  );
}
