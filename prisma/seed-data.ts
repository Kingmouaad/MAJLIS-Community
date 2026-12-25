// The content of the design prototype, plus a few posts with hashtags so Trending has real counts.
// Likes and followers are scaled down (about 1:15 and 1:100), because here each one is a real row.

/** `portrait` and `file` are names in prisma/seed-images/. Ibrahim keeps his tile, like everybody who joins. */
export const PEOPLE = [
  { handle: "ibrahim.k", name: "Ibrahim K.", avatar: 0, bio: "Learning, unlearning, relearning. Notes to self, mostly.", joined: "2023-04-12", followers: 3 },
  { handle: "yusuf.a", name: "Yusuf Adeyemi", avatar: 1, portrait: "yusuf", bio: "Reverting to stillness. Fajr, secondhand books, long walks.", joined: "2023-03-08", followers: 18 },
  { handle: "aisharah", name: "Aisha Rahman", avatar: 2, portrait: "aisha", bio: "Reading Ghazali slowly. Mother of two. Consistency over intensity.", joined: "2022-06-21", followers: 56 },
  { handle: "bilal", name: "Bilal Osei", avatar: 3, portrait: "bilal", bio: "Software by day, seeking khushu by night. Ask me about tafsir podcasts.", joined: "2024-01-15", followers: 9 },
  { handle: "maryams", name: "Maryam Siddiqui", avatar: 4, portrait: "maryam", bio: "Seerah study circle host. Tea enthusiast. Questions welcome.", joined: "2021-09-03", followers: 31 },
  { handle: "ofarouk", name: "Omar Farouk", avatar: 5, portrait: "omar", bio: "Imam-in-training. Here to listen more than talk.", joined: "2023-02-17", followers: 25 },
  { handle: "khadijanur", name: "Khadija Nur", avatar: 6, portrait: "khadija", bio: "Calligrapher. The pen before the tongue.", joined: "2022-11-29", followers: 48 },
];

export const emailOf = (handle: string) => `${handle}@majlis.example`;

export const FOLLOWS = [
  ["ibrahim.k", "aisharah"],
  ["ibrahim.k", "ofarouk"],
  ["ibrahim.k", "maryams"],
  ["maryams", "ibrahim.k"],
  ["bilal", "aisharah"],
  ["bilal", "ofarouk"],
  ["yusuf.a", "maryams"],
  ["khadijanur", "aisharah"],
];

export const MEMBER_FIRST_NAMES = ["Amina", "Hamza", "Layla", "Idris", "Sumaya", "Tariq", "Noor", "Zayd", "Hafsa", "Musa"];
export const MEMBER_LAST_NAMES = ["Diallo", "Karim", "Yilmaz", "Hassan", "Malik", "Bakr"];

export type SeedPost = {
  author: string;
  minutesAgo: number;
  body: string;
  likes?: number;
  reposts?: number;
  /** Design people who liked or reposted it, before the crowd is added. */
  likedBy?: string[];
  repostedBy?: string[];
  /** Only on posts, not on replies. */
  photos?: { file: string; alt: string }[];
  replies?: SeedPost[];
};

const h = 60;
const d = 24 * h;

export const HASHTAGS = [
  { name: "khushu", label: "Khushu", category: "Worship" },
  { name: "seerahcircle", label: "SeerahCircle", category: "This week" },
  { name: "ramadanprep", label: "RamadanPrep", category: "Season" },
  { name: "sabr", label: "Sabr", category: "Reflection" },
];

