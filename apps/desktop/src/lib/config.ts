/** Shared public Supabase config (anon key only — never service role). */

export function getSupabasePublicConfig(): {
  url: string | null;
  anonKey: string | null;
  configured: boolean;
} {
  const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() || null;
  const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() || null;
  const configured = Boolean(
    url &&
      anonKey &&
      !anonKey.includes("your-anon") &&
      !anonKey.includes("PLACEHOLDER") &&
      !url.includes("YOUR_PROJECT"),
  );
  return { url, anonKey, configured };
}

export const appConfig = {
  name: (import.meta.env.VITE_APP_NAME as string | undefined) || "System",
  timezone: (import.meta.env.VITE_DEFAULT_TIMEZONE as string | undefined) || "America/Chicago",
};
