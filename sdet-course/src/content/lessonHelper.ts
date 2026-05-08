import type { Lesson } from "./types";

type LessonInput = {
  slug: string;
  title: string;
  summary: string;
  minutes?: number;
  firstPrinciples?: string;
  simpleExample?: string;
  tradingExample?: string;
  qaAngle?: string;
  commonBugs?: string[];
  howToTest?: string[];
  interviewAnswer?: string;
  exercise?: { prompt: string; hint?: string };
  glossary?: string[];
};

export function lesson(input: LessonInput): Lesson {
  return {
    slug: input.slug,
    title: input.title,
    summary: input.summary,
    minutes: input.minutes ?? 7,
    firstPrinciples: input.firstPrinciples ?? "",
    simpleExample: input.simpleExample ?? "",
    tradingExample: input.tradingExample ?? "",
    qaAngle: input.qaAngle ?? "",
    commonBugs: input.commonBugs ?? [],
    howToTest: input.howToTest ?? [],
    interviewAnswer: input.interviewAnswer ?? "",
    exercise: input.exercise ?? { prompt: "" },
    glossary: input.glossary,
  };
}
