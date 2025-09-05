import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
type Token = {
  accessToken: string;
  refreshToken: string;
  accessTokenExpires: number;
  [key: string]: unknown;
};

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        // console.log("✅ Received credentials:", credentials);

        try {
          const response = await fetch("https://dummyjson.com/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              username: credentials?.username,
              password: credentials?.password,
              expiresInMins: 30,
            }),
          });

        //   console.log("✅ DummyJSON Status:", response.status);

          const data = await response.json();
        //   console.log("✅ DummyJSON Response:", data);

          if (response.ok && data?.accessToken) {
            return {
              id: data.id.toString(), // ✅ Make sure it's a string
              name: `${data.firstName} ${data.lastName}`,
              email: data.email,
              image: data.image,
              accessToken: data.accessToken,
              refreshToken: data.refreshToken,
            };
          }

          return null;
        } catch (error) {
          console.error("❌ DummyJSON Error:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      // On first login
      if (user) {
        const u = user as { accessToken?: string; refreshToken?: string };
        token.accessToken = u.accessToken;
        token.refreshToken = u.refreshToken;
        token.accessTokenExpires = Date.now() + 30 * 60 * 1000; // 30 mins
      }

      // If token is still valid, return it
      if (Date.now() < (token.accessTokenExpires as number)) {
        return token;
      }

      // Token expired → refresh
      return await refreshAccessToken({
        accessToken: (token.accessToken as string) ?? "",
        refreshToken: (token.refreshToken as string) ?? "",
        accessTokenExpires: (token.accessTokenExpires as number) ?? 0,
        ...token,
      });
    },
    async session({ session, token }) {
      type CustomSession = typeof session & {
        accessToken?: string;
        refreshToken?: string;
        error?: string;
      };
      const customSession: CustomSession = {
        ...session,
        accessToken: typeof token.accessToken === "string" ? token.accessToken : undefined,
        refreshToken: typeof token.refreshToken === "string" ? token.refreshToken : undefined,
        error:typeof token.error === "string" ? token.error : undefined ,
      };
      return customSession;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
});

async function refreshAccessToken(token: Token) {
  try {
    const response = await fetch("https://dummyjson.com/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        refreshToken: token.refreshToken,
        expiresInMins: 30,
      }),
    });

    const refreshedTokens = await response.json();

    if (!response.ok) throw refreshedTokens;

    return {
      ...token,
      accessToken: refreshedTokens.accessToken,
      refreshToken: refreshedTokens.refreshToken ?? token.refreshToken,
      accessTokenExpires: Date.now() + 30 * 60 * 1000, // extend 30 mins
    };
  } catch (error) {
    console.error("Error refreshing token", error);
    return { ...token, error: "RefreshAccessTokenError" };
  }
}

export { handler as GET, handler as POST };
