import SwiftUI

/// Official System logo (black mark on transparent).
/// Rendered flush — no light chip, border, or padded frame.
/// Template + textPrimary adapts the black mark for the dark UI without changing the PNG.
struct BrandMarkView: View {
    var size: CGFloat = 48
    var showWordmark: Bool = true

    var body: some View {
        HStack(spacing: 12) {
            Image("LaunchLogo")
                .renderingMode(.template)
                .resizable()
                .scaledToFit()
                .frame(width: size, height: size)
                .foregroundStyle(SystemTheme.textPrimary)
            if showWordmark {
                Text(SystemTheme.wordmark)
                    .font(.title.bold())
                    .foregroundStyle(SystemTheme.accent)
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("System")
    }
}
