import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError } from "better-auth/api";
import { AVATARS } from "@/lib/avatars";
import { MIN_PASSWORD } from "@/lib/limits";
import { firstError, handleSchema, nameSchema } from "@/lib/schemas";
import { db } from "./db";

const reject = (message: string) => new APIError("BAD_REQUEST", { message });

export const auth = betterAuth({
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: { enabled: true, minPasswordLength: MIN_PASSWORD },
  user: {
    additionalFields: {
      handle: { type: "string", required: true },
      // `input: false`: a sign-up request cannot set this itself.
      avatar: { type: "number", input: false },
    },
  },
  // Profiles are edited through our own validated action, so close Better Auth's route.
  disabledPaths: ["/update-user"],
  databaseHooks: {
    user: {
      create: {
        // Runs for every sign-up, also for one sent straight to /api/auth without our form.
        before: async (user) => {
          const name = nameSchema.safeParse(user.name);
          if (!name.success) throw reject(firstError(name.error));
          const handle = handleSchema.safeParse(user.handle);
          if (!handle.success) throw reject(firstError(handle.error));
          // A friendly message. The unique index is what really guarantees it.
          if (await db.user.findUnique({ where: { handle: handle.data }, select: { id: true } })) {
            throw reject("That handle is taken");
          }
          return {
            data: {
              ...user,
              name: name.data,
              handle: handle.data,
              // Better Auth accepts any address here. Ours is a key in photo storage, set by the server only.
              image: null,
              avatar: Math.floor(Math.random() * AVATARS.length),
            },
          };
        },
      },
    },
  },
});
