import type { Module } from "../types";
import { lesson } from "../lessonHelper";

export const moduleMarginRiskLiquidation: Module = {
  slug: "margin-risk-liquidation",
  number: 6,
  title: "Margin, Risk and Liquidation Testing",
  tagline: "Where the money actually moves. Test it like you'd test life support.",
  description:
    "Build a robust mental model for the math: equity, available balance, fees, funding, liquidation. Translate that into a test matrix and scenario generator that catches the slowest-moving, highest-impact bugs.",
  outcomes: [
    "Compute equity, margin and liquidation price from first principles.",
    "Design scenarios that stress the boundary between safe and bankrupt.",
    "Reconcile risk inputs against independent recomputation.",
  ],
  lessons: [
    lesson({
      slug: "account-equity",
      title: "Account Equity",
      summary: "What the account is worth at this instant.",
      firstPrinciples:
        "Equity = collateral + unrealised PnL − fees − funding accrued. Equity is the input to every risk decision.",
      simpleExample: "Net worth: assets minus liabilities at any given moment.",
      tradingExample: "Equity drops in real time as mark price moves against an open position.",
      qaAngle: "Reconcile equity against an independent recomputation continuously.",
      commonBugs: ["Equity excludes pending funding.", "Equity uses last trade not mark price."],
      howToTest: ["Recompute equity in a separate pipeline.", "Property: equity = sum(components)."],
      interviewAnswer:
        "I require equity to be a pure function of declared inputs and I run a continuous reconciliation against an independent computation.",
      exercise: { prompt: "Write the equity formula for an account holding 2 perp positions with funding accrued." },
    }),
    lesson({
      slug: "available-balance",
      title: "Available Balance",
      summary: "What the user can withdraw or use to open new positions.",
      firstPrinciples:
        "Available = equity − margin held by open positions − margin held by open orders.",
      simpleExample: "Bank checking 'available' vs 'pending' balance.",
      tradingExample: "Open orders reserve margin; cancelling them releases it.",
      qaAngle: "Race conditions between order changes and available balance updates.",
      commonBugs: ["Cancelled order doesn't release reserved margin.", "Order placed using available not yet refreshed."],
      howToTest: ["Test order cancel + place sequence under contention.", "Property: available + reserved = equity."],
      interviewAnswer:
        "Available is a derived figure that must be transactional with order operations. I test that under contention.",
      exercise: { prompt: "Define a transactional contract for available balance and order placement." },
    }),
    lesson({
      slug: "unrealised-vs-realised-pnl",
      title: "Unrealised vs Realised PnL",
      summary: "Two ledgers; both must always balance.",
      firstPrinciples: "Unrealised PnL is mark-to-market against open position; realised crystallises on close.",
      simpleExample: "Stock paper gains vs proceeds after sale.",
      tradingExample: "Closing half a position halves realised PnL accrual; the rest stays unrealised.",
      qaAngle: "Reconcile unrealised + realised + fees + funding against equity changes.",
      commonBugs: ["Realised PnL not adjusted for fees.", "Average entry recomputed wrongly on partial close."],
      howToTest: ["Reconcile across closes.", "Boundary tests on partial closes."],
      interviewAnswer:
        "I require a single canonical formula for both, run a continuous reconciliation, and gate any change with replay over historic flow.",
      exercise: { prompt: "Write the formula for realised PnL on a partial close after multiple entry fills." },
    }),
    lesson({
      slug: "fees",
      title: "Fees",
      summary: "Linear in fill size; deceptive in subtotal.",
      firstPrinciples:
        "Fees are computed per fill and applied to PnL. Maker, taker, VIP tier and rebate complicate the matrix.",
      simpleExample: "Tax on each transaction; aggregate equals sum of per-line tax.",
      tradingExample: "Maker rebate posted only after the fill clears settlement; reverted on rare bust trades.",
      qaAngle: "Reconcile fees per fill, per account, per market.",
      commonBugs: ["VIP tier change not retroactive.", "Rebates double-credited under reconnect."],
      howToTest: ["Replay fills and recompute fees.", "Property: total fees billed = sum(fills × rate)."],
      interviewAnswer:
        "Fees are a money-moving derived field. I keep the formula pure, fuzz it, and run a continuous reconciliation pipeline.",
      exercise: { prompt: "Define the fee model formula including VIP tiers and maker rebate." },
    }),
    lesson({
      slug: "funding",
      title: "Funding",
      summary: "Periodic, signed, and easy to compute wrong.",
      firstPrinciples: "Funding payment = position × mark × rate × time fraction; sign depends on side.",
      simpleExample: "A subscription that adjusts price each cycle based on demand.",
      tradingExample: "Funding settles every hour or every 8 hours; long pays short when perp > index.",
      qaAngle: "Reconcile per-account funding payments over time.",
      commonBugs: ["Sign error on UI vs engine.", "Time fraction off-by-second at boundary."],
      howToTest: ["Property: funding paid by longs = funding received by shorts per interval.", "Boundary timing tests."],
      interviewAnswer:
        "Funding is silent and continuous. I gate any change with replay and a full reconciliation across longs/shorts.",
      exercise: { prompt: "Design a reconciliation routine for funding payments across all accounts." },
    }),
    lesson({
      slug: "liquidation-price",
      title: "Liquidation Price",
      summary: "The mark at which equity hits maintenance margin.",
      firstPrinciples:
        "Liquidation price = entry ± (equity − maintenance margin) / position size. Function of leverage, fees and funding.",
      simpleExample: "Loan margin call price: lender's threshold for force-selling collateral.",
      tradingExample: "Displayed in the UI; must match engine's actual trigger to the tick.",
      qaAngle: "UI vs engine drift here is catastrophic.",
      commonBugs: ["Liquidation price displayed before fees deducted.", "Funding accrual not folded into liquidation price."],
      howToTest: ["Reconcile UI vs engine every event.", "Property: at liquidation price, equity = maintenance margin."],
      interviewAnswer:
        "Liquidation price is a public commitment. I require UI and engine to be derived from the same canonical function and test at every transition.",
      exercise: { prompt: "Write the liquidation price formula including fees and funding accrual." },
    }),
    lesson({
      slug: "partial-liquidation",
      title: "Partial Liquidation",
      summary: "Close enough size to bring the account back into health.",
      firstPrinciples:
        "Closing the entire position is wasteful and unfair. Modern engines close only enough to restore safety, plus a buffer.",
      simpleExample: "Selling some apples from a basket to pay the toll, not all of them.",
      tradingExample: "Engine closes 30% of the position to bring equity back above maintenance + buffer.",
      qaAngle: "Tests must verify: minimum close size, buffer respected, no over-close.",
      commonBugs: ["Over-closes due to slippage.", "Buffer set wrong; immediately liquidates again."],
      howToTest: ["Property: post-liquidation equity ≥ maintenance + buffer.", "Replay tests over historic flow."],
      interviewAnswer:
        "Partial liquidation is the most user-friendly invariant. I test it as a property over many shapes of stress.",
      exercise: { prompt: "Define the close-size algorithm for partial liquidation under portfolio margin." },
    }),
    lesson({
      slug: "portfolio-risk",
      title: "Portfolio Risk",
      summary: "Net risk across positions; correlations matter.",
      firstPrinciples:
        "Portfolio risk = aggregated risk across positions, with offsets recognised. Correlation models can over-recognise offsets.",
      simpleExample: "Hedge fund: long oil, short oil futures; net exposure small.",
      tradingExample: "Long BTC perp, short ETH perp; correlation typically positive but not 1.",
      qaAngle: "Stress test correlation breakdowns; defend against false offsets.",
      commonBugs: ["Correlation matrix updated rarely.", "Offset rules apply outside their stated scope."],
      howToTest: ["Stress tests assuming correlation goes to 1.", "Boundary tests at extreme prices."],
      interviewAnswer:
        "Portfolio margin is high-leverage but high-risk. I test correlation breakdowns explicitly and require independent shadow recomputation.",
      exercise: { prompt: "Design a stress test with correlation forced to 1 across BTC, ETH, SOL perps." },
    }),
    lesson({
      slug: "price-shock-scenarios",
      title: "Price Shock Scenarios",
      summary: "Sudden gaps; oracle outages; flash crashes.",
      firstPrinciples:
        "A price shock tests how quickly the system updates risk and the order it takes actions. Many bugs hide here.",
      simpleExample: "Power surge through an electrical grid: catastrophic if breakers don't trip in time.",
      tradingExample: "10% gap in BTC over one minute. Test: liquidations, mark price, insurance, ADL.",
      qaAngle: "Synthesise shocks; replay; assert SLOs.",
      commonBugs: ["Liquidation engine queues but doesn't act fast enough.", "Mark price clamp prevents necessary liquidation."],
      howToTest: ["Synthetic price shock generator + replay.", "Assert SLOs per shock magnitude."],
      interviewAnswer:
        "I'd build a shock generator parameterised by magnitude and shape, and run it continuously to pin down SLO regressions.",
      exercise: { prompt: "List five price-shock shapes and the expected behaviour of each engine." },
    }),
    lesson({
      slug: "oracle-failure",
      title: "Oracle Failure",
      summary: "When the external feed dies or lies.",
      firstPrinciples:
        "Oracle failure modes: missing, stale, divergent, malformed, replayed. Each has a documented fallback.",
      simpleExample: "Weather sensor on a plane fails; pilot has documented procedure for backup.",
      tradingExample: "Index price falls back to last good value with a maximum staleness window; if exceeded, suspend liquidations.",
      qaAngle: "Drill each failure mode with synthetic injections.",
      commonBugs: ["Stale oracle accepted indefinitely.", "Liquidations continue during oracle outage."],
      howToTest: ["Mock oracle service to inject each failure.", "Assert documented fallback."],
      interviewAnswer:
        "Oracle failure is the most likely catastrophic vector. I drill each documented failure mode and require explicit fallback policies.",
      exercise: { prompt: "Document the fallback policy under (stale, missing, divergent) oracle." },
    }),
    lesson({
      slug: "stale-price",
      title: "Stale Price",
      summary: "An apparently live feed delivering frozen values.",
      firstPrinciples: "Freshness assertions, heartbeats, and per-tick monotonic timestamp checks catch staleness.",
      simpleExample: "Deli scale stuck on a previous weight; new customers get wrong charges.",
      tradingExample: "Mark price stuck for 10 seconds during high volatility; risk decisions wrong.",
      qaAngle: "Inject staleness, assert detection within SLO.",
      commonBugs: ["Heartbeat alive but data frozen.", "Detection threshold too high."],
      howToTest: ["Inject silence in feed.", "Property: tick interval ≤ SLO."],
      interviewAnswer:
        "Stale price is one of the silent killers. I publish freshness metrics and gate liquidation on freshness invariants.",
      exercise: { prompt: "Define a freshness assertion plus alert threshold for the mark price feed." },
    }),
    lesson({
      slug: "race-user-close-vs-liquidation",
      title: "Race: User Close vs Liquidation",
      summary: "Two flows want to close the same position.",
      firstPrinciples:
        "The engine must accept exactly one. The other must reject cleanly with a deterministic reason. Audit must reflect this.",
      simpleExample: "Two cashiers trying to refund the same purchase: only one succeeds.",
      tradingExample: "User clicks close as liquidation fires; one wins, the other returns rejection.",
      qaAngle: "Replay race scenarios; assert deterministic outcome.",
      commonBugs: ["Both close events partially apply.", "Audit shows two close events for one position."],
      howToTest: ["Replay-driven race tests at the boundary.", "Property: at most one close event per position."],
      interviewAnswer:
        "I'd build a race-test rig that interleaves user closes with liquidations at the boundary and assert determinism in outputs.",
      exercise: { prompt: "Design six race scenarios at the user-close vs liquidation boundary." },
    }),
    lesson({
      slug: "test-matrix-and-scenario-generation",
      title: "Test Matrix and Scenario Generation",
      summary: "Cover the input space cheaply via systematic generation.",
      firstPrinciples:
        "Build axes: leverage, position direction, mark price path, oracle health, fees on/off. Generate combinations.",
      simpleExample: "Drug trial: cross-multiplying dose × age × condition for coverage.",
      tradingExample: "Generate 10k scenarios across (leverage × direction × shock magnitude × oracle state).",
      qaAngle: "Convert manual test cases into generator parameters; coverage explodes for free.",
      commonBugs: ["Generator skipped boundary values.", "Generator includes physically impossible inputs."],
      howToTest: ["Use property-test framework with biased generators.", "Shrink failures and add to regression."],
      interviewAnswer:
        "I think of test cases as samples from a generator. Whenever a manual test catches a bug, I lift it into the generator and the regression set.",
      exercise: { prompt: "Define a 5-axis scenario generator for liquidation testing." },
    }),
  ],
};
