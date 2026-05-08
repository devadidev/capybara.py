import type { Module } from "../types";

export const moduleRoleOrientation: Module = {
  slug: "role-orientation",
  number: 0,
  title: "Role Orientation",
  tagline: "What a Principal SDET actually owns at a crypto derivatives exchange.",
  description:
    "Frame quality engineering as risk engineering. Distinguish testers, automation engineers, SDETs, and quality engineers, and learn how to position yourself for Paradex-style roles where every defect can move money.",
  outcomes: [
    "Articulate quality as risk engineering, not test execution.",
    "Map your background to the language of a derivatives exchange.",
    "Decide what a Principal SDET should and should not own.",
  ],
  lessons: [
    {
      slug: "what-a-principal-sdet-does",
      title: "What a Principal SDET Does at a Crypto Exchange",
      summary:
        "A Principal SDET is the technical owner of release confidence: they decide what risk a release carries and how it is defended.",
      minutes: 12,
      firstPrinciples:
        "A Principal SDET is the highest-leverage quality engineer in the company. They are accountable for the question: 'If we ship this, what could go wrong, how likely is it, and how badly does it hurt customers?' They turn that answer into testable contracts, automation, and operational guardrails. They write code, design systems, and run experiments. They do not write tickets all day.",
      simpleExample:
        "Imagine an aircraft hangar. A pilot flies, a mechanic fixes, but the test pilot deliberately stresses the airframe at the edges of its envelope before any passenger ever boards. The Principal SDET is that test pilot for software.",
      tradingExample:
        "At a derivatives exchange, the Principal SDET reviews a change to the liquidation engine, designs a property-based test that asserts 'no user can ever be liquidated above their actual liquidation price', integrates it into CI, and instruments production with a metric that fires if the invariant ever breaks. They also write the rollback plan.",
      qaAngle:
        "Risk first. Tests are an artifact of a risk model, not the goal. The Principal SDET continually asks: which invariants must always hold, where is my test coverage today, and which gaps would cost the firm millions?",
      commonBugs: [
        "Treating Principal SDET as 'lead manual tester'.",
        "Owning automation but not release decisions.",
        "Owning release decisions but having no production telemetry.",
      ],
      howToTest: [
        "Audit your last release: list the top three risks and how each was defended.",
        "Mark which defenses are pre-prod, which are runtime, which are organisational.",
        "Find one risk with no defense and design one this week.",
      ],
      interviewAnswer:
        "I see Principal SDET as the technical owner of release confidence. I quantify risk before tests, design defenses across pre-prod, runtime, and process, and ship code that makes those defenses durable. On a matching engine I would own the invariants, the property-based suite that proves them, the chaos rig that tries to break them, and the dashboards that page if production drifts.",
      exercise: {
        prompt:
          "List the top five invariants of a perpetual futures exchange that, if violated, would force a public statement. Mark which ones you can express as automated tests today.",
        hint: "Examples: 'no user is liquidated above their liquidation price', 'mark price never trails index by more than X bps for more than Y seconds'.",
      },
      glossary: ["invariant", "liquidation", "release-confidence"],
    },
    {
      slug: "qa-as-risk-engineering",
      title: "QA as Risk Engineering",
      summary:
        "Replace 'find the bug' with 'reduce the cost of unknowns'. Risk = probability × blast radius × time-to-detect.",
      minutes: 10,
      firstPrinciples:
        "Quality engineering is risk engineering applied to software. Risk has three components: probability (how likely is this failure?), blast radius (how many customers/dollars does it touch?), and time-to-detect (how long before we notice?). Your job is to attack the largest term first.",
      simpleExample:
        "Two restaurants serve the same dish. One tastes the soup before serving every plate (slow, costly). The other has a sensor that detects spoilage in the pot in milliseconds (cheap, fast). Both reduce the same risk; the second has a better risk model.",
      tradingExample:
        "A funding rate calculation bug has medium probability, huge blast radius (every perpetuals account), and slow time-to-detect (off by 0.001% per hour, only visible at end of day). A correct response is not 'add more manual tests' but 'add a continuous reconciliation job that compares funding paid vs funding owed and pages on drift'.",
      qaAngle:
        "Reframe every quality conversation around the risk triangle. If a stakeholder asks 'is this tested?', answer 'here is the risk profile and the defenses we have'.",
      commonBugs: [
        "Spending equal effort on every feature regardless of blast radius.",
        "Optimising probability via tests while ignoring time-to-detect via observability.",
        "Reporting test counts as if they were a measure of risk.",
      ],
      howToTest: [
        "For each upcoming feature, write a one-line risk statement.",
        "Pick the dominant risk term and design at least one defense for it.",
        "Track defenses in your release checklist, not test counts.",
      ],
      interviewAnswer:
        "I think of QA as risk engineering. Every test, every dashboard, every gate has to attack a specific term in probability times blast radius times time-to-detect. On a derivatives exchange I bias hard toward shrinking blast radius and time-to-detect, because the probability of subtle correctness bugs in a matching or margin engine is rarely zero.",
      exercise: {
        prompt:
          "Take any feature you've shipped. Write one sentence each for probability, blast radius, and time-to-detect, then propose one new defense per term.",
      },
    },
    {
      slug: "tester-vs-sdet-vs-quality-engineer",
      title: "Tester vs Automation Engineer vs SDET vs Quality Engineer",
      summary:
        "Crisp definitions and the trap of treating them as synonyms when interviewing.",
      minutes: 9,
      firstPrinciples:
        "These titles describe different scopes. A tester executes test designs. An automation engineer codifies them. An SDET designs the framework, owns flake, and writes production-adjacent tooling. A quality engineer (or risk-focused leader) shapes process, observability, and release strategy across teams.",
      simpleExample:
        "Cooking analogy. The tester tastes. The automation engineer builds the tasting robot. The SDET designs the kitchen so tasting is fast, deterministic, and integrated into prep. The quality engineer redesigns the menu and supply chain so risky dishes never leave the kitchen.",
      tradingExample:
        "On a perpetuals platform: tester logs that liquidation fired late; automation engineer scripts a regression; SDET builds a deterministic replay harness driven by historic order flow; quality engineer adds a real-time invariant check and a release-gating canary.",
      qaAngle:
        "Hiring panels often use these titles loosely. Always ask what the role actually owns end-to-end before assuming.",
      commonBugs: [
        "Calling test execution 'SDET work' on a CV; senior interviewers see through it.",
        "Owning automation but not the framework; you'll be blocked by every flaky test.",
        "Calling yourself 'QE' but having no influence over process or production telemetry.",
      ],
      howToTest: [
        "List your last six months of work. Sort each task into one of these four buckets.",
        "If 80%+ is in one bucket, identify whether your title and your work agree.",
      ],
      interviewAnswer:
        "I describe myself as a Senior/Principal SDET because the centre of gravity of my work is framework design, deterministic replay tooling, and risk-based release strategy. I still write tests and pair with engineers, but my leverage comes from the systems that make tests trustworthy and production observable.",
      exercise: {
        prompt:
          "Write a one-paragraph answer to: 'How is your role different from a senior automation engineer?' aimed at a hiring manager.",
      },
    },
    {
      slug: "positioning-your-background",
      title: "Positioning Your Background for a Paradex-Style Role",
      summary:
        "Translate prior testing work into the vocabulary of an on-chain derivatives exchange.",
      minutes: 11,
      firstPrinciples:
        "Hiring managers look for evidence you can reason about money, latency, and adversaries. Your existing experience almost always maps. The job is to translate domain-neutral phrasing ('automated regression') into domain-specific value ('cut release-blocking matching engine regressions to zero').",
      simpleExample:
        "If you tested e-commerce checkout, you have already worked with money, idempotency, race conditions on inventory, and refund flows. Each maps to order placement, fills, and PnL settlement.",
      tradingExample:
        "Reframing examples: 'load tested an API at 5k rps' becomes 'designed a load profile that validates the order gateway under venue-burst conditions'; 'wrote contract tests' becomes 'codified the public REST/WS schemas as a versioned contract suite gating deploys'.",
      qaAngle:
        "Speak in invariants and risks, not features. Interviewers at exchanges want to hear that you think in money-impacting failure modes.",
      commonBugs: [
        "Listing tools without listing the risks they defended.",
        "Skipping the on-chain story; even a tiny ethers.js script makes you credible.",
        "Underselling adjacent domains like fintech or payments.",
      ],
      howToTest: [
        "Rewrite your CV bullets in the format 'Defended X risk via Y mechanism, measurable outcome Z'.",
        "Build a small public repo: a perpetual PnL calculator with property tests.",
        "Write a 200-word 'why crypto derivatives' answer and refine it weekly.",
      ],
      interviewAnswer:
        "My background is an exchange story told in different words. Whether I was protecting a checkout flow or a microservice mesh, I was protecting money in motion under contention. At Paradex I'd plug that mindset into a domain where the adversaries are sharper, the latencies tighter, and the audit trail is partly on-chain.",
      exercise: {
        prompt:
          "Pick three CV bullets and rewrite each in the 'Defended X risk via Y, measurable outcome Z' format.",
      },
    },
  ],
};
