import type { Metadata } from "next";
import { cookies } from "next/headers";
import { THEME_COOKIE } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "MAJLIS", template: "%s · MAJLIS" },
  description: "A quiet place to gather.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // The server knows the theme before it sends the first byte, so there is no flash.
  const theme = (await cookies()).get(THEME_COOKIE)?.value === "dark" ? "dark" : "light";
  return (
    <html lang="en" data-theme={theme}>
      <body>{children}</body>
    </html>
  );
}
