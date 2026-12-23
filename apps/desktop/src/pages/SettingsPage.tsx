import { useEffect, useState } from "react";
import { BrandMark } from "../components/BrandMark";
import { PageHeader } from "../components/PageHeader";
import { useAuth, supabaseConfigured } from "../lib/auth";
import { db } from "../lib/db";
import { disableNotifications, enableNotifications, notificationsEnabled } from "../lib/notifications";
import { fullSync } from "../lib/sync";
import { getSupabasePublicConfig } from "../lib/config";

export function SettingsPage() {
  const { user, localMode, signOut, deleteAccount, resetPassword } = useAuth();
  const [notifOn, setNotifOn] = useState(false);
  const [quietStart, setQuietStart] = useState("22:00");
  const [quietEnd, setQuietEnd] = useState("07:00");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(0);

  useEffect(() => {
    void (async () => {
      setNotifOn(await notificationsEnabled());
      setQuietStart((await db.meta.get("quietHoursStart"))?.value ?? "22:00");
      setQuietEnd((await db.meta.get("quietHoursEnd"))?.value ?? "07:00");
      setPending(await db.pendingOps.count());
    })();
  }, []);

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Settings" description="Account, sync, and notifications." />

      <section className="space-y-3 text-sm">
        <h2 className="section-label">Account</h2>
        <p className="text-text-secondary">
          {localMode ? "Local demo mode" : user?.email ?? "Signed out"}
          {!supabaseConfigured && " · Supabase env missing"}
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          {!localMode && user?.email && (
            <button
              type="button"
              className="btn btn-ghost"
              onClick={async () => {
                const err = await resetPassword(user.email!);
                setMessage(err ?? "Password reset email sent.");
              }}
            >
              Reset password
            </button>
          )}
          <button type="button" className="btn btn-ghost" onClick={() => void signOut()}>
            Sign out
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={async () => {
              if (!confirm("Delete account and local data?")) return;
              const err = await deleteAccount();
              setMessage(err ?? "Account deleted.");
            }}
          >
            Delete account
          </button>
        </div>
      </section>

      <section className="mt-10 space-y-3 text-sm">
        <h2 className="section-label">Notifications</h2>
        <label className="flex items-start gap-2.5 text-text-secondary">
          <input
            type="checkbox"
            className="mt-1"
            checked={notifOn}
            onChange={async (e) => {
              if (e.target.checked) {
                const perm = await enableNotifications();
                setNotifOn(perm === "granted");
                setMessage(perm === "granted" ? "Notifications enabled." : `Permission: ${perm}`);
              } else {
                await disableNotifications();
                setNotifOn(false);
              }
            }}
          />
          <span>Enable notifications (permission requested only when enabling)</span>
        </label>
        <div className="flex gap-3">
          <label className="flex-1 text-xs text-text-secondary">
            Quiet start
            <input
              type="time"
              className="field mt-1.5"
              value={quietStart}
              onChange={async (e) => {
                setQuietStart(e.target.value);
                await db.meta.put({ key: "quietHoursStart", value: e.target.value });
              }}
            />
          </label>
          <label className="flex-1 text-xs text-text-secondary">
            Quiet end
            <input
              type="time"
              className="field mt-1.5"
              value={quietEnd}
              onChange={async (e) => {
                setQuietEnd(e.target.value);
                await db.meta.put({ key: "quietHoursEnd", value: e.target.value });
              }}
            />
          </label>
        </div>
      </section>

      <section className="mt-10 space-y-2 text-sm">
        <h2 className="section-label">Backend</h2>
        <p className="leading-relaxed text-text-secondary">
          Supabase:{" "}
          {supabaseConfigured
            ? getSupabasePublicConfig().url
            : "not configured — paste VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY into .env (same project as iOS)"}
        </p>
      </section>

      <section className="mt-10 space-y-3 text-sm">
        <h2 className="section-label">Sync</h2>
        <p className="text-text-secondary">{pending} pending operations in the offline queue.</p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={async () => {
            const res = await fullSync();
            setPending(await db.pendingOps.count());
            setMessage(
              `Flushed ${res.flushed}; conflicts ${res.conflicts}; pulled ${res.pulled}.`,
            );
          }}
        >
          Sync now
        </button>
      </section>

      <section className="mt-10 space-y-3 text-sm">
        <h2 className="section-label">Privacy</h2>
        <p className="leading-relaxed text-text-secondary">
          System ships with <span className="text-text-primary">no analytics, no telemetry, and no
          third-party trackers</span>. Local modules (Notes, Files, Terminal, Calculator) stay on this
          device. Optional Supabase sync uses only the project URL + anon key you paste.
        </p>
      </section>

      <section className="mt-10 space-y-3 text-sm">
        <h2 className="section-label">Branding</h2>
        <BrandMark size={48} withWordmark />
        <p className="leading-relaxed text-text-secondary">
          Official logo:{" "}
          <code className="text-accent">assets/branding/original-logo/system-logo.png</code>{" "}
          (preserved unchanged; packaging sizes are resized derivatives only).
        </p>
        <p className="text-text-tertiary">Timezone default: America/Chicago</p>
      </section>

      {message && <p className="mt-8 text-accent">{message}</p>}
    </div>
  );
}
