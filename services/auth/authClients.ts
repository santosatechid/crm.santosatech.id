import { adminClient, emailOTPClient, inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.BETTER_AUTH_URL,
  plugins: [
    adminClient(),
    emailOTPClient(),
    inferAdditionalFields({
      user: { phone: { type: "string", required: false } },
    }),
  ],
});

export const { signIn, signOut, useSession } = authClient;
