import { createBetterAuth } from "better-auth";
import { z } from "zod";

export const auth = createBetterAuth({
  database: {
    connector: "postgresql",
    connectionString: process.env.DATABASE_URL,
  },
  session: {
    cookie: {
      name: "atx_session",
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30, // 30 days
      path: "/",
    },
  },
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false, // MVP: skip email verification initially
  },
  socialProviders: {}, // No social login for MVP

  // Custom fields
  user: {
    additionalFields: [
      {
        name: "business_id",
        type: "string",
        // Hidden: auto-assigned on registration
      },
      {
        name: "role",
        type: "string",
        default: "owner", // owner or staff
      },
      {
        name: "is_on_trial",
        type: "boolean",
        default: true,
      },
    ],
  },

  // Origin for development vs production
  origin: process.env.NODE_ENV === "development" 
    ? "http://localhost:3000" 
    : process.env.PRODUCTION_URL,
});