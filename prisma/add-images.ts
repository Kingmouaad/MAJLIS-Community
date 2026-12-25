// Gives the example people their portraits and the example posts their photos (prisma/seed-images/).
// The seed calls it. It also runs alone, `npm run db:images`, on a database that was seeded before the
// pictures existed. It only touches the example accounts and their example posts, and a second run changes nothing.
import "dotenv/config";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import sharp from "sharp";
import { db } from "@/server/db";
import { removePhotos } from "@/server/photos";
import { photoStorage } from "@/server/storage";
import { emailOf, PEOPLE, POSTS } from "./seed-data";

async function store(file: string) {
  const bytes = await readFile(new URL(`./seed-images/${file}.webp`, import.meta.url));
  const { width, height } = await sharp(bytes).metadata();
  const key = `${randomUUID()}.webp`;
  await photoStorage.save(key, bytes);
  return { key, width, height };
}

export async function addImages() {
  for (const { handle, portrait } of PEOPLE) {
    const where = { handle, email: emailOf(handle), image: null };
    if (!portrait || !(await db.user.count({ where }))) continue;
    const { key } = await store(portrait);
    await db.user.updateMany({ where, data: { image: key } });
    console.log(`Portrait for @${handle}`);
  }

  for (const { author, body, photos = [] } of POSTS) {
    if (photos.length === 0) continue;
    const post = await db.post.findFirst({
      where: { body, parentId: null, author: { handle: author, email: emailOf(author) } },
      orderBy: { createdAt: "asc" },
      select: { id: true, photos: { orderBy: { position: "asc" }, select: { key: true, alt: true } } },
    });
    if (!post) continue;
    const done = post.photos.map(({ alt }) => alt).join("\n") === photos.map(({ alt }) => alt).join("\n");
    // The first seed drew its pictures, and said so in every description. Nothing else may be replaced.
    if (done || post.photos.some(({ alt }) => !alt.startsWith("Drawing of "))) continue;

    const old = post.photos.map(({ key }) => key);
    const added = await Promise.all(
      photos.map(async ({ file, alt }, position) => ({ ...(await store(file)), alt, position, postId: post.id })),
    );
    await db.$transaction([
      db.photo.deleteMany({ where: { key: { in: old } } }),
      db.photo.createMany({ data: added }),
    ]);
    await removePhotos(old);
    console.log(`${added.length} photo(s) for @${author}: ${body.slice(0, 50)}…`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // Host only: enough to see which database this is, without its password.
  console.log(`Adding the example pictures on ${new URL(process.env.DATABASE_URL ?? "").hostname}`);
  await addImages().finally(() => db.$disconnect());
}
