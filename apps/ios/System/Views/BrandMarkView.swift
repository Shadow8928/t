import SwiftUI

/// Official System logo geometry on the dark UI.
/// LaunchLogo is a display derivative of the official PNG holes (light ink, no tile).
struct BrandMarkView: View {
    var size: CGFloat = 48
    var showWordmark: Bool = true
    var hero: Bool = false

    var body: some View {
        HStack(spacing: 14) {
            Image("LaunchLogo")
                .resizable()
                .scaledToFit()
                .frame(width: size, height: size)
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
