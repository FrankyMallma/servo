import NextAuth from "next-auth";
import Keycloak from "next-auth/providers/keycloak";
import { getUserInfo, refreshToken, validate } from "./helpers";

export const BASE_PATH = "/api/auth";

const KC_ISSUER = `${process.env.KC_SERVER_URL}/realms/${process.env.KC_REALM}`;

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Keycloak({
      clientId: process.env.KC_CLIENT_ID || "",
      clientSecret: process.env.KC_CLIENT_SECRET || "",
      issuer: KC_ISSUER,
      authorization: { params: { scope: "openid email profile roles" } },
    }),
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      if (account && user) {
        if (!account.access_token || !account.expires_at) {
          throw new Error("Missing access token or expires_at from Keycloak");
        }

        token.refreshToken = account.refresh_token;
        token.accessToken = account.access_token;
        token.accessTokenExpires = account.expires_at * 1000;

        if (token.accessToken) {
          const data = await getUserInfo(token.accessToken);
          const KC_ID = process.env.KC_CLIENT_ID;

          if (data) {
            token.user_id = data.sub;
            token.user_name = data.name;
            token.user_email = data.email;
            token.product_operations_google_sheets_id = data.product_operations_google_sheets_id;
            const client_roles = KC_ID
              ? data.resource_access[KC_ID]?.roles || []
              : [];
            token.roles = data.realm_access?.roles.concat(client_roles);
          }
        }
      }
      if (Date.now() < token.accessTokenExpires) {
        const valid = await validate(token.refreshToken);
        if (valid) {
          return token;
        } else {
          return null;
        }
      }
      const newToken = await refreshToken(token.refreshToken);
      if (!newToken) {
        return null;
      }
      return {
        ...token,
        accessToken: newToken.access_token,
        refreshToken: newToken.refresh_token,
        accessTokenExpires: Date.now() + newToken.expires_in * 1000,
      };
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      session.refreshToken = token.refreshToken;
      session.accessTokenExpires = token.accessTokenExpires;
      session.user.id = token.user_id;
      session.user.name = token.user_name;
      session.user.email = token.user_email;
      session.user.roles = token.roles;
      session.product_operations_google_sheets_id = token.product_operations_google_sheets_id;
      return session;
    },
  },

  basePath: BASE_PATH,
  secret: process.env.NEXTAUTH_SECRET,
});
