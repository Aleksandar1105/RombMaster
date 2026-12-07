# P9.7 — Unified UI & Theme Packages

Owner approved 2026-12-04. P9.7A implements shared candidate component geometry before the remaining theme packs; P9.7B migrates frozen Neon only after measured equivalence and device acceptance. Complete before P10A Career Tactical Evolution. The existing Android Royal QA build b01e09fb remains valid for its original source and can be reviewed; do not confuse it with P9.7 evidence.

## Architecture
- One index.html, main.js, game engine, navigation, save/economy logic. No copied screen HTML per skin.
- ui-p97-geometry.css owns Core geometry tokens and shared candidate control shapes. theme-p96-layout.css owns shared candidate layout and consumes control height/back width tokens.
- core-p95-theme-materials.css and theme-p96-assets.css retain separate per-skin material/asset blocks; existing theme asset contract is the package registry. Per-skin folders contain artwork. P9.7A does not claim individual standalone CSS packages or full removal of legacy geometry.
- Home preview uses the same compact and primary shapes. Theme packs may change colors, materials, gradients, art, crest, board palette and cosmetic effects, not component geometry. Primary and compact are component roles. Default cuts 12px and 7px follow existing Neon design language; panel radius 8px. No user preference inferred from demo controls.
- P9.7B inventory remaining Neon legacy CSS and candidate exceptions (Home, results crest scale, panels, special cards, icon sizing, toggles, etc.); migrate role-by-role, preserve approved Neon baseline or obtain owner approval for intentional changes. Replace per-skin geometry with common component selectors. No broad cascade override without comparison.
- P9.7C verify geometry across all six skins on matching viewports and actual Android navigation; confirm a one-token change reaches every migrated component, without altering persisted state. Establish a package contract/lint rejecting geometry declarations in material-only packages. New skin additions must not require HTML or game logic edits, apart from registration/catalog integration.

## Gates
Browser regression and visual QA after P9.7A, including token perturbation/restore for five candidate launch buttons. Then finish P9.7B/C before mass production and P10A. No readiness gate, game/economy change or release approval. The existing approved Neon source appearance is preserved by limiting its legacy stylesheet edit to candidate-only Home previews. Full Neon unification is not yet implemented.

## P9.6G.7 — Royal Android QA evidence / P9.7 follow-up (2026-12-04)

Owner supplied Codemagic Royal QA #1 overview (APK 38.01 MB), regression 450/450 PASS (3237.498583 ms), native Gradle build PASS (51 s), source/dist/Android asset verification PASS including 13 Royal backgrounds, 3 crests and 4 font files, forced-presentation marker present. Exact source-commit.txt, SHA256SUMS and APK bytes were not supplied: 450 tests identifies pre-P9.7A scope, exact revision and binary identity remain unverified. Gradle deprecation, flatDir, SDK XML version and Capacitor bundledWebRuntime warnings are non-blocking release maintenance, not resolved. Video 35674.mp4 (120.69 s, sampled every 3 s) confirms real Android startup, Help steps, Quick board-size previews, active Quick and Career X/O gold/silver board, AI turns and captures, Quick victory 17–4, Career level 1 victory 5–4 with +60 Coins/+75 XP and next-level action, level 2 restart and defeat 1–8, Home and Skin Store navigation. No proof of wallet persistence/reward correctness beyond display; Daily, Profile Statistics/Achievements, Settings, cold restart/offline, audio/haptics and hardware Back remain NOT VERIFIED. Actual Home differs from read-only Neon-root preview: Help at top, asymmetric action grid/empty slot and large opaque black hero side areas, compact/misaligned HUD, mixed-color rival frames; normal active layout must be shared, not cloned. Quick setup actual board preview is correctly gold/silver; remaining layout/text/control consistency pending. Gameplay Back remains blue; oversized brand and opaque turn panel, uneven vertical spacing and top/bottom navy bands need investigation. Career mission preview contrast/layout needs parity. Results crest routing works; real defeat says GAME OVER, real reward UI needs shared hierarchy; do not conflate fixture titles with runtime. Vault category silhouettes remain black, and selecting Neon/White Home preview still shows Royal presentation in this forced-skin QA build. Preview/equip behavior cannot certify ordinary entitlement flow because of the forced applySkin override. No skin approval/activation yet. Carry findings into P9.7B/C shared layout, geometry and theme material/preview work; do not create Royal-only HTML or geometry fixes. P9.7A was not in this APK and still needs its own QA. Do not repeat already proven build checks on the same source. Keep P10A after completed skins; no release or economy changes.

## P9.7B.1 — shared active Home and read-only preview (2026-12-04)

