# MAJLIS

A quiet social network: "a quiet place to gather". This README is also a lesson. It explains what the
code does, why it is shaped this way, and what you can change to learn more.

**Contents**

1. [What it does](#1-what-it-does)
2. [Run it on your computer](#2-run-it-on-your-computer)
3. [The stack and why each tool is here](#3-the-stack-and-why-each-tool-is-here)
4. [Folder structure](#4-folder-structure)
5. [Data model](#5-data-model)
6. [How the components work together](#6-how-the-components-work-together)
7. [One feature from click to screen](#7-one-feature-from-click-to-screen)
8. [SOLID in this project](#8-solid-in-this-project)
9. [DRY, KISS, Law of Demeter, YAGNI](#9-dry-kiss-law-of-demeter-yagni)
10. [Auth and animation](#10-auth-and-animation)
11. [How it was built](#11-how-it-was-built)
12. [Exercises](#12-exercises)

---

## 1. What it does

- **The room**: on top of Home, the last seven people who spoke sit in an arc, seen from above. The place in front is yours.
- **Home feed** with two tabs: *For you* (everyone, newest first) and *Following* (what the people you follow wrote or passed on).
- **Composer** with a 500-character ring, up to 4 photos, drag and drop, and a description for each photo. It fills the screen on phones.
- **Post page** with replies in two levels, "Show more replies", and a reply bar.
- **Likes, reposts and follows** that react at once and roll back if the server says no.
- **Profiles** with posts, replies and media tabs, and an edit form.
- **Notifications** for likes, replies, follows, reposts and mentions, with an unread badge and "Mark all read".
- **Trending** hashtags, **who to follow**, and **search** for posts, people and hashtags.
- **Light and dark theme**, remembered without a flash of the wrong colours.
- Works from 360px phones to wide screens, with a tab bar on phones.

**What is simplified or only for the demo**

| Topic | What to know |
| --- | --- |
| Email | No email is sent. Addresses are not verified and a forgotten password cannot be reset. The sign-in page says so. |
| Photos | On your computer they are saved in a local folder. Online they go to a private Cloudflare R2 bucket through the small worker in `photos-worker/`, because the disk on Vercel is temporary. See [Dependency inversion](#d--dependency-inversion). |
| Reposts | A repost brings the post into your followers' *Following* feed, once, with "Omar passed this on". You cannot add a comment to it. |
| For you | It is a simple list, newest first. There is no ranking algorithm. |
| Avatars | You choose one of eight woven tiles, drawn in `src/lib/avatars.ts`. There is no picture upload. `user.image` can hold the key of a stored portrait, which `Avatar` then shows instead of the tile. Only the example people have one. |
| Example pictures | The portraits and photos of the example people are AI-generated. They show nobody real. They are in `prisma/seed-images/`. |
| Seed numbers | The design showed 5,620 followers. Here every like and follower is a real row, so the seed uses smaller numbers. |
| Rate limits | Better Auth limits sign-in and sign-up tries in production mode. Posting and liking have no limit yet. |

---

## 2. Run it on your computer

You need [Node.js](https://nodejs.org) 22.18 or newer and [Docker Desktop](https://www.docker.com/products/docker-desktop/), running.

```bash
# 1. Install the packages. This also generates the Prisma client.
npm install

# 2. Make your own settings file. Git ignores it.
cp .env.example .env

# 3. Print a random secret, then paste it into .env as BETTER_AUTH_SECRET.
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# 4. Start the database.
docker compose up -d

# 5. Create the tables, then fill them with the demo content.
npm run db:migrate
npm run db:seed

# 6. Start the app.
npm run dev
```

Open <http://localhost:3003> and sign in:

- **Email:** `ibrahim.k@majlis.example`
- **Password:** `majlis-demo`

The other people from the design use the same password: `yusuf.a@`, `aisharah@`, `bilal@`, `maryams@`,
`ofarouk@` and `khadijanur@majlis.example`. Sign in as two of them in two browsers to watch notifications arrive.

> `npm run db:seed` **deletes everything in the database first**, including accounts you made. Run it again
> whenever you want a clean demo.

Was your database seeded before the example people had pictures? `npm run db:images` adds them and deletes nothing you made.

Other commands: `npm test`, `npm run lint`, `npm run typecheck`, `npm run build` then `npm start`.

### How the Docker database works

PostgreSQL is a program that runs all the time and answers questions about your data. You could install it on
Windows, but Docker is cleaner: it runs Postgres in a **container**, a sealed box with its own files. Nothing is
installed on your computer, and each project has its own box and its own version.

`docker-compose.yml` describes the box:

```yaml
image: postgres:17-alpine         # which program goes in the box
container_name: majlis-pg         # its name in `docker ps`
ports:
  - "127.0.0.1:5443:5432"         # your port 5443 leads to port 5432 inside
volumes:
  - majlis-data:/var/lib/postgresql/data   # keep the data outside the box
```

- **The port.** Inside the box Postgres listens on 5432. Your computer uses 5443, so it does not clash with
  another Postgres. `127.0.0.1` means only this computer can connect.
- **The volume.** A container can be thrown away. The volume `majlis-data` stays, so your posts are still there
  after a restart.
- **The connection.** `DATABASE_URL` in `.env` holds the address:
  `postgresql://USER:PASSWORD@127.0.0.1:5443/DATABASE`. Prisma reads it, and the rest of the app only talks to Prisma.

```mermaid
flowchart LR
  B[Browser] -->|localhost:3003| N[Next.js on your computer]
  N -->|Prisma, 127.0.0.1:5443| P
  subgraph Docker
    P[(Postgres in majlis-pg)] --- V[/volume majlis-data/]
  end
```

| Command | What happens |
| --- | --- |
| `docker compose up -d` | Starts the database in the background. |
| `docker compose stop` | Stops it. The data stays. |
| `docker compose down` | Removes the container. The data still stays, in the volume. |
| `docker compose down -v` | Removes the volume too. **All data is gone.** |
| `docker exec -it majlis-pg psql -U majlis` | Opens a SQL prompt inside the container. Leave with `\q`. |
| `npx prisma studio` | Shows the tables in your browser. |

---

## 3. The stack and why each tool is here

| Tool | Why |
| --- | --- |
| **Next.js** (App Router) | Pages read the database on the server and send ready HTML. Server actions let a button call a server function without a separate API. |
| **TypeScript**, strict | A renamed field becomes an error in the editor instead of a bug in the browser. |
| **Tailwind CSS v4** | Styles sit next to the markup. The colours are CSS variables in `src/app/globals.css`, so dark mode changes one block. |
| **PostgreSQL** | Follows, likes and replies are relations. The database can also *guarantee* rules, such as "one like per person per post". |
| **Prisma 7** | Typed queries and migrations. Version 7 and not 8, because Better Auth 1.7 supports up to 7. |
| **Better Auth** | Password hashing, sessions and cookies are easy to get wrong. This is well-tested code for them. |
| **Zod** | TypeScript types disappear when the app runs. Zod checks the real data that arrives from outside. |
| **GSAP** with `@gsap/react` | Staggered entrances and the heart animation, with cleanup handled by `useGSAP`. |
| **sharp** | Next.js already installs it. It re-encodes uploads, which proves they are pictures and removes hidden location data. |
| **Node's test runner** | `node --test` is built in, so the tests need no extra package. |

---

## 4. Folder structure

```text
prisma/
  schema.prisma          the data model
  migrations/            the SQL that builds the tables, in order
  seed.ts                fills the database
  seed-data.ts           the content from the design
  add-images.ts          gives the example people and posts their pictures
  seed-images/           those pictures (AI-generated, nobody real)
src/
  app/                   URLs. Each page.tsx loads data and puts components together
    (auth)/              sign-in and sign-up, for visitors
    (app)/               everything that needs a session
    api/auth/[...all]/   the routes Better Auth answers
    media/[key]/         sends an uploaded photo, after checking the session
  components/
    ui/                  small general pieces: dialog, tabs, icon, avatar, the logo (mark)
    home/                the room on top of the home feed
    shell/               the frame around pages: navigation, side rail, search box
    post/                cards, threads, like, repost and delete buttons
    composer/            the "New post" dialog
    profile/  notifications/  auth/
  hooks/                 React behaviour used by several components (toggle, paging, motion, toasts)
  actions/               server actions: the doors the browser may knock on
  server/                data access and everything that must never reach the browser
  lib/                   pure functions, types and limits, with their tests
```

**Why this split?** Each folder may only depend on the ones to its right:

```text
app  →  components  →  hooks  →  actions  →  server  →  lib
```

- **`lib/` knows nothing** about React, Next.js or the database. Give it values and it returns values. That is why
  its tests run in a second without any setup.
- **`server/` is the only place that uses Prisma.** Its files start with `import "server-only"`. If a browser
  component imports one by mistake, the build fails instead of leaking code.
- **`actions/` are thin.** They check who you are, check the input, call `server/`, and refresh the page.
- **`components/` never see a Prisma type.** They use the plain shapes in `src/lib/types.ts`.

(Pages in `app/` also call `server/` directly to read data, because they run on the server. One line goes the other way:
`src/lib/auth-client.ts` has an `import type` from `server/`. Types are erased when the app is built, so no code follows it.)

---

## 5. Data model

```mermaid
erDiagram
  User ||--o{ Post : writes
  Post ||--o{ Post : "parent of"
  Post ||--o{ Post : "root of"
  Post ||--o{ Photo : has
  User ||--o{ Like : gives
  Post ||--o{ Like : gets
  User ||--o{ Repost : makes
  Post ||--o{ Repost : gets
  User ||--o{ Follow : "follows / is followed"
  Post ||--o{ PostHashtag : has
  Hashtag ||--o{ PostHashtag : "used in"
  User ||--o{ Notification : "receives / causes"
  Post |o--o{ Notification : "is about"
  User ||--o{ Session : has
  User ||--o{ Account : has

  User { string id PK
         string handle UK
         string email UK
         string bio
         int avatar
         string image "photo key or null" }
  Post { uuid id PK
         string authorId FK
         string body
         uuid parentId FK "null for a post"
         uuid rootId FK "null for a post"
         datetime createdAt }
  Photo { string key PK
          uuid postId FK
          int position
          string alt }
  Like { string userId PK
         uuid postId PK }
  Repost { string userId PK
           uuid postId PK }
  Follow { string followerId PK
           string followingId PK }
  Hashtag { string name PK
            string label
            string category }
  PostHashtag { uuid postId PK
                string hashtagName PK }
  Notification { uuid id PK
                 string recipientId FK
                 string actorId FK
                 enum kind
                 uuid postId FK
                 datetime readAt }
```

`Verification` is one more table that Better Auth needs. It stands alone.

### The choices behind it

**A reply is a post.** Replies have an author, text, a time and likes, exactly like posts. One table means one like
table and one way to delete. Two columns make the thread:

- `parentId` is what this answers. `null` means it is a normal post.
- `rootId` is the post at the top of the thread. With it, "count every reply under this post" is one simple count
  instead of a walk down the tree.

Threads stop at two levels, as in the design. `placeReply` in `src/lib/thread.ts` decides where a reply goes.

**The pair is the key.** `Like`, `Repost` and `Follow` use both ids together as the primary key:

```prisma
@@id([userId, postId])
```

The database now refuses a second like from the same person. A check in the code alone could fail when two requests
arrive at the same moment.

**Rules Prisma cannot write** are added by hand at the end of the first migration:

```sql
CHECK ("handle" = lower("handle"))          -- "Aisha" and "aisha" can never be two people
CHECK ("followerId" <> "followingId")       -- nobody follows themselves
```

**Counts are counted, not stored.** A `likeCount` column would be faster to read, but it can drift away from the
truth. With the indexes below counting is quick enough. If one post had a million likes, a stored count would be worth it.

**Deleting cascades.** When a post goes, its photos, likes, replies and notifications go with it. This is simple and
leaves nothing behind. The cost: deleting a comment also deletes other people's answers to it. The dialog says so.

### Indexes

An index is like the index of a book: the database jumps to the right page instead of reading everything. Each one
here exists because a real query needs it. Each one also makes writing a little slower, so there are no "just in case" indexes.

| Index | The question it answers |
| --- | --- |
| `Post (parentId, createdAt desc, id desc)` | The *For you* feed (`parentId` is null) **and** the comments under a post. The rows are already in the right order. |
| `Post (authorId, createdAt desc, id desc)` | The posts and replies on a profile. |
| `Post (rootId)` | How many replies are in this thread? |
| `Like (postId)`, `Repost (postId)` | How many likes does this post have? The primary key starts with `userId`, so it cannot help here. |
| `Follow (followingId)` | How many followers? The primary key answers the opposite: whom do I follow? |
| `Notification (recipientId, createdAt desc, id desc)` | The notifications page. |
| `Notification (recipientId, readAt)` | The unread badge, which is on every page. |
| `PostHashtag (hashtagName)` | Search by hashtag, and trending. |

### Cursor pagination

"Skip 20 rows, take 10" goes wrong in a live feed. If someone posts while you read, every row moves down by one and you
see the last one twice. It also gets slower on each page, because the database still reads the rows it skips.

We remember the **last row you saw** and ask for what comes after it. Two posts can share the same millisecond, so the
id breaks the tie. From `src/server/keyset.ts`:

```ts
createdAt: { lte: last.createdAt },
OR: [
  { createdAt: { lt: last.createdAt } },
  { createdAt: last.createdAt, id: { lt: last.id } },
],
```

### No N+1 queries

The N+1 problem: one query for 8 posts, then one more per post for its author, likes and photos. That is 25 queries for
one screen. `cardFields` in `src/server/posts.ts` asks for everything a card needs at once, so the number of queries stays
the same for 8 posts or 80.

---

## 6. How the components work together

```mermaid
flowchart TB
  subgraph S[Server components: read data, send HTML]
    L["(app)/layout.tsx"] --> SN[SideNav]
    L --> SR[SideRail]
    L --> P["page.tsx"]
  end
  subgraph C[Client components: react to the user]
    CP[ComposerProvider] --> CO[Composer]
    PL[PostList] --> PC[PostCard]
    PC --> LB[LikeButton]
    PC --> RB[RepostButton]
    PC --> DB[DeleteButton]
    PL --> LM[LoadMore]
    SNL[SideLink, ComposeButton, ThemeToggle]
    FB[FollowButton]
  end
  L --> CP
  P -->|"first page of posts"| PL
  SN --> SNL
  SR --> FB
  LB -->|setLike| A[actions/]
  FB -->|setFollow| A
  CO -->|createPost| A
  LM -->|loadPosts| A
  A --> SV[server/]
  P --> SV
  SR --> SV
  SV --> D[(Postgres)]
```

**Server or client?** A component runs on the server unless it needs the browser. Pages and `SideRail` only read
and show data, so they stay on the server: they can call the database, and their code is never sent to the browser.
`LikeButton` needs a click, so its file starts with `"use client"`. We mark the leaves of the tree, not the whole tree.

**Props go down.** The page loads the first posts and passes them to `PostList`, which passes each post to a `PostCard`,
which passes three small values to `LikeButton`.

**Events go up.** `PostCard` does not know it lives in a list. When you delete a post it calls `onDeleted`, and
`PostList` decides to remove the row.

**Where state lives.** Put it in the lowest place that everyone who needs it can reach:

| State | Where | Why there |
| --- | --- | --- |
| Which tab is open | The URL (`/?tab=following`) | It survives a reload and can be shared. |
| Posts loaded by scrolling | `usePagedList` in `PostList` | Only that list needs them. |
| Who you are replying to | `Thread` | The comments set it and `ReplyBar` reads it. `Thread` is their closest parent. |
| Is the composer open | `ComposerProvider`, a context | Buttons in three different corners open it. |
| Theme | A cookie | The server must know it before it sends the page. |
| Everything else | Postgres | It is the truth. The browser only holds a copy. |

**When the server sends page one again** (after you post, for example), you may already have scrolled through three pages.
`mergeFirstPage` in `src/lib/pagination.ts` puts new posts on top, removes deleted ones, and keeps your place. It is the
hardest logic in the project, so it is a pure function with its own tests.

---

## 7. One feature from click to screen

You press the heart on a post.

```mermaid
sequenceDiagram
  actor You
  participant B as LikeButton
  participant H as useToggle
  participant A as actions/reactions.ts
  participant S as server/reactions.ts
  participant D as Postgres
  You->>B: click
  B->>H: toggle()
  H-->>You: red heart at once (optimistic)
  H->>A: setLike(postId, true)
  A->>A: requireUser, then Zod
  A->>S: setLike(userId, postId, true)
  S->>D: one transaction: like + notification
  D-->>S: saved
  A-->>H: { ok: true } and a refreshed page
  H-->>You: the heart stays red
  Note over H,You: On an error the heart goes back and a message explains
```

**1. The click.** `src/components/post/like-button.tsx` plays the heart animation and calls `like.toggle()`.

**2. Show it at once.** `src/hooks/use-toggle.ts` does not wait for the server:

```ts
startTransition(async () => {
  setShown(next);                          // what you see now
  try {
    const result = await save(next.on);    // the server action
    if (!result.ok) return toast(result.error);
    startTransition(() => setSaved(next)); // confirmed
```

`setShown` comes from React's `useOptimistic`. When the work ends, React drops the optimistic value and shows `saved`.
We only change `saved` on success. So a failure rolls back **without any rollback code**.

**3. The door.** `src/actions/reactions.ts` trusts nothing that comes from the browser:

```ts
export async function setLike(postId: string, on: boolean): Promise<Result> {
  const user = await requireUser();                      // who are you?
  const input = postInput.safeParse([postId, on]);       // is this really an id and a boolean?
  if (!input.success || !(await reactions.setLike(user.id, ...input.data))) {
    return fail("That post is no longer here");
  }
  refresh();                                             // send the page again with new numbers
  return ok;
}
```

The user id comes from the **session**, never from the browser. Otherwise anyone could like as someone else. The types say
`string` and `boolean`, but a server action is a public URL and a request made by hand can contain anything. That is why Zod checks again.

**4. The database.** `src/server/reactions.ts` saves the like and its notification in one transaction:

```ts
const { count } = await tx.like.createMany({ data: { userId, postId }, skipDuplicates: true });
if (count > 0) await notify(tx, [post.authorId], event);
```

- **Transaction:** both are saved, or neither. There is never a notification without a like.
- **Idempotent:** the action says "make it liked", not "flip it". Send it twice and the second one changes nothing:
  `count` is 0, so there is no second notification.
- `notify` leaves out the person who acted, so you never hear about your own like.

**5. The screen.** `refresh()` makes Next.js run the page again and send the new data in the same response.

---

## 8. SOLID in this project

SOLID comes from object-oriented programming. React uses functions, so some letters fit well and others only loosely.
Each part below says how well it fits.

### S · Single responsibility

*A piece of code has one reason to change.* **Fits very well.**

`src/actions/posts.ts` checks the visitor and the input. `src/server/posts.ts` stores the data. `src/lib/text.ts` finds
hashtags. A new hashtag rule changes one file:

```ts
export async function deletePost(id: string): Promise<Result> {
  const user = await requireUser();
  const postId = idSchema.safeParse(id);
  if (!postId.success || !(await posts.deletePost(user.id, postId.data))) return fail(GONE);
  refresh();
  return ok;
}
```

**Without it:** one `PostCard` of 400 lines with the SQL, the checks, the animation and the markup. You change a colour
and break deleting. You also cannot test the hashtag rule without starting a database.

### O · Open/closed

*Add behaviour without changing code that works.* **Fits loosely.**

For you, the three profile tabs and search all use the same query, paging and `loadPosts` action. They differ
in one function, `matching` in `src/server/posts.ts`:

```ts
case "posts":
  return { parentId: null, author: { handle: feed.handle } };
case "replies":
  return { parentId: { not: null }, author: { handle: feed.handle } };
```

To add a "Liked posts" tab you add one line to `feedSchema`, one `case`, and the tab. Paging and cards stay untouched.

**To be honest:** you do edit the `switch`. A purist would build a system where feeds register themselves. For so few feeds that
is more code to read for no gain. *Following* shows the limit: it is sorted by when a post reached you, not by when it was
written, so it needs its own query, `listFollowing`. TypeScript also helps here: forget the `case` and the build fails.

**Without it:** six almost equal functions with six copies of the paging logic, and a bug fixed in five of them.

### L · Liskov substitution

*Anything that keeps the promise can take the place of the original.* **Fits, but with shapes instead of classes.**

`PostList` and `MediaGrid` promise the same props, so the profile page can pick either one (`src/app/(app)/u/[handle]/page.tsx`):

```tsx
const List = tab.kind === "media" ? MediaGrid : PostList;
return <List key={tab.kind} feed={feed} first={first} empty={<Empty>{tab.empty}</Empty>} />;
```

The same goes for `PhotoStorage` below. Its `read` promises `null` for a missing photo. A version that throws instead would have
the right type and still break the page. Liskov is about **behaviour**, and types cannot check all of it.

**Without it:** `if (tab === "media")` in every place that touches the list.

### I · Interface segregation

*Do not ask for more than you use.* **Fits very well: in React this means small props.**

`LikeButton` in `src/components/post/like-button.tsx` asks for an id, a yes/no and a number:

```tsx
<LikeButton postId={id} liked={post.liked} count={post.likeCount} />
```

So the same button works on a feed card, on the post page and on a comment.

**Without it:** `<LikeButton post={post} />`. To use it on anything else you would have to invent a whole fake post.

### D · Dependency inversion

*Important code depends on a promise, not on a detail.* **Fits well here, in one place.**

`src/server/storage.ts` describes what the app needs. It does not mention a disk:

```ts
export interface PhotoStorage {
  save(key: string, bytes: Uint8Array): Promise<void>;
  /** null when there is no such photo */
  read(key: string): Promise<Uint8Array<ArrayBuffer> | null>;
  remove(key: string): Promise<void>;
}

// R2 when it is set up, a local folder otherwise.
export const photoStorage: PhotoStorage =
  PHOTOS_URL && PHOTOS_SECRET ? remoteStorage(PHOTOS_URL, PHOTOS_SECRET) : diskStorage(UPLOAD_DIR ?? "./uploads");
```

`src/server/photos.ts` checks and shrinks pictures and only knows `PhotoStorage`:

```ts
export async function removePhotos(keys: string[], storage: PhotoStorage = photoStorage) {
```

**Without it:** `writeFile` and `readFile` in the composer action, the delete code and the photo route. Moving to the cloud
would mean finding and rewriting all of them.

**Why only here?** Because this change is likely: local disks do not work on serverless hosting. We did **not** put an
interface in front of Prisma. Nobody plans to replace it, so that would be a wall with nothing behind it.

---

## 9. DRY, KISS, Law of Demeter, YAGNI

SOLID is about how pieces fit together. These four are about restraint.

### DRY · Don't repeat yourself

*Each piece of knowledge has one home.*

The 500-character limit matters in the browser (the ring) and on the server (the check). It is written once, in `src/lib/limits.ts`:

```ts
export const MAX_BODY = 500;
```

`src/components/composer/character-ring.tsx` and `src/lib/schemas.ts` both import it.

**Without it:** someone raises the limit to 600 in the composer. The ring says "fine", the server says "too long", and the user
is confused.

DRY is about **knowledge**, not about code that looks alike. See the last part of this section.

### KISS · Keep it simple

*Pick the plainest thing that works.*

The composer is a dialog. A dialog must trap the focus, close on Escape and block the page behind it. The browser's
own `<dialog>` does all of that. From `src/components/ui/dialog.tsx`:

```tsx
dialog.showModal();
```

The theme is simple too: a cookie the server reads in `src/app/layout.tsx`. No script and no flash.

**Without it:** a dialog library, or 100 lines of our own keyboard code with a bug on some screen reader.

### Law of Demeter · Only talk to your neighbours

*Use what you were given. Do not reach through it to something deeper.*

Prisma returns nested data such as `row._count.likes`. Only `toView` in `src/server/posts.ts` touches that shape:

```ts
likeCount: row._count.likes,
replyingTo: row.parent?.author.handle ?? null,
liked: row.likes.length > 0,
```

Components get `post.likeCount` and `post.liked`.

**Without it:** `post.parent?.author.handle` and `post._count.likes` in ten components. Decide to store the like count in a
column, and you must edit all ten. Now you edit one line.

It is a guideline, not a ban on dots. `post.author.name` is fine: `author` is part of the shape we designed for the screen.

### YAGNI · You aren't gonna need it

*Do not build for a future you are only imagining.*

Search is one line in `src/server/posts.ts`, with a note about its limit:

```ts
: // Simple on purpose: scans every post. Add a pg_trgm index when there are many.
  { body: { contains: feed.q, mode: "insensitive" } };
```

**Without it:** a search server to install, fill and keep in step, for a few dozen posts. The comment matters: it tells the next
person that the shortcut is a decision, and what to do when it stops being enough.

### When two principles disagree: DRY against KISS

Open `src/server/reactions.ts`. `setLike` and `setRepost` look almost the same. DRY seems to say "merge them".
It would look like this:

```ts
// Not in the project: the merged version
async function setReaction(table: "like" | "repost", kind: "LIKE" | "REPOST", allowReplies: boolean, ...)
```

We kept two functions. **KISS won**, for two reasons:

1. They already differ. A reply can be liked but not reposted. The merged function needs a flag for it, and then another flag
   for the next difference.
2. They change for different reasons. If reposts get a comment one day, likes should not notice.

What they **do** share as knowledge has one home: `notify` and `withdraw` in `src/server/notifications.ts` hold the rule "never
notify people about their own actions". The price of our choice is real: a change to both must be made twice. With two short
functions side by side, that is cheap. With five, we would think again.

---

## 10. Auth and animation

### How auth works

1. The sign-up form (`src/components/auth/sign-up-form.tsx`) sends the data to `/api/auth/...`, which Better Auth answers.
2. A hook in `src/server/auth.ts` checks the name and handle with the same Zod rules, whatever sent the request.
3. Better Auth hashes the password. The real one is never stored. It creates a `Session` row and puts its token in an
   `httpOnly` cookie, which scripts in the page cannot read.
4. On each request `getUser` in `src/server/session.ts` reads the cookie and looks up the session.

```ts
export async function requireUser() {
  return (await getUser()) ?? redirect("/sign-in");
}
```

**Every private page and every action calls it.** Checking only in the layout is a known trap: Next.js does not run a layout again
when you move between its pages, and server actions do not run it at all. `cache` from React keeps this cheap, with one lookup per request.

**Being signed in is not enough.** You also need the right to do *this*. Deleting puts the owner in the query itself (`src/server/posts.ts`):

```ts
const { count } = await db.post.deleteMany({ where: { id, authorId: userId } });
```

If the post is not yours, nothing matches and nothing is deleted. Hiding the button is only good manners.

**Other safety choices**

- **Post text is never HTML.** `tokenize` cuts it into text, hashtags and mentions, and React shows each part as text.
  A `<script>` in a post is just those characters.
- **Uploads are judged by content.** `src/lib/image-type.ts` reads the first bytes, because a file name can lie. SVG is refused
  since it can carry scripts. Then sharp re-encodes the picture, and the server invents the file name.
- **Photos need a session too**, and `/media/...` accepts only names the server could have made, so `../../.env` gets nowhere.

### How GSAP is used

| Where | What moves |
| --- | --- |
| `src/hooks/motion.ts` | `useEntrance`: elements with `data-enter` rise into place in a stagger. New rows from "load more" animate, old ones do not. |
| `src/components/ui/dialog.tsx` | A sheet from the bottom on phones, a small rise on larger screens. |
| `src/components/post/like-button.tsx` | The heart pops and an eight-point star opens around it. |
| `src/components/ui/count-up.tsx` | Follower numbers count up. |

The logo moves with plain CSS (`.mark` in `src/app/globals.css`). On the welcome page the seats gather one by one, and your seat
slides in when the form is complete: `:has(form:valid)` knows that without any script. The same seat fills in the message after you post.

Three rules:

- **Clean up.** `useGSAP` undoes its animations when the component leaves the page. Animations started later, by a click, are wrapped
  in `contextSafe` so they are cleaned up too. Without this, GSAP would keep moving elements that no longer exist.
- **Never hide content.** Entrances start at 40% opacity, not 0. The HTML from the server is visible before any script runs. If the
  scripts fail to load, you can still read everything.
- **Respect the user.** `motionAllowed()` checks `prefers-reduced-motion`. If the user asked for less motion, nothing moves.

---

## 11. How it was built

1. **Read the design to the end.** The prototype was one HTML file with fake data in a script. The data showed which tables were
   needed: posts, a tree of replies, follows, notifications with a type.
2. **Data model first.** Most later decisions follow from it. The big one was "a reply is a post".
3. **Pure rules and their tests.** Cursors, hashtags, threads, grouping of notifications. They need no database, so they were quick
   to get right.
4. **Data access, auth, then actions.** The app was complete before it had a single button.
5. **Seed.** The people and posts of the design, plus 60 members who like and follow. The demo people are created through
   the real sign-up, so the seed tests that path too.
6. **Interface.** First the shell, then the feed, the thread and the composer. The "interactive prototype" bar of the design was left
   out: the layout now responds to the real screen size.
7. **Try to break it.** A script used a real browser to sign up, post, like, reply, follow and delete. It also sent requests a normal user
   would not: a forged delete, an SVG renamed to `.png`, a like sent six times at once.

**What the last step found**

- Answering a comment with many replies hid your own new reply behind "Show 2 more". Now your own reply shows at once.
- The composer put the focus on *Cancel* instead of the text box, because React's `autoFocus` runs before the dialog opens.

**Trade-offs**

| Decision | Gained | Paid |
| --- | --- | --- |
| "Load more" uses server actions, not API routes | Typed calls, no extra endpoints | Actions from one tab run one after another, so a like can wait for a page to load |
| `refresh()` after each like | Every number on the page is right | A few extra queries per like |
| Likes are grouped when they are read | One simple row per event | The browser does a little work |
| Two reply levels | Easy to read on a phone | Long debates become flat |
| Slightly darker grey text than the design | Easier to read, better contrast | A small difference from the design |

---

## 12. Exercises

From easy to hard. Run `npm test` and `npm run typecheck` after each one.

1. **Change a limit.** Allow 6 photos of 1 MB each. Start in `src/lib/limits.ts`. *Hint:* one more file must grow with it. The comment in
   `next.config.ts` tells you why.
2. **A ninth avatar.** Add a tile in `src/lib/avatars.ts`. How many other files did you have to change? Which principle is that?
3. **A "Likes" tab** on profiles, with the posts that person liked. *Hint:* add a kind to `feedSchema` in `src/lib/schemas.ts` and follow the
   TypeScript errors. The list is sorted by when the post was written. What would it take to sort by when it was liked?
4. **Followers page.** Make the numbers on a profile open a list of people at `/u/[handle]/followers`. *Hint:* write
   `listFollowers(viewerId, handle, cursor)` in `src/server/people.ts`, and reuse `usePagedList` and `PersonRow`.
5. **"Omar and 2 others passed this on".** Read `listFollowing` in `src/server/posts.ts`: it keeps only the first person who brought you a post.
   *Hint:* count the arrivals per post, but keep sorting by the first one. What would happen to the cursor if you sorted by the last one?
6. **Cloud photos.** Write `s3Storage()` next to `diskStorage` and `remoteStorage` in `src/server/storage.ts`. If you must change any other file in `src/server/`,
   ask yourself what the interface is missing.
