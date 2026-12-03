import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./lib/auth";
import { subscribeOnlineFlush } from "./lib/sync";
import { AppShell } from "./components/AppShell";
import { AuthPage } from "./pages/AuthPage";
import { AppsHomePage } from "./pages/AppsHomePage";
import { DashboardPage } from "./pages/DashboardPage";
import { TasksPage } from "./pages/TasksPage";
import { SchedulePage } from "./pages/SchedulePage";
import { RoutinesPage } from "./pages/RoutinesPage";
import { HistoryPage } from "./pages/HistoryPage";
import { SettingsPage } from "./pages/SettingsPage";
import { NotesAppPage } from "./pages/apps/NotesAppPage";
import { FilesAppPage } from "./pages/apps/FilesAppPage";
import { BrowserAppPage } from "./pages/apps/BrowserAppPage";
import { TerminalAppPage } from "./pages/apps/TerminalAppPage";
import { CalculatorAppPage } from "./pages/apps/CalculatorAppPage";
import { CalendarAppPage } from "./pages/apps/CalendarAppPage";
import { useKeyboardShortcuts } from "./lib/shortcuts";

function Protected({ children }: { children: React.ReactNode }) {
  const { ready, session, localMode } = useAuth();
  if (!ready) {
    return (
      <div className="grid h-full place-items-center gap-4 animate-soft-in">
        <img
          src="/branding/system-logo.png"
          alt="System"
          width={72}
          height={72}
          className="rounded-md bg-logo-chip p-2 object-contain"
        />
        <div className="text-sm tracking-wide text-text-secondary">Loading System…</div>
      </div>
    );
  }
  if (!session && !localMode) return <Navigate to="/auth" replace />;
  return children;
}

export function App() {
  useKeyboardShortcuts();
  useEffect(() => subscribeOnlineFlush(), []);

  return (
    <Routes>
      <Route path="/auth" element={<AuthPage />} />
      <Route
        path="/"
        element={
          <Protected>
            <AppShell />
          </Protected>
        }
      >
        <Route index element={<AppsHomePage />} />
        <Route path="today" element={<DashboardPage />} />
        <Route path="tasks" element={<TasksPage />} />
        <Route path="schedule" element={<SchedulePage />} />
        <Route path="routines" element={<RoutinesPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="apps/notes" element={<NotesAppPage />} />
        <Route path="apps/files" element={<FilesAppPage />} />
        <Route path="apps/browser" element={<BrowserAppPage />} />
        <Route path="apps/terminal" element={<TerminalAppPage />} />
        <Route path="apps/calculator" element={<CalculatorAppPage />} />
        <Route path="apps/calendar" element={<CalendarAppPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
