import SwiftUI

/// Launch / splash branding using the official logo asset.
struct SplashView: View {
    var body: some View {
        ZStack {
            SystemTheme.background.ignoresSafeArea()
            VStack(spacing: SystemTheme.Space.md) {
                BrandMarkView(size: 96, showWordmark: true, hero: true)
                Text(SystemTheme.tagline)
                    .foregroundStyle(SystemTheme.textSecondary)
            }
        }
    }
}
