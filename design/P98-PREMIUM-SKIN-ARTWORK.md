# P9.8 — Premium Skin Artwork

Owner approved phase and Royal Gold outcome crests. Preserve frozen Neon and P9.7 shared geometry, no economy/gameplay/entitlement changes. Royal Gold first; Cyberpunk, Ice & Fire, Classic Wood, Minimal White after Royal acceptance.

## P9.8A — Royal Gold
Picsart Drive folder: 43baa901-9107-4a7d-a12c-25ba0e673edc (RombMaster/P9.8 Premium Skin Artwork/Royal Gold).
Source model: gpt-image-2.6-sunburst. Source PNG, alpha requested; the review archive records alpha, dimensions and source hashes. Existing approved background art remains unchanged.

| Asset | Status | Picsart source |
|---|---|---|
| Logo | Generated, 2496x1664; candidate | https://gcdn.picsart.com/pipeline-output/0a98b3b2-a3d6-4d14-be33-309034922a97.png |
| Central rhombus | Generated, 2048x2048; candidate | https://gcdn.picsart.com/pipeline-output/c16cd293-0707-42ca-84a9-28ec3cdbe908.png |
| Victory | Owner approved artwork | https://gcdn.picsart.com/pipeline-output/8320ddf2-3cec-45ee-a49d-a3c850c7cf72.png |
| Defeat | Owner approved artwork | https://gcdn.picsart.com/pipeline-output/19b90349-2602-483a-9d19-be5347378d15.png |
| Draw | Owner approved artwork | https://gcdn.picsart.com/pipeline-output/5a56d566-0bb5-48ef-b442-5d2e6754ef50.png |

## P9.8A.3 — UI icon sheet
Generation submitted: d072c69b-1b03-4b7e-a19a-73d8c6dba69b. 2048 square, 4x4 cells, alpha requested; five-credit preflight estimate. Reading order:
- Quick Play, Continue, Daily, Career
- Profile, Settings, Store, Infinity
- Levels, Mission, Rivals, Help
- Coins, Gems, XP, Stars