Candidate implementation: physical Profile/Career/Store navigation now shared across Core skins; the existing seven-row portrait Home block and action-row geometry are widened to the six Core skins. Shared candidate HUD/control/hero layout added to ui-p97-geometry.css; separate candidate material sheet theme-p97-home-materials.css adds theme-driven paint and gameplay Back treatment. Core Home preview temporarily uses the reference Neon DOM presentation if equipped skin differs, then restores activeSkin on exit; no equip or storage change. Added 1 regression and 30 browser checks (expected 452 regression / 2675 browser if earlier P9.7A 30 checks complete). No QA PASS for new changes. Actual active Home fixture probes are DOM-only; real Android and screenshot comparison remain required. Remaining: exact six-skin geometry parity, full HUD/Results/Career/Store migration, special control exceptions, real preview from Royal and normal equip checks. No artwork, wallet, entitlement or game-rule changes. P9.7A/B not in Royal QA #1. Do not claim full unification yet.

## P9.7B.2 — shared Gameplay/Results candidate (2026-12-04)

Common Core result presentation now consumes the same real result/score/stars for all skins via renderCoreResult; candidate-specific duplicate title emblem suppressed while existing routed crest retained. Central tokens for shared Back dimensions (70x44), Neon P4.18 compact/primary cuts, HUD width, result width and candidate crest sizes; removed Royal-only crest dimensions, separated candidate match/result paint into theme-p97-match-materials.css. Shared score/star layout; compact candidate match heading/scoreboard and player-colored turn status. Legacy Neon sizing fallback remains pending measured parity; exact result crest/brand geometry on Neon and Home HUD still not fully unified. No game rules, renderer sizing, rewards, entitlement, asset bytes, or production activation changes. Added one static regression and 20 candidate browser Back token checks (expected 453 regression; total browser count subject to run). New changes NOT TESTED. Existing Royal QA #1 remains evidence for pre-P9.7 source only. Next P9.7B.3 Career and secondary screens, then grouped regression/browser/device QA including actual match results and preview restoration. No claim of full six-skin parity.

## P9.7B.3 — Career and secondary screens (2026-12-04)

Centralized shared six-Core-skin roles for Career tabs/launch controls, Profile statistics cards, Store catalog/tabs, Settings toggle rows, Help actions and Daily action/metric grids. Moved Royal speaker sizing to central geometry and replaced Royal-specific statistics paint with theme-token paint; Store tab SVG strokes follow theme ink. New `theme-p97-secondary-materials.css` contains paint only. Added static regression guards for the new material sheets (excluding decorative pseudo-element suppression), plus browser fixture checks for Career/Store tabs, Help and a dedicated Statistics capture. Expected 455 regression tests; browser count to be measured, not asserted in advance. No game, progression, reward, purchase, canvas renderer or readiness gate changes. P9.7C is next: run grouped Browser QA against the candidate, then review real device evidence and compare all six skins; remaining legacy geometry/material declarations and exact Neon parity are not certified. No production activation or release approval. Prior Royal Android QA is pre-P9.7 and cannot certify these changes. No claim of QA PASS for this commit.

## P9.7C.1 — integrated QA / test contract correction (2026-12-04)

Supplied log: Browser 2855/2855 PASS, 168 screenshots generated, zero browser errors; regression 454/455 FAIL #218 (7808.936416 ms). Exact source revision and screenshots not supplied. Confirmed obsolete Neon-only selector assertion; actual shared selector retains display:grid and three equal columns across six skins. Updated only that test, preserving logo and rendering assertions; checked new invariant against source CSS. Full regression rerun pending. No runtime or CSS changes. Prior browser result remains supporting evidence; next isolated Royal Device QA APK runs regression before compilation. P9.7C remains open pending full regression and hands-on QA; no release or entitlement activation.


## P9.7C.2 — Royal Device QA #2 follow-up (2026-12-04)

Owner supplied build 6b12ae842a25a1c71c7dad9b, source 0c3b473, 455/455 regression PASS, 38.02 MB isolated debug APK, web/Android asset verification PASS; 35683.mp4 shows remaining layout/material defects. Candidate CSS follow-up commits 7503217, 23a1cce, 8191f1a, 07580bb implement fixed management modal, four-column profile metric grid with hidden guards, equal profile tabs, Career navigation/icon and progress paint, larger candidate result crests, result Back paint and provisional gold recoloring of existing Royal logo; static guards added in 53f7563. No new artwork, game rules, wallet, entitlement or production activation. Expected 457 tests, NOT RUN for changed source. Browser/device acceptance remains open; verify actual modal geometry, Profile/Settings/Career, result transitions, crest fit, Home spacing and residual navy areas; new Royal artwork and exact six-skin parity remain open. Do not mark release ready. Next grouped Browser QA and isolated Royal APK after visual checks.


## P9.7C.3 — responsive crest QA contract (2026-12-04)

