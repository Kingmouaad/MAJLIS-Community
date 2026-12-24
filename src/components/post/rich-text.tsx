import Link from "next/link";
import { tokenize } from "@/lib/text";

export function RichText({ body, className }: { body: string; className: string }) {
  return (
    <p className={`whitespace-pre-wrap break-words ${className}`}>
      {tokenize(body).map((token, i) => {
        if (token.kind === "text") return token.text;
        const href =
          token.kind === "hashtag" ? `/search?q=${encodeURIComponent(token.text)}` : `/u/${token.handle}`;
        return (
          <Link key={i} href={href} className="text-accent hover:underline">
            {token.text}
          </Link>
        );
      })}
    </p>
  );
}