The approved reading order is preserved in the 16 individual WebPs. The icon sheet source is available in Picsart. [Royal Gold 4×4 sheet](https://gcdn.picsart.com/pipeline-output/6329463c-c70d-4b60-b269-f82233e938b5.png)

## Reviewed Royal Gold candidate

The review archive from `09fe363501403a73d55c82983ef481c70434f59d` contains the wordmark, central rhombus, three result crests and 16 icons. The 21 transparent WebPs total 791,682 bytes. The source names and SHA-256 digests are in `design/p98-royal-reviewed-hashes.json`. The runtime names, byte counts and outcome routes are under `packs.royal.p98Artwork` in `design/theme-p96-asset-contract.json`.

The game loads the reviewed bytes locally. The Skin Store shows the artwork in the Royal Home and Effects previews. The isolated Royal QA app also uses it on Home, Career, Profile, Infinity and the result screen. Core equip access stays gated by `CORE_READY_SKINS`. Physical-device acceptance is pending.

To replay the import with Pillow installed, run `python3 scripts/activate-p98-royal-art.py /path/to/RombMaster_1_artifacts.zip`. The importer also accepts an unpacked review folder.

For a device build, run `rombmaster-royal-device-qa` on `feat/p96-shared-theme-foundation`. The existing workflow runs regression tests, rebuilds an isolated Royal presentation and checks all 21 reviewed WebPs in the synced Android assets before creating the signed QA APK. Core and Royal browser checks already passed locally, including the draw layout fixture and real resumed-match wins and losses.


## P9.9C — Android build evidence and next gate (2026-12-05)
Source checkpoint: 593af183a522b188c554b7e2fae3c5b95d4b4d91. Owner-supplied latest logs: Gradle debug BUILD SUCCESSFUL (1m12s, 160 tasks); Vite build and Capacitor Android sync PASS; Royal artwork 21/21, crests 3/3, profile 25/25, Vault 20/20, fonts 4/4 and 17,339,966 theme asset bytes verified in dist and Android. Preview staging remains 13/65. Forced Royal presentation is QA-only; ownership/readiness unchanged. Logs do not independently identify the source commit or APK hash; Android build evidence is PASS, exact revision linkage and physical-device visual acceptance remain OPEN. Previous source/browser evidence remains 458/458 regression, 3005/3005 browser, 26/26 measured geometry cases. Track CSS size 1,484.27 kB (195.28 kB gzip), Gradle 9 deprecation, SDK XML mismatch, flatDir and deprecated bundledWebRuntime as pre-release technical debt, not build failures.

Next sequence: (1) confirm APK revision and S24 Ultra Royal visual/navigation QA, including actual equipped renderer separately from forced presentation; (2) freeze accepted shared geometry and Royal materials, then finish Cyberpunk, Ice & Fire, Classic Wood and Minimal White packages with independent artwork/material QA and unchanged game logic; (3) P10A tactical rival duels as Career chapter finales, then Career variety; (4) release-scope functional/device regression, performance and Play closed-test preparation. Preserve the existing no-ads/no-purchases first closed-test scope; monetization follows playtesting. No production activation, paid spending, or runtime changes in this documentation checkpoint.

## P9.12C — shared startup board and documentation checkpoint (2026-12-06)
- Shared 4×4 startup SVG (`94dcd368`): 16 equal 80×80 cells, six X, six O and four empty; P9.12B CSS `92a6bc1d30a34e14997056d78c0355fe297ca41a` and JS `41301c56121a5927edf51a556e8e63c16d0f3c5b` restore moving-light startup presentation.
- 8/8 static checks passed (cells, X, O, shared motion, timeline, trace, old raster removed, reduced motion). Runtime/browser/device validation is not yet passed or claimed.
- Next: verify CSS cascade and SVG visibility for equipped Royal and Neon Store preview, run full regression, then owner runs Royal Gold Device QA APK #6 in Codemagic. Neon approved baseline stays untouched; no readiness/entitlement promotion.
- Mandatory owner rule: after every implementation, correction or completed check, update each development document individually in this order: `ROADMAP.md`, `ROADMAP-CURRENT.md`, `DEVELOPMENT_STATUS.md`, `QA_STATUS.md`, `design/P97-UNIFIED-UI-THEME-PACKAGES.md`, `design/P98-PREMIUM-SKIN-ARTWORK.md`. Each receives a separate confirmed commit; retry failures and do not close a phase until all six are synchronized.

## P9.12D — Royal Home and Store preview (2026-12-06)

Commit `4d8c1c4f` lets the Royal package supply the board gradients in Store preview. Chromium at 360×780 and 412×915 confirmed a visible SVG, matching sampled cell gradient (#62502c) and zero document overflow on settled Home and preview. Equipped Royal ran both trace animations at 0.5 seconds and settled by 4 seconds. The browser used the disposable Codemagic Royal override. Full regression passed 458/458. Next is the owner's Royal Gold Device QA APK #6 on Android.

## P9.12E — Royal Home emblem bounds and startup (2026-12-06)

The Android recording `35792.mp4` shows a dark rectangle at startup and a wordmark without the board after settling. The recording's source revision and its Store preview remain unverified. The candidate positions the shared 4×4 SVG within the Royal Home hero, removes the opaque intro backdrop and avoids adding a wrapper filter as the intro ends. The existing trace and staged reveal remain active.

Chromium with the isolated Royal presentation override passed the intro, settled Home and Store Home Preview checks at 360×780 and 412×915. The board fits the hero and uses the Royal gradients. All 458 regression tests passed, and the web build succeeded. The Android gate remains open until the isolated Royal QA APK is matched to its `source-commit.txt` and cold launch, settled Home and Store Home Preview are checked on the S24 Ultra.

## P9.12F — Royal portrait Home header

Build 8 identifies source `8674c14`. In the supplied Android recording the settled 4×4 emblem is visible. Home shows a gap above the player header and a second floor image below Help. The updated Home paints the Royal header across the top edge, keeps the controls below the cutout and removes the extra floor layer. The built Royal QA web app in Chromium at 360×780 and 412×915 with a simulated 32 px top inset placed the header at (0, 0), used the full viewport width and kept 7 px gutters on the action rows. No horizontal overflow. Web build and 458/458 regression tests passed. S24 Ultra verification of this change awaits a new Royal QA APK.


### P9.13 — Royal Gold parity checkpoint (2026-12-06)
- Source commits: `894ce2d` (opaque active cells and shared match motion), `9d459b9` (25 shared transparent portraits), `9eb39d8` (board miniatures), `cfca79d` (outcome crest motion).
- Home header approved; preserve Neon and game/economy rules.
- Pending: startup trace dots, Back parity, How to play background, additional visual parity, browser/device QA and regression on current source. No new APK approval; previous 458/458 is not evidence for this revision.


### P9.13 — remaining reported fixes recorded (2026-12-06)
- `52be8cc`: Royal tutorial background.
- `9588331`: Royal Back material.
- `5662a90`: Royal startup trace visibility and gold paint.
- Regression, browser and Android QA pending; no release approval.

### P9.13R — Regression contract alignment (2026-12-06)
- Previous Codemagic regression: 455/458; failures #219, #338, #437.
- Updated all three test contracts for opaque Neon/Royal cells, scoped finite outcome motion, and premium effects with reduced-motion and alternate-skin guards. Latest test commit `615334ad`.
- No gameplay or economy changes. Fresh regression, browser and Android visual QA remain pending; no release approval.

### P9.14 — Royal Gold Final Polish (2026-12-06)
- A `05c119c`: startup palette; B `2d3db44`: Home contrast; C/D `e09f9b8`: Career lighting and tutorial transparency; E `da830cc`: grid contrast; F `f93dd03`: Profile materials.
- Shared geometry and existing alpha assets retained. Regression and device/browser QA pending, including all 25 portraits, cold startup, layout stability, Defeat/Draw and reduced motion. No release approval.

### P9.15A — Shared Characters (2026-12-06)
- b0720b19: shared portrait assets; c8a65f57: shared candidate character geometry.
- Visual and regression QA pending. Next: shared Back and Exit preview buttons, startup, tutorial and rivals.

### P9.15B.2 (2026-12-06)
- Source checkpoint: 6447420b. Shared navigation role for eight controls; one geometry and paint contract with Royal preview material, no arrow pseudo-elements. Focused source test 1/1 PASS; computed browser and Android QA pending. Navigation handlers, game rules and economy unchanged.

### P9.15C (2026-12-06)
- Source checkpoint: 54155007. Shared SVG geometry (16 cells), two SMIL trajectories and one reveal timeline. Skin-selected preload, visibility-before-SMIL and theme trace colours; no readiness or entitlement changes. Focused startup source checks passed; real animation and Android acceptance pending.

### P9.15D (2026-12-06)
- Source checkpoint: 733d1a0e. Removed inherited opaque Royal demonstration panel, shared transparent wrapper and unchanged SVG geometry/capture visibility across Core skins. Focused source check 1/1 PASS; computed visual QA pending.

### P9.15E (2026-12-06)
- Source checkpoint: be60724b. Removed legacy blue available-state shadow; all five candidate palettes now use semantic available/current/locked/defeated portrait treatment while Neon stays the reference. Source check 1/1 PASS. Visual QA pending.

### P9.15F (2026-12-06)
- Source checkpoint: 0e7bbaf2. Shared gallery fixes verified: all 25 portraits x 6 Core skins = 150/150 visible and decoded; 36 rival images and 42 navigation/tutorial/rival groups passed at 360x780 with a disposable presentation-only override. Startup 6/6 and outcome CSS motion fixtures 18/18 passed. Final regression 461/461; asset contract and web build PASS. Broad compiled visual suite 3003/3005, 170 captures, zero browser errors: two Royal Home root-marker-only synthetic fixtures sampled stale Neon gradient; real forced Royal startup independently passed 2/2 at 360x780 and 412x915 (gold trace and gradient initially and gold gradient after settle), real Royal preview passed. Evidence: design/P915-CROSS-SKIN-QA-EVIDENCE.json. Codemagic rombmaster-royal-device-qa prepared for one grouped signed QA APK; no native build or Samsung device validation claimed. Royal readiness stays gated; no game logic, economy or release gate change. Remaining: resolve synthetic fixture discrepancy and native Android QA before Royal approval and further skins/P10.


### P9.16A (2026-12-06)
- Source checkpoint: f53a5e4. Royal brass/ivory selected and neutral face/rim, warm facets, HUD accents, title line and Home light sweep use the shared material recipe; no new raster asset generation. Other candidates inherit P95 palettes. 465/465 regression; built artwork and font verification PASS. Actual comparison at 360x780 and 412x915 and Samsung device confirmation remain pending; no readiness release.


### P9.16B.1 (2026-12-06)
- Source ce8aa672: widened 29 existing Profile/Characters/Management geometry rule lines to all six Core skins. No game/economy or artwork changes. Neon computed geometry and regression remain unverified; do not claim visual parity. Next: fixed character gallery slots and pager, then statistics/achievements and grouped QA.


### P9.16B.2 (2026-12-06)
- Source e687b8c: shared Core Characters gallery column/row sizing, fixed portrait/name/status tracks and page-height reservations; replaced conflicting flex card fallback with grid. No entitlement, economy or artwork changes. Local regression 465/465 and Vite build PASS. Browser/native visual stability and parity remain unverified. Next: Statistics/Achievements and grouped QA.


### P9.16B.3 (2026-12-06)
- Source 46b7158: shared existing Statistics/Achievements stability CSS across Core skins, including overflow-anchor, medal tracks, text and hidden states. Added one source regression check. Local regression 466/466 and Vite build PASS. Chromium launcher present but executable missing; computed browser/native visual parity remains pending. No artwork, entitlement or economy changes. P9.16B.2 documentation complete 6/6. Next: grouped Profile visual QA, no Royal readiness activation until accepted.


### P9.16C.1 (2026-12-07)
- Source 5f81f4d: candidate Career level and mission cards now consume the shared premium optical recipe, with cleared and locked semantic treatments; Neon reference retained. No gameplay, rewards, artwork or entitlement changes. Regression and visual QA pending; previous 466/466 applies to P9.16B.3 only. Next: Career rival cards and progress hierarchy.


### P9.16C.2 (2026-12-07)
- Source 8d5943e: candidate Career rival panel materials, current/defeated states, progress fill and mission XP contrast use existing package tokens. Neon reference and game logic unchanged. Regression and computed visual QA pending. Next: P9.16D Gameplay/HUD.


### P9.16D.1A (2026-12-07)
- Sources fa76d38 and 9293db6: shared tactical match header geometry across all six Core skins; five candidate packages supply match header paint aliases while Neon fallback values remain intact. No gameplay, economy, entitlement or artwork changes. Regression, Vite build and computed visual/device QA for C/D remain pending; previous 466/466 applies to P9.16B.3 only. Next: P9.16D.1B shared scoreboard/logo, D.2 board, D.3 controls/motion and D.4 regression. No APK or GitHub Actions started; Royal readiness remains gated by owner visual acceptance.


### P9.16D.1B — Scoreboard (2026-12-07)
- Sources a52825e and 6d8913b: shared compact scoreboard geometry across six Core skins; candidate package-driven card lighting, active side borders and score accents. Neon paint retained. Logo review, prior header token verification, regression, web build and computed visual/device QA pending. No gameplay, economy, artwork or entitlement changes. Next: logo review and D.2 board parity.


### P9.16D.1C — Gameplay logo (2026-12-07)
- Sources df3b243 and d6776a7: common six-Core gameplay logo slot using base Neon dimensions (50–84px height, width capped at 540px), contain sizing preserves artwork aspect ratio. This also changes Neon background sizing; verify reference appearance and board fit before acceptance. Header P95 aliases and candidate selectors inspected; runtime side-color resolution remains pending. No game/economy/asset/entitlement changes. Regression, build and browser/device QA pending. Next D.2 board parity.


### P9.16D.2 — Board Visual Parity (2026-12-07)
- Sources 790e243, df58246, 274235c: shared static board separation with package-specific colors; stronger metal captured-cell gradient opacity (including Royal), no extra edges. Existing shared X/O geometry and gold/platinum colors retained. No board/input/ownership/scoring/AI/economy changes. Visual contrast, CSS stacking, regression and device QA pending. Next D.3 controls and effects.

### P9.16D.3 — Gameplay Controls & Effects Parity (2026-12-07)
- Source checkpoint: 4e11dc84f6d2acd7ef679257211fa090ff79c72a. Canonical Core live four-column Undo/Restart/Sound/Home layout now lives in neon-p410c-board-controls.css (shared Core scope, tokenized minimum 44px and compact-height cap); removed five duplicate candidate layout rules. Candidate controls use existing shared premium glass, package ink/icon paint, real Sound on/off state and accessible focus/disabled styling. Neon reference paint retained; landscape control geometry now also follows the common compact rule and requires verification. Shared capture announcements and score pulses use actual owner/kind/intensity, bounded finite animations, package-specific paint and reduced-motion alternative; existing canvas premium move sweep/capture scale and timing extended from Neon/Royal to all six Core skins while retaining each skin's particle motif, cell clipping, particle cap and reduced-motion opt-out. Existing regression contracts updated and one source test added; expected 467 tests if no other changes. Full regression, Vite build, browser and physical-device checks NOT RUN for this revision. Verify portrait and landscape controls, live Sound icon and persisted toggle, Undo disabled/remaining count, restart/Home confirmations, active matches (normal/extra turn, single/double/chain capture, score pulse, reduced motion), board fit/input, and actual package colors/contrast; the last 466/466 applies only to 46b7158. No gameplay/AI/scoring/economy/save/entitlement/artwork changes, no new APK, no GitHub Actions or spending. Royal readiness remains gated by owner visual acceptance. Next: P9.16D.4 grouped regression and build covering C/D changes; then E motion/results, F remaining screens, G grouped device QA.

### Royal QA #13 — retrospective device evidence (reviewed 2026-12-07)
- Owner supplied RombMaster_13_artifacts.zip and 35835.mp4 (181.65 s, 1080x2340, sampled every 3 s). Archive source-commit.txt = 6eb2e758552b999fd0f65cbd83c93d62ef1e0b67; SHA256SUMS records 76b23fec7b2af46ae7cadc9005083fec81a76257a03de2f0f496706763c54d37 for RombMaster-Royal-QA-13.apk, but APK bytes and regression logs absent. qa-only.patch forces Royal in Core applySkin; normal entitlement/equip behavior is not certified. GitHub compare: current pre-documentation HEAD cd14fd0 is 77 commits ahead of this build (0 behind). This is historical device evidence, not P9.16D.3/D.4 acceptance.
- Royal footage: startup/Home and live HUD; Quick Play AI/local mode, board-size previews and local match, X/O gold/silver and visible captures/combo, win 8–1; Daily practice and completed-state display; Career Levels/Mission/Rivals and actual level 6 defeat 0–9; Profile Players, Characters pages/filters, Statistics and Achievements pages; Help step 2; end-of-video Royal exit confirmation and return to Android launcher. Neon footage begins around 102 s after Android app switch, showing separate profile, Home, Quick Play previews/AI match, Career, Profile management/gallery/statistics/achievements, Store and navigation. Exact Neon build SHA unknown; do not use as measured same-source parity. No new regression/asset/native build PASS beyond recorded visible behavior.
- Visual follow-up: Royal navy top/bottom strips on several screens vs edge-to-edge Neon; gameplay branding small, flat dark score cards, thin gold/gray borders and low contrast of unclaimed grid; Royal control material/labels and selected/locked states less distinct than Neon; Career tabs/rival state hierarchy, Gallery filter layout shifts and medal/text readability need review. Results crest visible but small relative to central space; Daily completion purple art and Career title accent warrant theme-role review (may be intentional shared assets; not confirmed defects). Several findings are addressed in newer P9.16A–D candidates, not yet verified. Do not redo old source or alter gameplay/economy. D.4 first, then E/F and a grouped G APK on current source. Verify source/hash with actual APK, all six skin geometry, real sound/haptics, undo/restart/resume, reward persistence, native Back, smaller/landscape layouts and reduced motion. Royal remains gated, no new Actions or paid builds.

### P9.16D.4 — regression evidence and source preflight (2026-12-07)
- Historical Royal QA #13 (source 6eb2e758552b999fd0f65cbd83c93d62ef1e0b67): owner-provided run_regression_tests13.log.rar was extracted and the original TAP footer verified: 461 tests, 461 pass, 0 fail, 0 cancelled, 0 skipped, 0 todo, 5918.084083 ms. build_installable_apk.log (23).txt: Gradle 8.5, BUILD SUCCESSFUL in 1m 7s, 160/160 tasks executed, assembleDebug/packageDebug/validateSigningDebug completed. Non-blocking flatDir, SDK XML version, deprecated Gradle features, Java unchecked and experimental Node VM warnings recorded; no toolchain upgrade required for this checkpoint. force_royal_presentation_in_this_disposable_qa_checkout_only.log (5).txt confirms QA-only forced presentation with ownership/readiness gates unchanged. verify_local_theme_assets.log (22).txt: Profile Alpha 25/25, Vault P68 20/20, Royal crests 3/3, preview 13/65 staged, Royal artwork 21/21, theme assets 37 reference + 101 Master + 12 Career (17,339,966 bytes), all reported PASS. These logs supersede the earlier statement that regression evidence for #13 was missing; the actual APK binary is still absent and its recorded SHA-256 cannot be independently recalculated. This is historical debug QA evidence, not current source or release certification.
- Current pre-documentation HEAD 5a3c755b96808d27a5bced9971edcce7ee46f532 (D.3 source 4e11dc8): 15/15 targeted static source checks verified against exact GitHub files: four live control IDs, common grid, 44px minimum/compact cap, removed duplicate candidate geometry, semantic state selectors, scoped non-interactive owner feedback, single/double/chain, finite/reduced-motion CSS, package tokens, six-skin motion gate, unchanged Royal readiness gate, new source regression check, hidden capture state, all-six-skin test coverage, CSS imports. These are textual checks, not executed Node tests or browser/native runtime results. Local checkout attempted but GitHub DNS resolution failed; full npm test (expected 467, not a measured count), Vite build and current asset verification remain NOT RUN. No source changes, APK build, Actions or paid resources in this step. D.4 remains open. Run npm ci --no-audit --no-fund, npm test, node scripts/verify-theme-assets.mjs, node scripts/verify-p412d-fonts.mjs, npm run build from the active branch in a connected environment, retain exact commit and logs. Resolve failures before E, F and grouped G/QA #14; do not activate Royal until owner visual acceptance.

### P9.16E — Shared screen transitions and result presentation (2026-12-07)
- Source checkpoint 7e0771254f357b605ff727d920f02cc2120afe51. User elected to continue E with Codemagic retained as the build/test environment; full D.4 regression/build is still open and must pass before accepting the grouped candidate. Home content, Quick Play and Career entry transitions share the prior 220 ms timeline (170 ms on short screens), excluding Vault Home preview and honoring reduced motion. Existing Victory/Defeat/Draw artwork and result animation hooks retained. Candidate result panels use transparent open surfaces, package-driven captions, score and reward-card paint, outcome-specific crest illumination; compact viewport crest tokens reduce the existing slot at heights <=700 px and <=450 px. Neon approved Victory/Defeat art remains intact. Runtime equal-score fallback remains the existing neutral "Match complete" presentation (standard diamond matches cannot draw); it receives existing draw artwork, finite draw/score motion and Back visibility eligibility, not new game rules or rewards. No reward/star cue, result data, game engine, audio, save, economy, entitlement or asset changes. No new APK or paid build. Decisions: retain the existing candidate crest slot, use existing neutral artwork, and keep current 920/760/820 ms outcome timing. Source checks: 12/12 targeted textual checks on committed files, not browser/native QA. Existing transition/motion tests adapted and one source regression test added (expected 468 total if no other changes; actual count unknown until execution). Verify real results (Career victory/defeat, local outcome, neutral fixture), immediate Replay/Home/Back availability, no duplicate crest, score/reward readability, compact/landscape layout, reduced motion, existing star sound and persisted rewards. Next F: Daily/Settings/Help/Vault remaining UI; G: grouped Codemagic regression/build/assets + Android QA. Royal release gate remains unchanged.

### P9.16F — Secondary screen material parity (2026-12-07)
- Source 7d308dc24fbbbc9fb4d51d40c5202d848a0c8ffe. Candidate Daily Challenge progress/result states, score and reward ink; Settings checked/unchecked/focus and reduced-motion switch styling; Help tutorial progress, practice and actions; Vault catalog/detail navigation, wallet labels, preview actions and readable disabled/equipped states now consume shared package material. Neon reference and individual selected-skin preview artwork remain unchanged. Existing daily stage, tutorial step, practice won, checkbox checked and vault equipped states are authoritative. No game logic, rewards, purchases, entitlement, save, audio or artwork changes. Selected completion/retry colors include Royal and White contrast variants; these require device verification. One regression source check added (expected 469 tests, not executed). D.4 remains pending; next G grouped Codemagic regression, build, asset verification and Royal device QA. No new APK or paid build initiated. Verify all secondary screens at compact and landscape sizes, native input states and preview isolation, and retain Royal readiness gate until owner approval.

### P9.16G — grouped Codemagic QA candidate preparation (2026-12-07)
- Source a43fffdce24597f3b4fb212b9af02c9b7753c997: widened existing tactical heading renderer to six Core skins, retaining legacy fallback; updated three stale regression contracts for shared heading, scoreboard and board separation, with all-six-skin heading fixtures. Royal device workflow now retains source SHA at checkout and seven QA logs (regression, source assets, Vite, Capacitor sync, packaged assets, fonts, Android build) using pipefail to preserve failure gating. Existing signing, isolated Royal presentation patch, readiness and ownership gates remain unchanged. No new tests added; expected 469, actual count pending. Full regression, Vite, APK and device verification NOT RUN. Codemagic connector unavailable in this chat; owner must start existing RombMaster Royal Gold Device QA APK workflow manually on feat/p96-shared-theme-foundation latest HEAD. Retain source-commit.txt, SHA256SUMS.txt, qa-only.patch, QA logs and APK; if tests fail, stop before APK and review logs. No paid capacity or GitHub Actions initiated. Compare Build #13 and new candidate on phone: Home/safe areas, Quick Play, Career, score/header, board, capture/controls, results, profile, Daily, Settings, Help, Vault, native Back, persistence and reduced motion. D.4 and G remain open until actual results and owner visual acceptance; Royal release gate unchanged.

### P9.16G — Royal QA #15 technical acceptance and device visual review (2026-12-08)
- Build #14 supplied run_regression_tests.log: 468/469 pass, only #331 P4.10b selector count 0 vs 8, caused by indentation not removed before startsWith. Test-only fix e431a2f6cf3c5c590907f989f787f8c29a8e5d18; application CSS/game logic unchanged. Owner-supplied RombMaster_15_artifacts.zip confirms source e431a2f6cf3c5c590907f989f787f8c29a8e5d18, 469/469 pass, zero fail/cancelled/skipped/todo, 4658.187959 ms. Vite built in 1.11 s, Capacitor sync completed, source and dist/Android asset verification PASS (150 theme assets, 17,339,966 bytes; 25 profile alpha, 20 Vault, 3 Royal crests, 13/65 staged previews, 21/21 Royal artwork), four fonts in two packaged targets PASS, Android Gradle BUILD SUCCESSFUL in 55 s, 160 tasks executed. QA-only patch forces Royal in disposable Core presentation, no readiness/ownership edit. Recorded SHA256 042c6e243b7e9a59a85a0740f03c37f74dbb8cf926bc509ffbbe5c2eac3f2add, actual APK binary absent; cannot independently recalculate. D.4 technical gate PASS for #15 only. G visual acceptance NOT PASS; Royal remains preview/readiness gated.
- Owner video 35982.mp4, 207.56 s, 1080x2340; full walkthrough sampled every 2 s plus 250 ms sequences at Royal startup, defeat/victory and Neon startup. Royal first ~0–138 s; Android app switch and Neon ~141–207 s, exact Neon source unknown; comparison is observational, not same-revision proof. Royal startup repeats trace phases around 1–4 s, wordmark appears ~4.5 s and shifts down at Home reveal ~5–5.25 s; Neon also shows repeated phases ~143–146 s (separate launch around 141–143 s). P0 visual approval blocker: shared startup one-shot stability. Source ui-p915-startup.css applies intro-only aspect ratio/inset/width; plausible wordmark shift cause, not yet runtime-proven. main.js explicitly starts SVG animateMotion and CSS intro with timer; investigate timeline, visibility/resize and image/font readiness; do not infer FPS or crash from video. Preserve intended one-time intro and reduced-motion fallback, prevent replay on navigation. Confirm frame stability through cold/warm starts. Royal result transition also merits checking delayed artwork/frame flash (coarse sampling suggested a dark frame; not established in dense samples), repeated star animation frames; no false functional FAIL.
- Royal visible Quick Play AI 8–1 win then 0–9 defeat, Daily three stages completed (30 Brain Points, 1 streak, 60 total), Career level 7 win 7–2 with three stars and +120 Coins/+200 XP, Home progresses to level 8 and balances rise. Profile gallery, stats, achievements, management and new-player setup visited. Vault details/catalog and several Home previews visited. Neon Quick Play, new-game confirmation, Career level 1 win 8–1, Profile/player switch/gallery/statistics/achievements, Royal preview, Store, Settings and tutorial visible. Royal Settings/Help, all other live Core packs, persistence across restart, haptics, accessibility, landscape, FPS and memory not certified by this recording. QA-only forced Royal can appear Equipped despite ordinary readiness restrictions; not evidence of a production unlock defect. Preview of Royal from Neon differs in wordmark, hero and control paint from live Royal; verify read-only preview uses the same package roles without equip or persistence. No assertion that other previews are fully finished.
- Prioritized visual remediation: G.1 startup one-shot stable geometry and preloads; G.2 Gameplay board actionable-line/dot contrast, HUD branding and text, distinguish turn/selected/disabled state without extra shared edges; G.3 Home/Quick/Career hierarchy and readability, keep Play distinct; G.4 result composition (crest/title/stars/score/rewards/CTA), no empty flash, finite reduced-motion, Daily text backing; G.5 Profile medals/locked distinction, Vault preview fidelity and candidate Settings/Help parity; G.6 grouped regression/build and owner device acceptance with both Neon and Royal on identifiable revision. These are proposed visual QA work packages, not a completed implementation. Prioritize contrast, stable geometry and semantic states over new artwork; no spending, no new build, no code change, no gameplay/economy/entitlement change in this review. Keep existing six Core architecture and Neon reference, defer remaining pack artwork and P10 until Royal approved.
