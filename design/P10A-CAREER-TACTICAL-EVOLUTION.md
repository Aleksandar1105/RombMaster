# P10A — Career Tactical Evolution

Status: OWNER APPROVED / PLANNED (2026-12-04). Start only after P9 skin work and its acceptance. Do not interrupt P9.6G.7 device QA. P10A precedes the existing P10 Global Polish & Release Candidate; that existing release gate is retained as P10B (historical references to P10 remain valid).

## Goal and baseline
Improve repeat play through tactical variety within Career, not another game mode. Current Core campaign has 30 levels, six rivals, and bosses at multiples of five; expanded campaign contains 100 levels. Existing version-1 openings for 1–5 and deterministic openings for 31–100 must remain replay-compatible. Levels 6–30 currently lack bespoke openings. Do not silently change the Core campaign limit; expansion to 100 and Infinity boundary require explicit scope review.

## Work packages (ordered)
- P10A.1: Audit current board/AI/save/reward contracts; design versioned tactical missions. Pilot levels 6–10 with a mix of ordinary matches and handcrafted positions. Level 10: The Trickster's Trap, an apparently profitable capture that can hand the rival a longer chain. Validate the actual legal position, alternative moves and difficulty with solver/replay evidence before declaring it playable.
- P10A.2: Simplify Career entry: primary Continue · Level N launches the next eligible match directly, with one-line mission goal and optional All Levels / Rivals navigation. Preserve replay of unlocked levels, existing resume behavior, profile selection, lock states and Infinity access.
- P10A.3: Tactical rival identities and chapter finales using the same board and rules. Proposed chapter concepts: 1–5 fundamentals; 6–10 traps; 11–15 chain control; 16–20 sacrifice; 21–25 strategy; 26–30 mastery. Extend after the pilot is accepted. No unfair extra turns, rule changes or paid advantage.
- P10A.4: Results and feedback: score, stars and clear next action; quick Rematch after defeat and optional What went wrong? using actual replay evidence, not invented explanations. Keep Coins/Gems/XP and earned rewards intact; reduce visual competition among counters. Optional tactical third-star objective must be achievable without purchase and must not block next-level unlock after a win. Review exact star/reward effects before implementation.
- P10A.5: Grouped automated + device QA; accept the pilot before rolling out remaining Core chapters. Full 100-level extension remains planned, with scope reviewed separately.

## Acceptance and safeguards
- Old saves and in-progress matches replay the same historical opening and move log; new openings explicitly versioned; no profile/progress loss.
- Each new starting position is legal, deterministic and playable; no already-completed unowned cells or invalid edge indices; intended tactical choice verified against legal alternatives and AI response.
- Win unlocks next level; tactical objectives are optional for mastery, not paid progression. Existing reward idempotency, wallet balances, stars, XP, achievements and unlocks regression-tested. No economy rebalance without owner approval.
- Rematch, Continue, Back, resume, offline restart, level selection and rival navigation verified on Android with active matches. Results and explanations match actual game events. All approved skins continue to render correctly.
- No new game mode, forced advertisements or monetized advantage. Full regression PASS and owner hands-on pilot approval required before broader rollout. Retain P10B audio/haptics/motion/hardware Back, compatibility, release candidate and store submission gates.
- No implementation or testing in this planning commit. No Play Store submission without owner approval.

## Order
P9 skins and device acceptance → P10A Career Tactical Evolution → P10B Global Polish & Release Candidate (including previously deferred QA) → release/store testing and owner-approved launch.
