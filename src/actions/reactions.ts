"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { handleSchema, idSchema } from "@/lib/schemas";
import type { Result } from "@/lib/types";
import * as reactions from "@/server/reactions";
import { requireUser } from "@/server/session";
import { fail, ok } from "./result";

const postInput = z.tuple([idSchema, z.boolean()]);
const personInput = z.tuple([handleSchema, z.boolean()]);

export async function setLike(postId: string, on: boolean): Promise<Result> {
  const user = await requireUser();
  const input = postInput.safeParse([postId, on]);
  if (!input.success || !(await reactions.setLike(user.id, ...input.data))) {
    return fail("That post is no longer here");
  }
  refresh();
  return ok;
}

export async function setRepost(postId: string, on: boolean): Promise<Result> {
  const user = await requireUser();
  const input = postInput.safeParse([postId, on]);
  if (!input.success || !(await reactions.setRepost(user.id, ...input.data))) {
    return fail("That post cannot be reposted");
  }
  refresh();
  return ok;
}

export async function setFollow(handle: string, on: boolean): Promise<Result> {
  const user = await requireUser();
  const input = personInput.safeParse([handle, on]);
  if (!input.success || !(await reactions.setFollow(user.id, ...input.data))) {
    return fail("You cannot follow this person");
  }
  refresh();
  return ok;
}
