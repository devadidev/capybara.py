import * as React from "react";
import { cn } from "@/lib/utils";

export function LessonSection({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("mt-8", className)}>
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <div className="mt-2 text-foreground/90 prose-tech">{children}</div>
    </section>
  );
}
