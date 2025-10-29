// src/app/api/auth/[...nextauth]/route.ts

import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth";

/**
 * Create a NextAuth handler using the authOptions we defined earlier.
 * NextAuth returns a single handler function that understands the
 * different auth-related routes (signin, callback, session, signout, etc.)
 */
const handler = NextAuth(authOptions);

/**
 * In the App Router (src/app) API routes, you export functions for
 * HTTP methods. Next.js will call the exported function that matches
 * the request method. NextAuth needs to handle both GET and POST
 * requests on its endpoints, so we export the same handler for both.
 *
 * GET  -> used for things like retrieving the session, provider discovery,
 *         and some OAuth callbacks.
 * POST -> used when forms or POST-based endpoints are used (some providers
 *         and NextAuth flows send POST requests).
 *
 * Exporting both ensures NextAuth works correctly for all required flows.
 */
export { handler as GET, handler as POST };
