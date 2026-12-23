export const colors = {
  background: "#0e1210",
  surface: "#161c19",
  surfaceElevated: "#1e2622",
  textPrimary: "#eef2ef",
  textSecondary: "#8f9c94",
  textTertiary: "#6b7871",
  accent: "#8dbb9a",
  accentStrong: "#6ca77d",
  accentMuted: "rgba(141, 187, 154, 0.14)",
  border: "#2a332e",
  borderSubtle: "#222a26",
  danger: "#d97979",
  warning: "#d9b875",
  logoChip: "#f0f3f0",
} as const;

export const brand = {
  name: "System",
  tagline: "Your day. Under control.",
  /** Official source: assets/branding/original-logo/system-logo.png */
  logoStatus: "available" as const,
  logoPath: "assets/branding/original-logo/system-logo.png",
};

export type ColorToken = keyof typeof colors;
