import { notFound } from "next/navigation";
import Link from "next/link";
import { getLesson, getModuleBySlug, modules } from "@/content/modules";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { LessonSection } from "@/components/LessonSection";

export function generateStaticParams() {
  return modules.flatMap((m) =>
    m.lessons.map((l) => ({ moduleSlug: m.slug, lessonSlug: l.slug })),
  );
}

export function generateMetadata({
  params,
}: {
  params: { moduleSlug: string; lessonSlug: string };
}) {
  const data = getLesson(params.moduleSlug, params.lessonSlug);
  return { title: data ? `${data.lesson.title} · ${data.module.title}` : "Lesson" };
}

export default function LessonPage({
  params,
}: {
  params: { moduleSlug: string; lessonSlug: string };
}) {
  const data = getLesson(params.moduleSlug, params.lessonSlug);
  if (!data) notFound();
  const { module: mod, lesson } = data;

  const idx = mod.lessons.findIndex((l) => l.slug === lesson.slug);
  const prev = mod.lessons[idx - 1];
  const next = mod.lessons[idx + 1];

  return (
    <article className="container py-12" data-testid="lesson-page">
      <Link
        href={`/modules/${mod.slug}`}
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        ← {mod.title}
      </Link>
      <div className="mt-4 flex items-center gap-3">
        <Badge variant="muted">Module {mod.number}</Badge>
        <span className="text-xs text-muted-foreground">{lesson.minutes} min read</span>
      </div>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight" data-testid="lesson-title">
        {lesson.title}
      </h1>
      <p className="mt-2 max-w-3xl text-lg text-muted-foreground">{lesson.summary}</p>

      {lesson.firstPrinciples && (
        <LessonSection title="First-principles explanation">
          <p>{lesson.firstPrinciples}</p>
        </LessonSection>
      )}
      {lesson.simpleExample && (
        <LessonSection title="Simple example">
          <p>{lesson.simpleExample}</p>
        </LessonSection>
      )}
      {lesson.tradingExample && (
        <LessonSection title="Trading-system example">
          <p>{lesson.tradingExample}</p>
        </LessonSection>
      )}
      {lesson.qaAngle && (
        <LessonSection title="QA / SDET risk angle">
          <p>{lesson.qaAngle}</p>
        </LessonSection>
      )}
      {lesson.commonBugs.length > 0 && (
        <LessonSection title="Common bugs">
          <ul>
            {lesson.commonBugs.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </LessonSection>
      )}
      {lesson.howToTest.length > 0 && (
        <LessonSection title="How to test">
          <ul>
            {lesson.howToTest.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </LessonSection>
      )}
      {lesson.interviewAnswer && (
        <LessonSection title="Interview-ready answer">
          <Card>
            <CardContent className="pt-6">
              <p className="italic text-foreground/90">{lesson.interviewAnswer}</p>
            </CardContent>
          </Card>
        </LessonSection>
      )}
      {lesson.exercise.prompt && (
        <LessonSection title="Practice exercise">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Exercise</CardTitle>
              <CardDescription>{lesson.exercise.prompt}</CardDescription>
            </CardHeader>
            {lesson.exercise.hint ? (
              <CardContent className="text-sm text-muted-foreground">
                <strong className="font-medium text-foreground/80">Hint: </strong>
                {lesson.exercise.hint}
              </CardContent>
            ) : null}
          </Card>
        </LessonSection>
      )}

      <nav className="mt-12 flex items-center justify-between border-t border-border pt-6 text-sm">
        {prev ? (
          <Link
            href={`/modules/${mod.slug}/${prev.slug}`}
            className="text-muted-foreground hover:text-foreground"
            data-testid="lesson-prev"
          >
            ← {prev.title}
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            href={`/modules/${mod.slug}/${next.slug}`}
            className="text-muted-foreground hover:text-foreground"
            data-testid="lesson-next"
          >
            {next.title} →
          </Link>
        ) : (
          <Link
            href={`/modules/${mod.slug}`}
            className="text-muted-foreground hover:text-foreground"
          >
            Module index →
          </Link>
        )}
      </nav>
    </article>
  );
}
