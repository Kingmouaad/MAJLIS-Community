import Form from "next/form";
import { Icon } from "@/components/ui/icon";

export function SearchBox({ defaultValue }: { defaultValue?: string }) {
  return (
    <Form action="/search" role="search" className="flex items-center gap-2.5 border border-line bg-surface px-3.5 py-2.5 focus-within:border-accent">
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
        className="w-full bg-transparent text-sm outline-none placeholder:text-muted"
      />
    </Form>
  );
}
