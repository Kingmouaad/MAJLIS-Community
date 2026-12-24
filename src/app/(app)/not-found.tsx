import Link from "next/link";
import { Empty } from "@/components/ui/empty";

export default function NotFound() {
  return (
    <Empty title="Nobody is sitting here">
      <p>This post or person does not exist, or is gone.</p>
      <Link href="/" className="btn btn-primary mt-4">Go home</Link>
    </Empty>
  );
}
