export interface LessonExercise {
  prompt: string;
  hint?: string;
}

export interface Lesson {
  slug: string;
  title: string;
  summary: string;
  /** Estimated time in minutes. */
  minutes: number;
  /** First-principles explanation. */
  firstPrinciples: string;
  /** Plain, non-finance example. */
  simpleExample: string;
  /** How this concept appears inside an exchange. */
  tradingExample: string;
  /** SDET / risk angle: what can go wrong, what to defend. */
  qaAngle: string;
  /** Concrete bugs seen in real systems. */
  commonBugs: string[];
  /** Concrete strategies to test the concept. */
  howToTest: string[];
  /** Polished interview-ready answer. */
  interviewAnswer: string;
  /** Practice exercise to do after reading. */
  exercise: LessonExercise;
  /** Optional related glossary keys. */
  glossary?: string[];
}

export interface Module {
  slug: string;
  number: number;
  title: string;
  tagline: string;
  description: string;
  outcomes: string[];
  lessons: Lesson[];
}

export interface GlossaryEntry {
  term: string;
  definition: string;
  category: string;
}

export interface InterviewQuestion {
  id: string;
  category:
    | "Recruiter"
    | "Behavioural"
    | "System Design"
    | "Test Strategy"
    | "Trading"
    | "Crypto"
    | "Reliability"
    | "Why";
  difficulty: "Warm-up" | "Core" | "Stretch";
  question: string;
  starterAnswer: string;
  followUps?: string[];
}
