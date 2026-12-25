import { redirect } from "next/navigation";
import { Mark } from "@/components/ui/mark";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { getUser } from "@/server/session";

/** The room at night, in both themes: lamp in the middle, seven guests, and a seat that waits for you. */
export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  if (await getUser()) redirect("/");
  return (
    <div className="welcome flex min-h-dvh flex-col md:flex-row">
      <header className="room relative flex items-center gap-5 overflow-hidden bg-[#171312] px-6 py-5 text-[#f6f1ea] [--seat:#ff5638] md:w-[52%] md:flex-col md:items-start md:justify-between md:gap-8 md:p-10 lg:p-12">
        <div className="relative grid size-24 flex-none place-items-center md:m-auto md:size-[min(38vw,58vh)]">
          <span aria-hidden className="absolute -inset-1/3 bg-[radial-gradient(closest-side,#ffb347,#ffb34740_38%,transparent)]" />
          <Mark className="relative size-full" />
        </div>
        <div className="relative">
          <h1 className="text-[clamp(38px,7.4vw,112px)] leading-[0.9] tracking-[-0.045em]">MAJLIS</h1>
          <p className="mt-2 text-[15px] text-[#f6f1ea]/80 md:mt-4 md:text-2xl">A quiet place to gather.</p>
        </div>
      </header>
      <main className="relative flex flex-1 items-center justify-center p-6 md:p-12">
        <ThemeToggle className="absolute right-4 top-4 max-md:size-11 max-md:p-0 max-md:[&>span]:sr-only" />
        {children}
      </main>
    </div>
  );
}
