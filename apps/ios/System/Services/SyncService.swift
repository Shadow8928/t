import Foundation
import SwiftData

/// Pushes pending ops and pulls remote rows from the shared Supabase project
/// (same URL + anon key as the Linux PWA).
@MainActor
final class SyncService: ObservableObject {
    @Published var lastError: String?
    @Published var lastSyncedAt: Date?

    private let auth: AuthService

    init(auth: AuthService) {
        self.auth = auth
    }

    private var baseURL: String? {
        guard let url = auth.supabaseURL, !url.contains("YOUR_PROJECT"), !url.isEmpty else { return nil }
        return url.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
    }

    private var anonKey: String? {
        guard let key = auth.supabaseAnonKey, !key.contains("your-anon"), !key.isEmpty else { return nil }
        return key
    }

    var isConfigured: Bool { baseURL != nil && anonKey != nil && auth.accessToken() != nil }

    func registerDevice(context: ModelContext) async {
        guard let base = baseURL, let key = anonKey, let token = auth.accessToken(), let userId = auth.userId() else { return }
        let deviceId = UserDefaults.standard.string(forKey: "deviceId") ?? UUID().uuidString
        UserDefaults.standard.set(deviceId, forKey: "deviceId")
        guard let url = URL(string: "\(base)/rest/v1/devices") else { return }
        var req = URLRequest(url: url)
        req.httpMethod = "POST"
        req.setValue("application/json", forHTTPHeaderField: "Content-Type")
        req.setValue("application/json", forHTTPHeaderField: "Accept")
        req.setValue(key, forHTTPHeaderField: "apikey")
        req.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        req.setValue("resolution=merge-duplicates,return=minimal", forHTTPHeaderField: "Prefer")
        let body: [String: Any] = [
            "id": deviceId,
            "user_id": userId,
            "device_name": "iOS",
            "platform": "ios",
            "last_seen_at": ISO8601DateFormatter().string(from: Date()),
        ]
        req.httpBody = try? JSONSerialization.data(withJSONObject: body)
        _ = try? await URLSession.shared.data(for: req)
    }

    func flushPending(context: ModelContext) async {
        guard let base = baseURL, let key = anonKey, let token = auth.accessToken(), let userId = auth.userId() else { return }
        let descriptor = FetchDescriptor<PendingSyncOp>(sortBy: [SortDescriptor(\.createdAt)])
        guard let ops = try? context.fetch(descriptor) else { return }

        for op in ops {
            if op.entityType == "task" {
                guard let url = URL(string: "\(base)/rest/v1/tasks") else { continue }
                var req = URLRequest(url: url)
                req.httpMethod = op.op == "delete" ? "PATCH" : "POST"
                if op.op == "delete" {
                    req.url = URL(string: "\(base)/rest/v1/tasks?id=eq.\(op.entityId)")
                }
                req.setValue("application/json", forHTTPHeaderField: "Content-Type")
                req.setValue(key, forHTTPHeaderField: "apikey")
                req.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
                req.setValue("resolution=merge-duplicates,return=minimal", forHTTPHeaderField: "Prefer")
                if op.op == "delete" {
                    req.httpBody = try? JSONSerialization.data(withJSONObject: [
                        "deleted_at": ISO8601DateFormatter().string(from: Date()),
                    ])
                } else if let data = op.payloadJSON.data(using: .utf8),
                          var payload = (try? JSONSerialization.jsonObject(with: data)) as? [String: Any] {
                    payload["user_id"] = userId
                    req.httpBody = try? JSONSerialization.data(withJSONObject: payload)
                }
                do {
                    let (_, response) = try await URLSession.shared.data(for: req)
                    if let http = response as? HTTPURLResponse, (200..<300).contains(http.statusCode) {
                        context.delete(op)
                    } else {
                        op.attempts += 1
                    }
                } catch {
                    op.attempts += 1
                    lastError = error.localizedDescription
                }
            }
        }
        try? context.save()
        lastSyncedAt = Date()
    }

    func pullTasks(context: ModelContext) async {
        guard let base = baseURL, let key = anonKey, let token = auth.accessToken() else { return }
        guard let url = URL(string: "\(base)/rest/v1/tasks?deleted_at=is.null&select=*") else { return }
        var req = URLRequest(url: url)
        req.setValue(key, forHTTPHeaderField: "apikey")
        req.setValue("Bearer \(token)", forHTTPHeaderField: "Authorization")
        do {
            let (data, _) = try await URLSession.shared.data(for: req)
            guard let rows = try JSONSerialization.jsonObject(with: data) as? [[String: Any]] else { return }
            for row in rows {
                guard let id = row["id"] as? String, let title = row["title"] as? String else { continue }
                let existing = try? context.fetch(
                    FetchDescriptor<TaskItem>(predicate: #Predicate { $0.id == id })
                ).first
                let item = existing ?? TaskItem(id: id, title: title)
                item.title = title
                item.notes = row["notes"] as? String
                item.priority = (row["priority"] as? String) ?? "normal"
                item.status = (row["status"] as? String) ?? "pending"
                item.fixedTime = (row["fixed_time"] as? Bool) ?? false
                item.version = (row["version"] as? Int) ?? 1
                item.updatedAt = Date()
                if existing == nil { context.insert(item) }
            }
            try? context.save()
            lastSyncedAt = Date()
        } catch {
            lastError = error.localizedDescription
        }
    }

    func fullSync(context: ModelContext) async {
        await registerDevice(context: context)
        await flushPending(context: context)
        await pullTasks(context: context)
    }
}