Owner supplied capture_chromium_screenshots_and_run_regression_checks(8).log: regression 457/457 PASS (5116.353333 ms), browser 2849/2855 PASS, 6 failures (Royal victory/defeat/draw at 360x780 and 412x915), 168 screenshots generated, zero browser errors. No screenshots or exact source revision supplied. Source inspection found the old Royal-only 190px cap conflicts with deliberately enlarged P9.7C.2 responsive tokens. Commit 87050ff replaces this check with independent expected clamp dimensions (victory 150–230px; other outcomes 140–220px), both measured dimensions and viewport containment for every candidate skin/outcome. No runtime CSS or art changes; new browser check count and results pending rerun. Do not claim visual approval until screenshots and real Royal device QA are reviewed, including full reward layout. Production and entitlement gates unchanged.

## P9.9A — Neon geometry parity recovery (2026-12-05)
Owner rejected Royal QA #3 visual parity (35744.mp4): scrolling, mismatched button shapes/spacing, Career tabs, Profile duplicate Skin Store, and layout divergence. Android build and 21 artwork hashes passed but visual acceptance FAILED. Neon is the reference: shared structure, control geometry, typography hierarchy, navigation and fit; packages replace paint, background, art and board cosmetics only. Candidate first slice derives Profile geometry from existing Neon rules, without copying paint or changing Neon selectors. Duplicate Profile Skin Store hidden for Core. Local regression 457/457 and Vite build PASS. Chromium CSS skin-switch probe of actual Players page at 360x780 and 412x915: identical Profile tabs/body/shell/menu dimensions and no overflow in measured containers; shortcut hidden. Does not certify all panes, actual equip, Android or visual/material parity. Remaining: consolidate geometry into one canonical source rather than duplicate rules, validate Characters/Statistics/Achievements, apply parity migration across all other screens, measure controls and scroll, then one manual Codemagic APK after grouped corrections. Do not activate Royal or produce more skins before parity acceptance. Owner runs Codemagic builds and Picsart imports manually; assistant prepares commits, branch/workflow instructions and creates Picsart assets as needed. No automatic builds.


## P9.9B — Shared Neon geometry compiler (2026-12-05)
Candidate Core packages now derive allowlisted layout and typography from existing Neon CSS at Vite transform time; no maintained duplicate geometry stylesheet, no copying of skin-specific artwork or paint. Shared semantic Statistics/Achievement glyph masks retain package-specific colors. Royal Home and secondary materials refined; duplicate Profile Skin Store remains hidden. Local Vite build PASS; regression 458/458 PASS. Actual navigation followed by temporary CSS-only Royal switch: 13 screens at two mobile sizes, 26/26 measured scenes without overflow, 21/26 matching measured rectangles within 2 px; remaining differences Home and Quick Play at both sizes, Statistics at 412 width. This is not equip or device QA. Earlier broad fixture run 3007/3007 passed before final tweaks; latest broad run incomplete (ready locator timed out after 2179 checks and 124 screenshots, no uncaught browser errors). Visual review confirms Royal logo and semantic icons but control shape/material parity remains open. No new artwork, release activation, game rules, or Codemagic changes. Next resolve remaining geometry and button materials and repeat browser QA before requesting a grouped owner-run Royal Device QA APK.


## P9.9C — Shared layout and control parity (2026-12-05)
Extended the canonical geometry compiler to include Home reference rules in style.css/skin-store-compact.css, border widths/styles, font shorthands and shape definitions. Removed obsolete candidate HUD layout and Royal-only Home action text/icon positioning; icons now occupy shared slots, and the active Help action uses the reference text-only layout. Added layered Home glass/inset rims and selected state treatment. Quick Play primary cut uses the shared token (10/10 five-candidate/two-viewport propagation probes). Local regression 458/458 PASS, production web build PASS, asset hashes including 21/21 Royal artwork and four fonts PASS in dist. Actual navigation with temporary CSS-only Royal presentation: 26/26 measured screen/resolution cases within 2 px, 102 selected rectangle slots, zero measured scene overflow; last change only replaces the 12px Quick Play shape literal with the equal default shared token. Broad Core browser suite 3005/3005 PASS, 170 screenshots, zero uncaught browser errors. No gameplay, wallet, entitlement, production readiness, artwork bytes or Codemagic workflow changes. Geometry gate passes for these measured scenes; package material/visual approval and actual equipped-renderer behavior are not certified. Owner to run one isolated Royal Gold Device QA APK on the feature branch and test S24 Ultra; no production activation, no new artwork import required. Other skin production artwork/polish remains pending.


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
- Source checkpoint: f53a5e4. ui-p916-premium.css supplies one optical face/shadow recipe consumed by shared Back and migrated Neon Quick Play/Career and candidate controls. ui-p97-geometry.css shares Home cut/shape; theme-p916-premium.css holds package paint variables only. Existing Neon optical values and 230 ms press timing retained; candidate selected/danger/disabled/focus states and noninteractive pseudo-elements. Vault preview excluded from Home override. 465/465 regression; web/assets/fonts PASS. Browser/native QA pending; other Neon component layout remains reference, not yet fully migrated.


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
