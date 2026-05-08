import { describe, it, expect } from "vitest";
import { modules, totalLessonCount, getLesson } from "@/content/modules";
import { glossary } from "@/content/glossary";
import { interviewBank } from "@/content/interviewBank";

describe("content", () => {
  it("includes all 13 modules in order", () => {
    expect(modules).toHaveLength(13);
    modules.forEach((m, i) => expect(m.number).toBe(i));
  });

  it("module slugs are unique", () => {
    const slugs = modules.map((m) => m.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("lesson slugs are unique within each module", () => {
    for (const mod of modules) {
      const slugs = mod.lessons.map((l) => l.slug);
      expect(new Set(slugs).size).toBe(slugs.length);
    }
  });

  it("every lesson has the required structured content", () => {
    const issues: string[] = [];
    for (const mod of modules) {
      for (const l of mod.lessons) {
        const where = `${mod.slug}/${l.slug}`;
        if (!l.title) issues.push(`${where}: missing title`);
        if (l.summary.length <= 20) issues.push(`${where}: summary too short (${l.summary.length})`);
        if (l.firstPrinciples.length <= 30)
          issues.push(`${where}: firstPrinciples too short (${l.firstPrinciples.length})`);
        if (l.simpleExample.length <= 20)
          issues.push(`${where}: simpleExample too short (${l.simpleExample.length})`);
        if (l.tradingExample.length <= 20)
          issues.push(`${where}: tradingExample too short (${l.tradingExample.length})`);
        if (l.qaAngle.length <= 20) issues.push(`${where}: qaAngle too short (${l.qaAngle.length})`);
        if (l.commonBugs.length === 0) issues.push(`${where}: no commonBugs`);
        if (l.howToTest.length === 0) issues.push(`${where}: no howToTest`);
        if (l.interviewAnswer.length <= 30)
          issues.push(`${where}: interviewAnswer too short (${l.interviewAnswer.length})`);
        if (l.exercise.prompt.length <= 20)
          issues.push(`${where}: exercise.prompt too short (${l.exercise.prompt.length})`);
        if (l.minutes <= 0) issues.push(`${where}: minutes <= 0`);
      }
    }
    expect(issues, issues.join("\n")).toEqual([]);
  });

  it("counts lessons", () => {
    expect(totalLessonCount()).toBeGreaterThan(100);
  });

  it("getLesson resolves a known lesson", () => {
    const data = getLesson("trading-first-principles", "what-is-a-market");
    expect(data).toBeDefined();
    expect(data!.lesson.title).toMatch(/Market/);
  });

  it("glossary terms are unique", () => {
    const terms = glossary.map((g) => g.term);
    expect(new Set(terms).size).toBe(terms.length);
  });

  it("interview bank ids are unique", () => {
    const ids = interviewBank.map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("interview bank covers core categories", () => {
    const cats = new Set(interviewBank.map((q) => q.category));
    for (const c of ["Recruiter", "Behavioural", "System Design", "Test Strategy", "Why"]) {
      expect(cats.has(c as never)).toBe(true);
    }
  });
});