export const POSTS: SeedPost[] = [
  {
    author: "yusuf.a", minutesAgo: 2 * h, likes: 9, reposts: 3,
    body: "Nobody tells you the hardest part of Fajr isn't waking up — it's the ten quiet minutes after, before the world gets loud. Sitting alone with your thoughts in that stillness. That quiet is the whole point.",
    photos: [{ file: "courtyard", alt: "Mosque courtyard at dawn, stone arches around a still pool" }],
    replies: [
      { author: "maryams", minutesAgo: 65, likes: 4, body: "The ten minutes after Fajr are sacred. I keep my phone in another room until the sun is fully up." },
      { author: "aisharah", minutesAgo: 70, likes: 2, likedBy: ["ibrahim.k"], body: "Saved. Needed this reminder today." },
    ],
  },
  {
    author: "aisharah", minutesAgo: 4 * h, likes: 16, reposts: 4, likedBy: ["ibrahim.k"],
    body: "Been sitting with Al-Ghazali this month. His image of the heart as a mirror — it doesn't rust from great sins alone, but from the small daily neglect — reframed how I think about worship. Consistency over intensity, every time.",
  },
  {
    author: "ibrahim.k", minutesAgo: 5 * h, likes: 6, likedBy: ["aisharah", "ofarouk", "khadijanur"],
    body: "The quiet after Fajr is the whole point. Sitting alone in the stillness.",
  },
  {
    author: "bilal", minutesAgo: 7 * h, likes: 3, reposts: 1,
    body: "How do you all keep khushu in salah when the mind is running through a to-do list? Genuinely asking — some days I finish and can't recall a word I recited. What actually helps you?",
    replies: [
      {
        author: "aisharah", minutesAgo: 6 * h, likes: 5,
        body: "Slow the takbir right down — I pause and actually feel the words 'Allahu akbar' before moving. It resets everything.",
        replies: [
          { author: "bilal", minutesAgo: 5 * h + 20, likes: 2, body: "Going to try this at Maghrib. Jazak Allah khair." },
          { author: "ofarouk", minutesAgo: 5 * h, likes: 3, likedBy: ["ibrahim.k"], body: "This is the sunnah way — deliberate, unhurried. Beautiful advice." },
        ],
      },
      {
        author: "ofarouk", minutesAgo: 6 * h + 20, likes: 8,
        body: "Understand what you're reciting. Learning the meaning of Al-Fatiha changed my entire salah.",
        replies: [
          { author: "maryams", minutesAgo: 5 * h + 30, likes: 4, body: "The meaning changes everything. Suddenly you are in a conversation, not a routine." },
          { author: "khadijanur", minutesAgo: 4 * h + 40, likes: 1, body: "Which translation would you recommend for a beginner?" },
          { author: "ofarouk", minutesAgo: 4 * h + 10, likes: 2, body: "Start with any clear one, then sit with a short tafsir alongside it." },
          { author: "yusuf.a", minutesAgo: 3 * h, likes: 1, body: "Plus one to this. Meaning first, speed never." },
        ],
      },
      { author: "khadijanur", minutesAgo: 6 * h + 40, likes: 4, body: "Pray as though it is your farewell prayer — the Prophet ﷺ advised this. It brings a stillness nothing else does." },
      {
        author: "ibrahim.k", minutesAgo: 6 * h + 50, likes: 5, likedBy: ["khadijanur"],
        body: "Pausing before each takbir. The meaning changes everything.",
        replies: [{ author: "bilal", minutesAgo: 1 * h, likes: 1, body: "This and the slow takbir. Trying both tonight." }],
      },
      { author: "yusuf.a", minutesAgo: 6 * h + 55, likes: 2, body: "For me it is understanding the words. The moment I knew what I was saying, the wandering slowed right down." },
    ],
  },
  {
    author: "maryams", minutesAgo: 9 * h, likes: 20, reposts: 6, repostedBy: ["ibrahim.k"],
    body: "Reminder: our Seerah study circle meets Thursday after Isha. We're on the year of sorrow this week — bring your questions, bring a friend. All welcome, no prior reading needed.",
    photos: [{ file: "study-circle", alt: "Floor cushions in a ring around a tray with tea, before the circle starts" }],
    replies: [{ author: "yusuf.a", minutesAgo: 8 * h, likes: 1, body: "Putting Thursday in my calendar now. Been meaning to join for months." }],
  },
  {
    author: "khadijanur", minutesAgo: 11 * h, likes: 59, reposts: 14, repostedBy: ["ofarouk"],
    body: "Spent the whole afternoon on a single letter. One nun, drawn forty times — the proportions still humble me every time.",
    photos: [{ file: "nun", alt: "Drawing of the letter nun in gold leaf, measured with diamond dots" }],
  },
  {
    author: "ofarouk", minutesAgo: 14 * h, likes: 34, reposts: 9, likedBy: ["ibrahim.k"],
    body: "The Prophet ﷺ said even a smile to your brother is charity. Small mercies count. Today's reminder to make someone's day one percent lighter.",
    replies: [{ author: "aisharah", minutesAgo: 13 * h, likes: 2, body: "This is such a gentle reminder. Bookmarking it for the hard mornings." }],
  },
  {
    author: "ibrahim.k", minutesAgo: 20 * h, likes: 2, repostedBy: ["ofarouk"],
    body: "Gratitude is a muscle. Been trying to name three a day.",
  },
  { author: "yusuf.a", minutesAgo: 1 * d + 1 * h, likes: 13, reposts: 4, body: "Finished 'The Sealed Nectar' on the train this morning. If you've never read a full seerah start to finish, start here. It quietly rewires how you read everything else.", photos: [{ file: "train-book", alt: "A closed green book on a man's knees, fields passing behind the train window" }] },
  { author: "aisharah", minutesAgo: 1 * d + 3 * h, likes: 28, reposts: 5, body: "Ramadan prep tip nobody mentions: batch-cook and freeze now. Future-you at 5pm on a fasting day will thank present-you. What's going in your freezer this year?" },
  {
    author: "maryams", minutesAgo: 1 * d + 8 * h, likes: 48, reposts: 13,
    body: "Last night's community iftar. Two hundred plates, zero leftovers, and more volunteers than we could use. This is what the deen looks like in practice.",
    photos: [
      { file: "iftar-tables", alt: "Long tables in a community hall, full of people eating together" },
      { file: "iftar-tray", alt: "Round metal tray with bowls of lentil soup, dates and samosas" },
    ],
  },
  { author: "bilal", minutesAgo: 2 * d + 1 * h, likes: 26, reposts: 3, body: "Alhamdulillah for small mercies: a parking spot, a green light, a text from an old friend. Gratitude is a muscle. Been trying to name three a day." },
  { author: "khadijanur", minutesAgo: 2 * d + 4 * h, likes: 17, reposts: 4, body: "The pen before the tongue — write the hard message before you say it. Draft, breathe, revise. Half my regrets would have died in the draft folder." },
  {
    author: "ofarouk", minutesAgo: 2 * d + 9 * h, likes: 40, reposts: 8,
    body: "Quiet Sunday reminder: your salah doesn't have to be perfect to be accepted. Show up broken. Show up distracted. Just show up.",
    photos: [{ file: "mosque-shoes", alt: "Everyday shoes on the shelf at a mosque entrance" }],
    replies: [{ author: "yusuf.a", minutesAgo: 1 * d, likes: 3, body: "as @ibrahim.k said — show up broken, show up distracted, just show up." }],
  },
  { author: "aisharah", minutesAgo: 3 * d, likes: 12, body: "Freezer inventory: lentil soup, samosas, two trays of kofta. #RamadanPrep", photos: [{ file: "freezer", alt: "Open freezer drawer with tubs of soup, bags of samosas and trays of kofta" }] },
  { author: "bilal", minutesAgo: 3 * d + 5 * h, likes: 7, body: "Phone in a drawer ten minutes before the adhan. Small change, big difference. #Khushu", photos: [{ file: "phone-drawer", alt: "A hand closing a wooden drawer with a switched-off phone and prayer beads in it" }] },
  { author: "maryams", minutesAgo: 4 * d, likes: 11, body: "Notes from this week are up on the board by the door. #SeerahCircle" },
  { author: "yusuf.a", minutesAgo: 4 * d + 7 * h, likes: 9, body: "Patience is not waiting. It is how you behave while you wait. #Sabr" },
  { author: "ofarouk", minutesAgo: 5 * d, likes: 15, body: "Sleep early this week and shift your mornings now, not on day one. #RamadanPrep" },
  { author: "khadijanur", minutesAgo: 5 * d + 6 * h, likes: 14, body: "One line, forty tries. The ink teaches #Sabr better than I can.", photos: [{ file: "reed-pens", alt: "Reed pens, an open ink pot and a stained cloth on a desk" }] },
  { author: "aisharah", minutesAgo: 6 * d, likes: 10, body: "Read the translation of what you will recite before you stand up. #Khushu" },
  { author: "yusuf.a", minutesAgo: 6 * d + 3 * h, likes: 6, body: "A page a day starting now, so the first week is not a shock. #RamadanPrep" },
  { author: "ofarouk", minutesAgo: 7 * d, likes: 8, body: "Lower your gaze to one spot and keep it there. #Khushu" },
  { author: "bilal", minutesAgo: 8 * d, likes: 5, body: "Meal plan spreadsheet is ready. Yes, I made formulas. #RamadanPrep" },
];
