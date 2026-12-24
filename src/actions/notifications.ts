"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { cursorSchema, idSchema } from "@/lib/schemas";
import type { NotificationView, Page } from "@/lib/types";
import * as notifications from "@/server/notifications";
import { requireUser } from "@/server/session";

export async function markRead(ids: string[]) {
  const user = await requireUser();
  await notifications.markRead(user.id, z.array(idSchema).max(500).parse(ids));
  refresh();
}

export async function markAllRead() {
  const user = await requireUser();
  await notifications.markRead(user.id);
  refresh();
}

export async function loadNotifications(cursor: string | null): Promise<Page<NotificationView>> {
  const user = await requireUser();
  return notifications.listNotifications(user.id, cursorSchema.parse(cursor));
}
