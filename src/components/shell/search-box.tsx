import Form from "next/form";
import { Icon } from "@/components/ui/icon";

export function SearchBox({ defaultValue }: { defaultValue?: string }) {
  return (
    <Form action="/search" role="search" className="flex items-center gap-2.5 min-h-11 border border-edge bg-surface px-3.5 focus-within:border-accent">
      <Icon name="search" size={17} className="flex-none text-muted" />
      <input
        // A new search replaces the text; typing never does.
        key={defaultValue}
        name="q"
        type="search"
        required
        maxLength={100}
        defaultValue={defaultValue}
        aria-label="Search MAJLIS"
        placeholder="Search MAJLIS"
        className="min-h-10 w-full bg-transparent text-base outline-none md:text-sm placeholder:text-muted"
      />
    </Form>
  );
}
