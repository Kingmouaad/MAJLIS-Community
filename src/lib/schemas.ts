import { z } from "zod";
import { AVATARS } from "./avatars.ts";
import { MAX_ALT, MAX_BIO, MAX_BODY, MAX_NAME, MAX_PHOTOS } from "./limits.ts";

const text = (max: number) => z.string().trim().max(max, `Keep it to ${max} characters or fewer`);

export const nameSchema = text(MAX_NAME).min(1, "Enter your name");

/** Stored in lower case, so "Aisha" and "aisha" can never be two accounts. */
export const handleSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(3, "Handles need at least 3 characters")
  .max(20, "Handles can have at most 20 characters")
  .regex(
    /^[a-z0-9]+(?:[._][a-z0-9]+)*$/,
    "Use letters, numbers, and single dots or underscores between them",
  );

export const idSchema = z.uuid();
export const cursorSchema = z.string().max(100).nullable();

export const newPostSchema = z
  .object({
    body: text(MAX_BODY),
    photos: z
      .array(z.object({ file: z.instanceof(File), alt: text(MAX_ALT) }))
      .max(MAX_PHOTOS, `Add up to ${MAX_PHOTOS} photos`),
  })
  .refine((post) => post.body || post.photos.length > 0, "Write something or add a photo");

export const replySchema = z.object({
  targetId: idSchema,
  body: text(MAX_BODY).min(1, "Write a reply first"),
});

export const profileSchema = z.object({
  name: nameSchema,
  bio: text(MAX_BIO),
  avatar: z.number().int().min(0).max(AVATARS.length - 1),
});

/** Every list of posts in the app is one of these. */
export const feedSchema = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("foryou") }),
  z.object({ kind: z.literal("following") }),
  z.object({ kind: z.enum(["posts", "replies", "media"]), handle: handleSchema }),
  z.object({ kind: z.literal("search"), q: z.string().trim().min(1).max(100) }),
]);
export type Feed = z.infer<typeof feedSchema>;

export const firstError = (error: z.ZodError) => error.issues[0]?.message ?? "Check your input";
