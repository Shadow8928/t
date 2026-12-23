import SwiftUI

/// Official System logo (black mark on transparent).
/// Rendered flush — no light chip, border, or padded frame.
/// Template + textPrimary adapts the black mark for the dark UI without changing the PNG.
struct BrandMarkView: View {
    var size: CGFloat = 48
    var showWordmark: Bool = true
    var hero: Bool = false

    var body: some View {
        HStack(spacing: 14) {
            Image("LaunchLogo")
                .renderingMode(.template)
                .resizable()
                .scaledToFit()
                .frame(width: size, height: size)
                .foregroundStyle(SystemTheme.textPrimary)
            if showWordmark {
                Text(SystemTheme.wordmark)
                    .font(hero ? .largeTitle.bold() : .title.bold())
                    .foregroundStyle(SystemTheme.accent)
            }
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("System")
    }
}
