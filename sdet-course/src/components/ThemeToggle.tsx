"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Button } from "./ui/Button";

export function ThemeToggle() {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => setMounted(true), []);

  const current = mounted ? (theme === "system" ? resolvedTheme : theme) : "dark";
  const next = current === "dark" ? "light" : "dark";

  return (
    <Button
      variant="outline"
      size="sm"
      data-testid="theme-toggle"
      aria-label={`Switch to ${next} mode`}
      onClick={() => setTheme(next)}
    >
      {current === "dark" ? "Light" : "Dark"} mode
    </Button>
  );
}
