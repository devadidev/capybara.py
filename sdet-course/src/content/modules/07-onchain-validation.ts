import type { Module } from "../types";
import { lesson } from "../lessonHelper";

export const moduleOnchainValidation: Module = {
  slug: "onchain-validation",
  number: 7,
  title: "Smart Contract and On-Chain Validation",
  tagline: "Where the off-chain ledger meets immutable truth.",
  description:
    "Build the on-chain mental model an exchange SDET needs: blockchains, L2s, wallets, deposits, withdrawals, contract events, finality, and how on-chain state must reconcile to off-chain books.",
  outcomes: [
    "Reason about L1, L2 and appchain semantics for an exchange.",
    "Test deposits, withdrawals, bridging and reorg safety.",
    "Reconcile on-chain and off-chain state continuously.",
  ],
  lessons: [
    lesson({
      slug: "blockchain-basics",
      title: "Blockchain Basics",
      summary: "Distributed ledger, blocks, consensus, finality.",
      firstPrinciples:
        "A blockchain is an append-only ledger replicated across nodes that agree via consensus. Transactions are batched into blocks; ordering is enforced; reverting is expensive.",
      simpleExample: "A shared spreadsheet where every row must be approved by a vote before any cell is filled.",
      tradingExample: "Deposits arrive as on-chain transactions; an exchange waits for confirmations before crediting balance.",
      qaAngle: "Confirmations, reorg windows, and finality must be encoded in the test design.",
      commonBugs: ["Crediting too early before finality.", "Different chains assumed to have identical semantics."],
      howToTest: ["Forked-chain tests for reorgs.", "Confirmations gating tests."],
      interviewAnswer:
        "I treat each chain as a separate semantic system. I encode finality, reorg windows and gas behaviour in the test fixtures and gate any chain integration with explicit reconciliation.",
      exercise: { prompt: "List three semantic differences between Ethereum L1 and a typical L2 affecting an exchange." },
    }),
    lesson({
      slug: "l2-appchain-basics",
      title: "L2 and Appchain Basics",
      summary: "Rollups, state proofs and appchains explained for an SDET.",
      firstPrinciples:
        "L2s batch transactions and post proofs (validity proofs or fraud proofs) to L1. Appchains are dedicated chains for one app, with their own consensus and finality.",
      simpleExample: "Local courier service that bundles deliveries and reconciles with the central post office.",
      tradingExample: "Paradex on Starknet: order matching off-chain or on-chain; settlement state proven on Starknet, anchored to L1.",
      qaAngle: "Test the on-chain flow end-to-end; finality on L2 and L1 may have different SLAs.",
      commonBugs: ["Assuming L2 finality equals L1 finality.", "Bridge withdrawal challenge window not respected."],
      howToTest: ["E2E tests against local devnet.", "Forked challenge-window tests."],
      interviewAnswer:
        "L2s have explicit finality regimes. I test the worst case (max challenge window) and require any change to settlement to gate on the chain's documented contract.",
      exercise: { prompt: "Document the finality semantics of your target chain and the implication for deposits/withdrawals." },
    }),
    lesson({
      slug: "wallets-and-signatures",
      title: "Wallets and Signatures",
      summary: "Keys, signing schemes, and replay protection.",
      firstPrinciples:
        "A wallet holds private keys. Signing produces signatures that authenticate transactions. Without replay protection, a signature can be reused.",
      simpleExample: "House keys; without a serial number on the lock, any cut key opens any door.",
      tradingExample: "EIP-712 typed-data signing for orders, with chainId and nonce baked in.",
      qaAngle: "Test signature schemes, replay protection, EIP-712 domain separation, signer recovery.",
      commonBugs: ["Wrong chainId in domain.", "Order signature replayable across markets."],
      howToTest: ["Boundary tests on signature parsing.", "Replay attack drills."],
      interviewAnswer:
        "Signatures are a critical authenticator. I test EIP-712 domain separation, replay protection and recovery in unit tests, and integration tests through the gateway.",
      exercise: { prompt: "Outline a replay attack on a poorly designed order signing scheme and the fix." },
    }),
    lesson({
      slug: "deposits-withdrawals",
      title: "Deposits and Withdrawals",
      summary: "The bridge between off-chain ledger and on-chain truth.",
      firstPrinciples:
        "Deposits credit user balance after on-chain confirmation. Withdrawals debit and emit on-chain transfers, often after a delay or challenge window.",
      simpleExample: "Hotel safe: deposit witnessed and signed in; withdrawal logged and verified at exit.",
      tradingExample: "Deposit waits for N confirmations; withdrawal queues, then on-chain tx submitted; ledger updated on confirmation.",
      qaAngle: "Reconciliation, partial-failure recovery, and idempotency.",
      commonBugs: [
        "Deposit credited then reverted by reorg.",
        "Withdrawal tx submitted twice on retry.",
      ],
      howToTest: [
        "Forked-chain reorg tests.",
        "Property: total on-chain debits = total ledger withdrawals.",
      ],
      interviewAnswer:
        "Deposits and withdrawals are the most user-visible on-chain flows. I require a continuous reconciliation between off-chain ledger and on-chain transfers and gate all changes with chaos drills.",
      exercise: { prompt: "Outline the deposit lifecycle including reorg handling and the specific assertions per stage." },
    }),
    lesson({
      slug: "bridging",
      title: "Bridging",
      summary: "Moving assets between chains; the highest-risk on-chain flow.",
      firstPrinciples:
        "Bridges lock or burn on the source chain and mint or release on the destination. Asynchronous, message-passing systems with their own finality.",
      simpleExample: "International wire transfer: asynchronous, with intermediaries and reconciliation.",
      tradingExample: "L1 → L2 deposit bridges into an exchange; bugs here are existential.",
      qaAngle: "Bridges are the highest-risk on-chain surface. Test reorgs, message replay, fee mismatches and pause modes.",
      commonBugs: [
        "Message replayed after reorg credits funds twice.",
        "Pause mode bypassed via direct contract call.",
      ],
      howToTest: ["Forked-chain reorg tests.", "Pause-mode functional tests."],
      interviewAnswer:
        "Bridges are the place where most on-chain catastrophes happen. I require formal verification or rigorous forked-chain testing and a continuous reconciliation pipeline.",
      exercise: { prompt: "List five attack vectors against an exchange bridge and the test for each." },
    }),
    lesson({
      slug: "gas",
      title: "Gas",
      summary: "On-chain compute is metered; budget per operation matters.",
      firstPrinciples:
        "Gas is the price of on-chain compute. It varies by chain, op and load. Insufficient gas reverts; excessive gas wastes money.",
      simpleExample: "Toll roads: paid per use; some lanes priced higher than others.",
      tradingExample: "Withdrawal contract reverts if user-provided gas is too low; tests must cover this.",
      qaAngle: "Test gas estimation, budget under congestion, and revert handling.",
      commonBugs: ["Hard-coded gas estimate breaks under upgrade.", "Gas price spike causes timeouts."],
      howToTest: ["Mock gas spikes and assert behaviour.", "Property: tx gas usage ≤ budget."],
      interviewAnswer:
        "I treat gas as a continuous SLO and test withdrawal flows under simulated congestion in CI.",
      exercise: { prompt: "Define a gas budget for a withdrawal and the alert thresholds." },
    }),
    lesson({
      slug: "nonce",
      title: "Nonce",
      summary: "Per-account counter that prevents replay and enforces ordering.",
      firstPrinciples:
        "Each on-chain account has a nonce. Each transaction must use the next nonce. Skipped nonces stall the queue.",
      simpleExample: "Sequentially numbered cheques; if cheque 4 is missing, cheque 5 won't clear.",
      tradingExample: "Withdrawal tx uses nonce N; if rejected, retry with same nonce, not N+1.",
      qaAngle: "Test nonce management under failure and retries.",
      commonBugs: ["Nonce skipped due to silent reject.", "Nonce reused across services."],
      howToTest: ["Inject failures and assert nonce sequencing.", "Property: monotonic nonces per account."],
      interviewAnswer:
        "Nonce management is silent and brutal when wrong. I require a single owner of nonces per account and test failure recovery explicitly.",
      exercise: { prompt: "Sketch a nonce manager with retry semantics for a withdrawal worker." },
    }),
    lesson({
      slug: "replay-protection",
      title: "Replay Protection",
      summary: "Prevent reusing signatures or transactions.",
      firstPrinciples:
        "Replay protection ties a signed payload to a chain, address, nonce, or hash. Without it, signatures can be reused on another chain or against another contract.",
      simpleExample: "Bank cheque has account number, date, signature; reusing it should fail.",
      tradingExample: "EIP-712 domain separator includes chainId and verifyingContract.",
      qaAngle: "Cross-chain replay drills, expired signature drills, domain mismatch tests.",
      commonBugs: ["Domain separator missing chainId.", "Order signature reusable across markets."],
      howToTest: ["Cross-chain replay tests.", "Domain separator coverage tests."],
      interviewAnswer:
        "Replay protection is a high-leverage adversarial test. I run cross-chain and cross-contract replay drills as a permanent part of the suite.",
      exercise: { prompt: "Outline the cross-chain replay attack and how an EIP-712 domain prevents it." },
    }),
    lesson({
      slug: "contract-events",
      title: "Contract Events",
      summary: "Logs emitted on-chain that off-chain services consume.",
      firstPrinciples:
        "Contracts emit events that indexers consume. Events drive UI, ledger, analytics. Missing or duplicated events causes drift.",
      simpleExample: "Newspaper notices: official record of public events.",
      tradingExample: "Settlement contract emits Withdraw event consumed by ledger updater.",
      qaAngle: "Test event indexer under reorg, missed blocks, schema changes.",
      commonBugs: ["Indexer skips events on reorg.", "Schema upgrade missed by old indexer."],
      howToTest: ["Forked-chain reorg tests.", "Schema upgrade integration tests."],
      interviewAnswer:
        "Contract events drive the off-chain ledger. I run continuous reconciliation of event count vs ledger movement and gate changes with reorg drills.",
      exercise: { prompt: "Define the test plan for an indexer that consumes Withdraw events under reorg." },
    }),
    lesson({
      slug: "finality",
      title: "Finality",
      summary: "When is an on-chain action permanent?",
      firstPrinciples: "Finality varies by chain: probabilistic on PoW; deterministic after some delay on PoS rollups.",
      simpleExample: "International wire: 'received' but not 'cleared' for some hours.",
      tradingExample: "Deposit credited only after N confirmations; withdrawal effective after challenge window.",
      qaAngle: "Encode finality in fixtures; test premature credit/debit explicitly.",
      commonBugs: ["Wrong confirmation count.", "Withdrawal allowed during challenge window."],
      howToTest: ["Forked-chain finality drills.", "Property: balances credited only post-finality."],
      interviewAnswer:
        "I encode finality as a configuration parameter, gate on it explicitly in tests, and continuously reconcile pre-finality holds vs post-finality credits.",
      exercise: { prompt: "Document finality requirements per chain you might integrate with." },
    }),
    lesson({
      slug: "chain-reorgs-congestion",
      title: "Chain Reorgs and Congestion",
      summary: "Two failure modes that pressure-test on-chain integrations.",
      firstPrinciples:
        "Reorgs invalidate previously-seen blocks. Congestion delays inclusion. Both must be modelled in tests.",
      simpleExample: "Postal strike (congestion); mail returned to sender (reorg).",
      tradingExample: "L2 reorgs are rare but not impossible; congestion delays withdrawals.",
      qaAngle: "Forked-chain testing is the gold standard.",
      commonBugs: ["Reorg unwind missed; ledger entry orphaned.", "Congestion handler infinite loop."],
      howToTest: ["Forked devnets simulating reorg.", "Slow-block injection."],
      interviewAnswer:
        "Reorg and congestion are first-class failure modes. I'd run a forked-chain rig as a permanent part of CI for any on-chain integration.",
      exercise: { prompt: "Design a reorg drill plus the assertions to run under it." },
    }),
    lesson({
      slug: "smart-contract-testing-strategy",
      title: "Smart Contract Testing Strategy",
      summary: "Unit, integration, fuzz, formal — pick the right tool per layer.",
      firstPrinciples:
        "Smart contracts need: unit tests for every function, integration tests against forked chains, fuzz tests for invariants, and formal verification for the highest-stakes paths.",
      simpleExample: "Aircraft: stress-test components, integrate-test the airframe, simulate flights, prove certain properties.",
      tradingExample: "Settlement contract has formal proofs of solvency invariants.",
      qaAngle: "SDET role: own the integration and fuzz layers; partner with security on formal.",
      commonBugs: ["Unit tests pass; integration on forked chain reveals storage layout bug.", "Fuzz finds inputs not in unit suite."],
      howToTest: ["Foundry/Hardhat unit + invariant tests.", "Forked integration tests.", "Echidna/Halmos for property and formal."],
      interviewAnswer:
        "I'd structure smart contract testing as a pyramid: heavy unit, broad invariant fuzz, and integration on forked chains. I'd partner with security for formal verification of solvency.",
      exercise: { prompt: "Outline the test suite for a withdrawal contract: unit, fuzz, integration." },
    }),
    lesson({
      slug: "security-testing-basics",
      title: "Security Testing Basics for On-Chain",
      summary: "Reentrancy, oracle manipulation, access control, integer math.",
      firstPrinciples:
        "Reentrancy is the canonical bug; access control failures the most common; oracle manipulation the most catastrophic.",
      simpleExample: "Reentrant ATM bug: dispense before debit; loop and drain.",
      tradingExample: "Withdraw-then-emit instead of emit-then-withdraw; classic.",
      qaAngle: "Threat models per contract, with explicit tests per threat.",
      commonBugs: ["Missing reentrancy guard.", "Improper access control on admin functions."],
      howToTest: ["Reentrancy fuzz tests.", "Permission boundary tests for every external function."],
      interviewAnswer:
        "I keep a contract-specific threat model with one test per threat. I partner with security but own continuous regression.",
      exercise: { prompt: "Build a threat model for a settlement contract; one test per threat." },
    }),
    lesson({
      slug: "onchain-offchain-reconciliation",
      title: "On-chain ↔ Off-chain Reconciliation",
      summary: "The single most important integrity check on the venue.",
      firstPrinciples:
        "Off-chain ledger and on-chain state must reconcile to the wei. Drift is loss; long drift is bankruptcy.",
      simpleExample: "Cash register vs cash drawer at end of shift.",
      tradingExample: "Sum of off-chain user balances = on-chain contract balance + insurance + treasury.",
      qaAngle: "Reconciliation is a permanent test, not a one-shot check.",
      commonBugs: ["Reconciliation runs after-the-fact rather than continuously.", "Insurance fund excluded from reconciliation."],
      howToTest: ["Continuous reconciliation pipeline.", "Property: ledger sum = on-chain sum at every block."],
      interviewAnswer:
        "Reconciliation is the SDET's flagship defense for on-chain venues. I'd own it: continuous, observable, and gated on every release.",
      exercise: { prompt: "Sketch a reconciliation pipeline with the right alert thresholds and SLOs." },
    }),
  ],
};
