import type { Module } from "../types";
import { moduleRoleOrientation } from "./00-role-orientation";
import { moduleTradingFirstPrinciples } from "./01-trading-first-principles";
import { moduleCryptoDerivatives } from "./02-crypto-derivatives";
import { moduleExchangeArchitecture } from "./03-exchange-architecture";
import { moduleMatchingEngine } from "./04-matching-engine";
import { moduleApiWebSocketTesting } from "./05-api-websocket-testing";
import { moduleMarginRiskLiquidation } from "./06-margin-risk-liquidation";
import { moduleOnchainValidation } from "./07-onchain-validation";
import { moduleAutomationFramework } from "./08-automation-framework";
import { modulePerformanceLoad } from "./09-performance-load";
import { moduleObservabilityIncident } from "./10-observability-incident";
import { moduleSecurityPrivacy } from "./11-security-privacy";
import { moduleInterviewMastery } from "./12-interview-mastery";

export const modules: Module[] = [
  moduleRoleOrientation,
  moduleTradingFirstPrinciples,
  moduleCryptoDerivatives,
  moduleExchangeArchitecture,
  moduleMatchingEngine,
  moduleApiWebSocketTesting,
  moduleMarginRiskLiquidation,
  moduleOnchainValidation,
  moduleAutomationFramework,
  modulePerformanceLoad,
  moduleObservabilityIncident,
  moduleSecurityPrivacy,
  moduleInterviewMastery,
];

export function getModuleBySlug(slug: string): Module | undefined {
  return modules.find((m) => m.slug === slug);
}

export function getLesson(moduleSlug: string, lessonSlug: string) {
  const mod = getModuleBySlug(moduleSlug);
  if (!mod) return undefined;
  const lesson = mod.lessons.find((l) => l.slug === lessonSlug);
  if (!lesson) return undefined;
  return { module: mod, lesson };
}

export function totalLessonCount(): number {
  return modules.reduce((acc, m) => acc + m.lessons.length, 0);
}

export function totalMinutes(): number {
  return modules.reduce(
    (acc, m) => acc + m.lessons.reduce((a, l) => a + l.minutes, 0),
    0,
  );
}
