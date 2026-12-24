// Post text is data, never HTML. We cut it into tokens and React renders each one,
// so a "<script>" in a post is shown as those characters and nothing more.

export type Token =
  | { kind: "text"; text: string }
  | { kind: "hashtag"; text: string; tag: string }
  | { kind: "mention"; text: string; handle: string };

// A "#" or "@" in the middle of a word (an email address, a URL) does not count.
const TOKEN =
  /(?<![\p{L}\p{N}_@#./])(?:#([\p{L}\p{N}_]{2,50})|@([a-z0-9](?:[a-z0-9._]{1,18}[a-z0-9])))(?![\p{L}\p{N}_])/giu;

export function tokenize(body: string): Token[] {
  const tokens: Token[] = [];
  let end = 0;
  for (const match of body.matchAll(TOKEN)) {
    if (match.index > end) tokens.push({ kind: "text", text: body.slice(end, match.index) });
    const [text, tag, handle] = match;
    tokens.push(
      tag ? { kind: "hashtag", text, tag } : { kind: "mention", text, handle: handle.toLowerCase() },
    );
    end = match.index + text.length;
  }
  if (end < body.length) tokens.push({ kind: "text", text: body.slice(end) });
  return tokens;
}

/** Unique hashtags, keyed in lower case so #Sabr and #sabr are one topic. */
export function hashtagsIn(body: string): { name: string; label: string }[] {
  const byName = new Map<string, string>();
  for (const token of tokenize(body)) {
    if (token.kind === "hashtag" && !byName.has(token.tag.toLowerCase())) {
      byName.set(token.tag.toLowerCase(), token.tag);
    }
  }
  return [...byName].map(([name, label]) => ({ name, label }));
}

export function mentionsIn(body: string): string[] {
  const handles = tokenize(body).flatMap((token) => (token.kind === "mention" ? token.handle : []));
  return [...new Set(handles)];
}
