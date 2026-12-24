type ThreadPosition = { id: string; parentId: string | null; rootId: string | null };

/**
 * Threads are two levels deep: comments under the post, replies under a comment.
 * Answering a nested reply joins the same comment instead of starting a third level.
 */
export function placeReply(target: ThreadPosition): { rootId: string; parentId: string } {
  if (!target.rootId || !target.parentId) return { rootId: target.id, parentId: target.id };
  const targetIsComment = target.parentId === target.rootId;
  return { rootId: target.rootId, parentId: targetIsComment ? target.id : target.parentId };
}
