export type SystemAppId =
  | "files"
  | "browser"
  | "terminal"
  | "settings"
  | "calendar"
  | "notes"
  | "calculator"
  | "today"
  | "tasks"
  | "routines"
  | "timer";

export type SystemApp = {
  id: SystemAppId;
  name: string;
  description: string;
  /** In-app route — local only, no third-party hosts */
  to: string;
  accent: string;
};

/** Ubuntu-like startup grid. Every entry is an in-app module (privacy-first). */
export const SYSTEM_APPS: SystemApp[] = [
  {
    id: "today",
    name: "Today",
    description: "Focus board",
    to: "/today",
    accent: "#8dbb9a",
  },
  {
    id: "tasks",
    name: "Tasks",
    description: "Capture work",
    to: "/tasks",
    accent: "#6ca77d",
  },
  {
    id: "calendar",
    name: "Calendar",
    description: "Schedule view",
    to: "/apps/calendar",
    accent: "#7aa3b5",
  },
  {
    id: "routines",
    name: "Routines",
    description: "Morning & night",
    to: "/routines",
    accent: "#9bb57a",
  },
  {
    id: "timer",
    name: "Timer",
    description: "Focus blocks",
    to: "/today",
    accent: "#d9b875",
  },
  {
    id: "notes",
    name: "Notes",
    description: "Local scratchpad",
    to: "/apps/notes",
    accent: "#b5a07a",
  },
  {
    id: "files",
    name: "Files",
    description: "Local vault",
    to: "/apps/files",
    accent: "#8a9bb5",
  },
  {
    id: "browser",
    name: "Browser",
    description: "Local bookmarks",
    to: "/apps/browser",
    accent: "#7ab5a0",
  },
  {
    id: "terminal",
    name: "Terminal",
    description: "Command log",
    to: "/apps/terminal",
    accent: "#6b7871",
  },
  {
    id: "calculator",
    name: "Calculator",
    description: "Quick math",
    to: "/apps/calculator",
    accent: "#b58a7a",
  },
  {
    id: "settings",
    name: "Settings",
    description: "Account & sync",
    to: "/settings",
    accent: "#9ba79f",
  },
];
