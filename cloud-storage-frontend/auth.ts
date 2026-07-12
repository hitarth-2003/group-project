import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";

export const { handlers, auth, signIn, signOut } = NextAuth({
    providers: [
        Google({
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
        }),
        Credentials({
            name: "credentials",
            credentials: {
                username: { label: "Username", type: "text" },
                password: { label: "Password", type: "password" },
            },
            async authorize(credentials) {
                if (!credentials?.username || !credentials?.password) return null;
                try {
                    const res = await fetch("http://localhost:8080/api/auth/login", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            username: credentials.username,
                            password: credentials.password,
                        }),
                    });
                    if (!res.ok) return null;
                    const data = await res.json();
                    if (!data.token) return null;

                    return {
                        id: credentials.username as string,
                        name: credentials.username as string,
                        email: credentials.username as string,
                        backendToken: data.token,
                    };
                } catch {
                    return null;
                }
            },
        }),
    ],

    callbacks: {
        // ─── Called after successful provider sign-in ───────────────────────
        async signIn({ user, account }) {
            // Only intercept Google logins
            if (account?.provider === "google") {
                try {
                    const res = await fetch("http://localhost:8080/api/auth/google", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            email: user.email,
                            name: user.name,
                            googleId: account.providerAccountId,  // Google's unique user ID
                            picture: user.image,
                        }),
                    });

                    if (!res.ok) {
                        console.error("Spring Boot google auth failed:", await res.text());
                        return false;  // block sign-in if backend fails
                    }

                    const data = await res.json();

                    // Attach the Spring Boot JWT to the user object
                    // so the jwt() callback can pick it up
                    (user as any).backendToken = data.token;
                    return true;

                } catch (err) {
                    console.error("Cannot reach Spring Boot for Google auth:", err);
                    return false;
                }
            }
            return true;
        },

        // ─── Build the JWT stored in the session cookie ──────────────────────
        async jwt({ token, user, account }) {
            // On first sign-in user object is populated
            if (user?.backendToken) {
                token.backendToken = (user as any).backendToken;
            }
            if (account?.provider === "google") {
                token.isGoogle = true;
                token.picture = user?.image;
            }
            return token;
        },

        // ─── Build the session object returned to the app ────────────────────
        async session({ session, token }) {
            session.backendToken = token.backendToken as string;
            session.user.isGoogle = token.isGoogle as boolean | undefined;
            if (token.picture) session.user.image = token.picture as string;
            return session;
        },
    },

    pages: {
        signIn: "/login",
        error: "/login",
    },

    session: { strategy: "jwt" },
    secret: process.env.NEXTAUTH_SECRET,
});