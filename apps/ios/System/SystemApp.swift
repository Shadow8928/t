import SwiftUI
import SwiftData

@main
struct SystemApp: App {
    @StateObject private var auth: AuthService
    @StateObject private var timerService: TimerService
    @StateObject private var syncService: SyncService
    @State private var showSplash = true

    init() {
        let auth = AuthService()
        _auth = StateObject(wrappedValue: auth)
        _timerService = StateObject(wrappedValue: TimerService())
        _syncService = StateObject(wrappedValue: SyncService(auth: auth))
    }

    var sharedModelContainer: ModelContainer = {
        let schema = Schema([
            TaskItem.self,
            RoutineItem.self,
            RoutineStepItem.self,
            TimerSessionItem.self,
            PendingSyncOp.self,
        ])
        let config = ModelConfiguration(isStoredInMemoryOnly: false)
        do {
            return try ModelContainer(for: schema, configurations: [config])
        } catch {
            fatalError("Could not create ModelContainer: \(error)")
        }
    }()

    var body: some Scene {
        WindowGroup {
            ZStack {
                RootView()
                    .environmentObject(auth)
                    .environmentObject(timerService)
                    .environmentObject(syncService)
                if showSplash {
                    SplashView()
                        .transition(.opacity)
                        .zIndex(1)
                }
            }
            .preferredColorScheme(.dark)
            .task {
                try? await Task.sleep(nanoseconds: 900_000_000)
                withAnimation(.easeOut(duration: 0.35)) {
                    showSplash = false
                }
            }
        }
        .modelContainer(sharedModelContainer)
    }
}
