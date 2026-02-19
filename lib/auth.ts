import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getAuthDb, getAuthDbProvider } from "./auth-db";

export const auth = betterAuth({
  database: drizzleAdapter(getAuthDb(), {
    provider: getAuthDbProvider(),
  }),
  emailAndPassword: {
    enabled: true,
  },
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: process.env.NEXT_PUBLIC_APP_URL
    ? [process.env.NEXT_PUBLIC_APP_URL]
    : undefined,
});
