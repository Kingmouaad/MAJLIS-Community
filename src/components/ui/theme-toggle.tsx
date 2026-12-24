"use client";

import { THEME_COOKIE } from "@/lib/theme";
import { Icon } from "./icon";

export function ThemeToggle({ className = "" }: { className?: string }) {
  function toggle() {
    const root = document.documentElement;
    const theme = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = theme;
    // A cookie, not localStorage: the server can read it for the next page load.
    document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=31536000; samesite=lax`;
  }
  // Both labels are in the HTML and CSS shows the right one, so there is no state to keep in step.
  return (
    <button type="button" onClick={toggle} className={`btn btn-secondary ${className}`}>
      <Icon name="sun" size={15} />
      <span className="dark:hidden">Dark</span>
      <span className="hidden dark:inline">Light</span>
      <span className="sr-only">theme</span>
    </button>
  );
}
