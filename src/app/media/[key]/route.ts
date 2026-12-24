import { readPhoto } from "@/server/photos";
import { getUser } from "@/server/session";

export async function GET(_request: Request, { params }: RouteContext<"/media/[key]">) {
  if (!(await getUser())) return new Response("Sign in to see photos", { status: 401 });
  const photo = await readPhoto((await params).key);
  if (!photo) return new Response("Not found", { status: 404 });
  return new Response(photo, {
    headers: {
      "Content-Type": "image/webp",
      // A key never gets new content, so the browser may keep it. "private" keeps shared caches out.
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}
