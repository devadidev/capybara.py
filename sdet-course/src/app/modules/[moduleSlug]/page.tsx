import { notFound } from "next/navigation";
import Link from "next/link";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { getModuleBySlug, modules } from "@/content/modules";

export function generateStaticParams() {
  return modules.map((m) => ({ moduleSlug: m.slug }));
}

export function generateMetadata({ params }: { params: { moduleSlug: string } }) {
  const mod = getModuleBySlug(params.moduleSlug);
  return { title: mod ? `${mod.title} · Exchange SDET` : "Module · Exchange SDET" };
}

export default function ModulePage({ params }: { params: { moduleSlug: string } }) {
  const mod = getModuleBySlug(params.moduleSlug);
  if (!mod) notFound();

  return (
    <div className="container py-12" data-testid="module-page">
      <Link href="/modules" className="text-sm text-muted-foreground hover:text-foreground">
        ← All modules
      </Link>
      <div className="mt-4 flex items-center gap-3">
        <Badge variant="muted">Module {mod.number}</Badge>
        <span className="text-xs text-muted-foreground">
          {mod.lessons.length} lessons · {mod.lessons.reduce((a, l) => a + l.minutes, 0)} min
        </span>
      </div>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight">{mod.title}</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">{mod.tagline}</p>
      <p className="mt-4 max-w-2xl">{mod.description}</p>

      <section className="mt-8">
        <h2 className="text-lg font-semibold tracking-tight">Outcomes</h2>
        <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
          {mod.outcomes.map((o) => (
            <li key={o}>› {o}</li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="text-lg font-semibold tracking-tight">Lessons</h2>
        <div className="mt-4 grid gap-3 md:grid-cols-2">
          {mod.lessons.map((l, i) => (
            <Link
              key={l.slug}
              href={`/modules/${mod.slug}/${l.slug}`}
              data-testid={`lesson-link-${l.slug}`}
              className="block rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <Card className="h-full transition-colors hover:border-primary">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">{i + 1}</Badge>
                    <span className="text-xs text-muted-foreground">{l.minutes} min</span>
                  </div>
                  <CardTitle className="mt-1 text-base">{l.title}</CardTitle>
                  <CardDescription>{l.summary}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
