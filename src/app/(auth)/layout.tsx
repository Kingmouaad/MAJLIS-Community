import { redirect } from "next/navigation";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { getUser } from "@/server/session";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  if (await getUser()) redirect("/");
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <header className="flex flex-col justify-between gap-6 border-b-2 border-line bg-surface p-6 md:w-[46%] md:border-b-0 md:border-r-2 md:p-12">
        <ThemeToggle className="self-start" />
        <div>
          <h1 className="text-[clamp(48px,9vw,120px)] leading-[0.9] tracking-[-0.04em] text-accent">MAJLIS</h1>
          <p className="mt-3 text-lg md:text-2xl">A quiet place to gather.</p>
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center p-6 md:p-12">{children}</main>
    </div>
  );
}
