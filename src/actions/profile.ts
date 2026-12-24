"use server";

import { refresh } from "next/cache";
import { firstError, profileSchema } from "@/lib/schemas";
import type { Result } from "@/lib/types";
import * as people from "@/server/people";
import { requireUser } from "@/server/session";
import { fail, ok } from "./result";

export async function updateProfile(input: {
  name: string;
  bio: string;
  avatar: number;
}): Promise<Result> {
  const user = await requireUser();
  const profile = profileSchema.safeParse(input);
  if (!profile.success) return fail(firstError(profile.error));
  await people.updateProfile(user.id, profile.data);
  refresh();
  return ok;
}
