import SwiftUI

enum SystemTheme {
    // Charcoal + green — aligned with packages/design-tokens
    static let background = Color(red: 14 / 255, green: 18 / 255, blue: 16 / 255)
    static let surface = Color(red: 22 / 255, green: 28 / 255, blue: 25 / 255)
    static let surfaceElevated = Color(red: 30 / 255, green: 38 / 255, blue: 34 / 255)
    static let textPrimary = Color(red: 238 / 255, green: 242 / 255, blue: 239 / 255)
    static let textSecondary = Color(red: 143 / 255, green: 156 / 255, blue: 148 / 255)
    static let textTertiary = Color(red: 107 / 255, green: 120 / 255, blue: 113 / 255)
    static let accent = Color(red: 141 / 255, green: 187 / 255, blue: 154 / 255)
    static let accentStrong = Color(red: 108 / 255, green: 167 / 255, blue: 125 / 255)
    static let border = Color(red: 42 / 255, green: 51 / 255, blue: 46 / 255)
    static let danger = Color(red: 217 / 255, green: 121 / 255, blue: 121 / 255)
    static let warning = Color(red: 217 / 255, green: 184 / 255, blue: 117 / 255)
    static let logoChip = Color(red: 240 / 255, green: 243 / 255, blue: 240 / 255)

    /// Product name shown beside the official logo asset (`LaunchLogo` / original PNG).
    static let wordmark = "System"
    static let tagline = "Your day. Under control."

    enum Space {
        static let xs: CGFloat = 6
        static let sm: CGFloat = 10
        static let md: CGFloat = 16
        static let lg: CGFloat = 24
        static let xl: CGFloat = 32
        static let corner: CGFloat = 10
    }
}
