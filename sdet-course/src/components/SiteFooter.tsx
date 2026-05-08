export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="container flex flex-col items-start justify-between gap-3 py-6 text-sm text-muted-foreground md:flex-row md:items-center">
        <p>Exchange SDET — a course for senior testers preparing for crypto-derivatives engineering.</p>
        <p className="font-mono text-xs">v0.1.0 · local-first</p>
      </div>
    </footer>
  );
}
