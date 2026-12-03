import SwiftUI

struct AuthView: View {
    @EnvironmentObject private var auth: AuthService
    @State private var email = ""
    @State private var password = ""
    @State private var isRegister = false

    var body: some View {
        VStack(alignment: .leading, spacing: SystemTheme.Space.md) {
            BrandMarkView(size: 72, showWordmark: true, hero: true)
            Text(SystemTheme.tagline)
                .font(.body)
                .foregroundStyle(SystemTheme.textSecondary)
                .padding(.bottom, SystemTheme.Space.sm)

            TextField("Email", text: $email)
                .textInputAutocapitalization(.never)
                .keyboardType(.emailAddress)
                .padding(SystemTheme.Space.md)
                .background(SystemTheme.surface)
                .clipShape(RoundedRectangle(cornerRadius: SystemTheme.Space.corner))

            SecureField("Password", text: $password)
                .padding(SystemTheme.Space.md)
                .background(SystemTheme.surface)
                .clipShape(RoundedRectangle(cornerRadius: SystemTheme.Space.corner))

            if let err = auth.errorMessage {
                Text(err).foregroundStyle(SystemTheme.danger).font(.footnote)
            }

            Button(isRegister ? "Create account" : "Sign in") {
                Task {
                    if isRegister {
                        await auth.signUp(email: email, password: password)
                    } else {
                        await auth.signIn(email: email, password: password)
                    }
                }
            }
            .frame(maxWidth: .infinity)
            .padding(SystemTheme.Space.md)
            .background(SystemTheme.accent)
            .foregroundStyle(SystemTheme.background)
            .clipShape(RoundedRectangle(cornerRadius: SystemTheme.Space.corner))

            Button(isRegister ? "Have an account? Sign in" : "Need an account? Register") {
                isRegister.toggle()
            }
            .foregroundStyle(SystemTheme.textTertiary)

            Spacer(minLength: SystemTheme.Space.lg)

            Button("Continue offline (local demo)") {
                auth.enterLocalDemo()
            }
            .foregroundStyle(SystemTheme.accent)
        }
        .padding(SystemTheme.Space.lg)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .background(SystemTheme.background.ignoresSafeArea())
    }
}
