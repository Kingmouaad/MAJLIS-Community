import { inferAdditionalFields } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { auth } from "@/server/auth";

// `import type` is erased at build time: no server code reaches the browser.
export const authClient = createAuthClient({ plugins: [inferAdditionalFields<typeof auth>()] });
