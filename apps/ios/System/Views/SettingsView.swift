import SwiftUI

struct SettingsView: View {
    @EnvironmentObject private var auth: AuthService
    @EnvironmentObject private var syncService: SyncService
    @Environment(\.modelContext) private var modelContext
    @State private var notificationsOn = false
    @State private var status = ""

    var body: some View {
        NavigationStack {
            Form {
                Section("Account") {
                    Text(auth.localDemo ? "Local demo" : (auth.email ?? "Signed in"))
                    Button("Sign out", role: .destructive) { auth.signOut() }
                }
                Section("Cloud sync") {
                    Text(syncService.isConfigured ? "Supabase configured" : "Offline / not configured — add Secrets.xcconfig")
                        .font(.footnote)
                    Button("Sync now") {
                        Task { await syncService.fullSync(context: modelContext) }
                    }
                    if let when = syncService.lastSyncedAt {
                        Text("Last sync \(when.formatted())").font(.caption2)
                    }
                    if let err = syncService.lastError {
                        Text(err).foregroundStyle(SystemTheme.danger).font(.footnote)
                    }
                }
                Section("Notifications") {
                    Toggle("Enable notifications", isOn: $notificationsOn)
                        .onChange(of: notificationsOn) { _, on in
                            if on {
                                Task {
                                    let ok = await NotificationService.requestAfterEnable()
                                    status = ok ? "Permission granted" : "Permission denied"
                                    if !ok { notificationsOn = false }
                                }
                            }
                        }
                    Text("Permission is requested only after you enable this toggle.")
                        .font(.footnote)
                        .foregroundStyle(SystemTheme.textSecondary)
                }
                Section("Branding") {
                    BrandMarkView(size: 40, showWordmark: true)
                    Text("Official logo: assets/branding/original-logo/system-logo.png (unchanged, no UI chip). App icons are resized packaging derivatives only.")
                        .font(.footnote)
                }
                if !status.isEmpty {
                    Section { Text(status).foregroundStyle(SystemTheme.accent) }
                }
            }
            .scrollContentBackground(.hidden)
            .background(SystemTheme.background)
            .navigationTitle("Settings")
        }
    }
}
