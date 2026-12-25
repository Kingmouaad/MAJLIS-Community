import Link from "next/link";
import { Empty } from "@/components/ui/empty";
import { Mark } from "@/components/ui/mark";

export default function NotFound() {
  return (
    <Empty title="Nobody is sitting here" art={<Mark className="mx-auto mb-5 size-20 text-ink" />}>
      <p>This post or person does not exist, or is gone.</p>
      <Link href="/" className="btn btn-primary mt-4">Go home</Link>
    </Empty>
  );
}
