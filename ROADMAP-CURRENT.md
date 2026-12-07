## P2.6 — Combined Quick Play regression and phone video QA (2026-11-26)

Evidence: run_regression_tests.log (7).txt — **271/271 PASS**, 0 failed/cancelled/skipped/todo, 3660.758ms; all eight P2 source tests 200–207 pass. Video 34744.mp4, 46.09s, 1080x2340, sequentially sampled. Home appears unchanged in recorded scenario. Quick Play (~8–24s) shows cyan secondary/violet selected material, all four sizes (9/21/37/57 playable cells), all three AI levels, preview updates and no visible Home overlay or clipping; 2 Players at ~22.5s hides AI level, returning to AI restores it. New game confirmation (~26s), return to setup (~30s), Grand AI game (~34s), Return to Home confirmation (~36–40s), Home/Career navigation (~41–44s). No full match/reward or local PvP match captured. No measured FPS, reduced-motion, smaller/landscape viewport, physical vibration or independently verified sound settings. Expected candidate 6e2a2d1; APK SHA not independently verified.

**Regression PASS; visual acceptance OPEN.** Review finds visually busy cyan/red arena background competes with preview, summary text over bright podium has weak separation, and grid/secondary labels merit contrast and legibility check on device. Recommend a limited P2.6a refinement (Quick Play only): restrained localized darkening/contrast, clearer preview summary, check actual renderer line readability, and keep board geometry, glass options, layout and frozen Home. No runtime changes in this QA record. Owner approval and next device test before freezing P2; P3 Career & Rivals follows. No new assets, Picsart credits or Actions.

---

## P2.5 — Animation & Interaction Polish (2026-11-25)

Implemented scoped Quick Play press feedback (984e1dc), CSS import and finite 180ms preview animation only when board size actually changes (21a2be1), with reduced-motion guard and cancellation of the prior preview animation. Existing screen-entry transition and global sound/haptic click handler retained, no duplicate feedback or delayed navigation. Corrected P2.3 base selector specificity so selected violet material can override it (a7b309f). Two source regression tests added (048a7c2); seven source checks passed. Full regression expected 271 tests; Android APK and actual motion/visual/audio verification pending. No Home changes, game rules, new art, Picsart credits or GitHub Actions. Next P2.6 combined manual Codemagic Cloud Test APK, verify Quick Play and frozen Home.

---

## P2.4 — Dynamic Board Preview (2026-11-25)

Implemented exact SVG miniatures for the four existing board sizes (fbf853f), scoped CSS (3e53e22, ec8e489), and higher 480x480 backing resolution for Core Neon setup preview using unchanged drawOpening/Renderer (d977887). Miniatures show 13/25/41/61 active cells, including four pre-owned tips; playable labels stay 9/21/37/57. Added decorative Arena preview heading, larger responsive preview, compact/landscape limits. Two source tests added (527c337). Source inspection confirms cell counts, two X and two O per miniature, stylesheet import and Home isolation; full suite expected 269 tests, actual Android visual quality, layout and performance pending. Existing board rules, save, navigation, Home and other skins unchanged; no new artwork, credits or Actions. Next P2.5 motion/feedback and combined P2.6 regression/Android QA.

---

## P2.3 — Quick Play Premium Glass Buttons (2026-11-25)

Source implemented: src/neon-p23-quick-glass.css (ea271f8), imported after P2.2 (c7e4e01), two focused regression tests (b3ddc8f). Visible Core Neon Quick Play only, including Back, mode/size/difficulty selectors and Start Match. Existing neonControls cascade layer and pseudo-elements reused; cyan secondary glass, violet selected options with check mark, brighter violet launch, diagonal facets, inset highlights, distinct keyboard focus, static active response and disabled dimming. No layout, Home, game rules, save, navigation, audio/haptics or asset changes; no new animations (P2.5 follows). Seven source checks PASS; full suite expected 267 tests, visual/computed-style and Android QA pending. No Picsart credits or GitHub Actions. Next P2.4 dynamic board preview, then P2.5 motion and combined P2.6 APK.

---

## P2.2 — Quick Play responsive layout and typography (2026-11-25)

Owner approved progression from P2.1 concept by requesting continuation. Source candidate: isolated src/neon-p22-quick-layout.css (b266106), imported after frozen Home styles (98924b7), two focused source tests (6c34cd8). Visible Core Neon Quick Play only: centered title, dedicated 70x44 Back slot, 2/4/3-column groups, larger labels and mode choices, flexible preview area, full-width launch action, compact portrait and two-column landscape variants. Explicitly hide AI difficulty in PvP. Preserve all existing HTML controls and JS game/save/selection/navigation logic; main.js change is CSS import only. Normal portrait intended to fit without scrolling; vertical overflow remains available on very short screens or enlarged text so launch stays reachable. No Home stylesheet/markup changes, new art, credits, Actions or paid builds. Six source checks passed (selector scope, import, hidden state, Home isolation, compact, landscape); full Node suite (expected 265 tests), computed layout and Android QA pending. Next P2.3 glass material, then P2.4 board preview and P2.5 motion, one combined P2.6 build.

---

## P1 CLOSED — Neon Arena Home Final Edition / P2 begins (2026-11-25)

Owner explicitly approved final Home after reviewing the P1.14.1 candidate and QA. Freeze Home runtime design at candidate 6641bbb44b0db90672c58aa7bb21ce8856ebd55b (source checkpoint; exact installed APK SHA not independently verified). Uploaded run_regression_tests.log (6).txt: 263/263 PASS, zero failures/cancellations/skips/todo, 3365.128 ms. Video 34740.mp4 (39.5 s) demonstrates one intro, aligned four live counters, six actions and named rivals, Continue, return confirmation and Home without intro replay, Career and Settings navigation, and exit confirmation. Visual acceptance is owner-approved, not measured 60 FPS or exhaustive device QA. Reduced motion, smaller/slower devices, high balances, physical sound/haptics and complete match/reward verification remain final QA tasks. Do not alter Home artwork, layout, header, controls or intro in P2; only fix verified regressions if needed.

P2 Quick Play starts with a visual concept for owner approval before runtime changes: preserve existing two game modes, four board sizes and three AI difficulties, actual board preview and Start match; match Neon glass material, cyan secondary and violet primary/selected treatment, clear labels, visible back action, no Home logo or overlay, no ordinary portrait scrolling. Preserve existing save/replace confirmation, settings persistence, Android Back, board geometry and game rules. AI difficulty only for AI mode. No new asset spend, GitHub Actions or paid build capacity. P2 implementation and device QA pending.

---

## P1.14.1 — Final Home HUD and combined build gate (2026-11-25)

Re-reviewed video 34738.mp4 (45.86s, 1080x2340) including sampled startup and return-to-Home frames. Owner requests one combined final build rather than further speculative redesign. In the prior video the coin icon sits above its number; P1.14.1 explicitly places icon and live number in row 1, caption in row 2, overrides inherited single-column grid, aligns the four counters, adds static avatar rim, restrained open navy-violet gradient, level/settings material, and 7px progress bar. Source 22b347c. No changes to game logic, live values, Home outer grid, artwork or intro. P1.14 test previously prohibited all grid-template declarations in the entire stylesheet; narrowed that assertion to the unchanged ambience section and added a separate HUD alignment/scoping test at 532045c. Source-level checks passed; full Node suite, Android compile and new device performance/visual checks NOT executed here. Expected 263 tests (259 original + one fixture test + two ambience tests + one HUD test). Run one manual Codemagic Cloud Test APK on feat/android-closed-test-core; no Actions, new credits or paid capacity. Acceptance: 0 failed tests, no startup flash/stutter, aligned real counters and high balances, settings reachable, six rival names visible, no clipping/scroll, subtle glint/pulse/dust only after intro, normal/reduced motion, gameplay and return Home without replay. 10/10 is an acceptance goal, not an established score; freeze Home only after owner confirms. Retain 9b51205 as prior visually accepted source baseline (exact APK hash unverified). P2 Quick Play after approval.

---

## P1.14 — Final Home polish candidate (2026-11-25)

Owner visually accepted P1.13.2 after video 34738.mp4, then explicitly requested one final Home iteration before freezing. Preserve baseline 9b51205; the prior Codemagic log had 224/259 PASS with 35 failures caused by the missing HUD children in the test fixture. P1.13.2 fixed the fixture and added one test; rerun log not received here. P1.14 adds a separate CSS file imported after P1.13.1, one decorative aria-hidden overlay, and two source tests (78d6741). Portrait Core Neon Home only: rival frames grow from 13vw to 15.2vw subject to six-column fit, only at heights >=741px; existing compact rule retained. Current rival uses a static filter plus opacity-only rim overlay instead of an animated filter. Logo glint, four small drifting highlights and existing podium contact-light opacity pulse run only on active visible Home after intro, with reduced-motion support. Glint animates background position briefly; Android performance is not profiled. No new raster assets, Picsart spend, gameplay, storage, navigation, HUD, button or intro changes. No GitHub Actions. Full regression (expected 262 tests if no other changes), APK and device visual/geometry/performance QA pending. Verify cold launch, no replay on return, all six names, compact portrait, no clipping, normal touch and reduced motion. If appearance or smoothness regresses, use baseline 9b51205. Freeze only after owner approves this candidate; Quick Play P2 next.

---

## P1.13.1 — Match approved HUD reference and isolate reveal (2026-11-25)

User P1.13 device QA on 070b2f8: **4 PASS, 2 FAIL, 1 NOT TESTED**. PASS borderless/centered header, logo/podium, touch response. FAIL readability/spacing and stuttering reveal; returning Home untested. Video 34733.mp4: at ~6s actual header uses small inline values (540 coins, 850 XP, 12 stars, 0 Brain Points); reference explicitly separates large values from labels. At ~4.4–5.0s controls hold dim then jump in brightness, visible in sampled video; exact GPU cause unverified. Source changes: real number and label elements with legacy inline strings retained for other skins/landscape; all four metrics share equal-width columns, large values and captions, open borderless design, larger name, existing settings and progress. Single existing startup curtain fades over prepainted static UI while hero stays above it; no per-row fades in portrait Core Neon, existing trace/wordmark timing retained. Footer now reveals together with controls. Header height increases, so hero may shrink slightly; geometry still responsive. No new assets or credits, no Actions. New focused source assertions; no full suite, browser screenshot or Android profiling run here. Require local regression and one combined APK QA; preserve accepted features, confirm narrow phone fit, unavailable counters, and return Home.

---

## P1.13 — Open HUD and smoother Home reveal (2026-11-25)

User phone video 34731.mp4 (1080x2340) shows an abrupt jump from dim to bright controls at the end of the reveal and rejects the framed, crowded header. Source response: replace the portrait Core Neon HUD presentation with an open borderless two-band arrangement (avatar/name/level/settings, then coins/XP/stars/BP), separate progress label/bar row, larger type and a subtle bottom separator, no metric tiles. Preserve all live fields and 44px settings target. Animation: opacity-only keyframes, linear .45s control fade with temporary opacity layer hint, backdrop completes earlier; remove Home row wrapper filters and continuous Play/rival idle filter pulses, retain static glass and press sweep. No asset, game, logo, or other-skin changes. Rendering cost is a plausible cause, not confirmed by profiler; Android frame pacing, narrow screens, long values and full regression suite need verification before release. No new paid credits or GitHub Actions. Single combined build only after local regression test.

---

## P1.12e.2 — Centered premium Home HUD (2026-11-25)

User requested combining the header and P1.12e.1 logo corrections in one Android build to conserve Codemagic minutes. Source fix: full-width border-box HUD, centered within its existing grid, explicit removal of legacy avatar minimum sizes and downward transform, compact balanced columns, centered live name/level/coins/XP/stars/BP, gradient career bar and 44px settings target. Cyan-violet glass gradient and restrained highlights, no added header height through oversized metric tiles. Hide legacy duplicate rival row and unavailable gems in this portrait Neon/Core layout only. No changes to live data, game rules, save, navigation, intro or other skins. Added focused source assertions and bounded P1.12e.1 CSS tests. Actual small-screen fit, logo and header together require Android QA. Full tests/build not executed here. No GitHub Actions or additional Picsart credits. One combined Codemagic build recommended after local regression tests.

---

## P1.12e.1 — Phone QA 34728.mp4 / logo-to-podium contact (2026-11-25)

**PHONE: two-light trace PASS and delayed Home reveal PASS (user marked); logo-to-podium placement FAIL (user marked).** Video shows coherent cyan/violet controls, full-width HUD, six rivals and working Career victory/reward/return flow in the recorded scenario. Other functional paths not exhaustively tested. At 6s the diamond tip sits near the front lip rather than near the center of the top surface; a dark rectangular residual backdrop is visible behind the wordmark. Source correction: move the existing aspect-ratio logo box upward by 2.5 percentage points of hero height, blend top/side/lower wordmark crop edges with intersecting masks, add soft screen-blended contact light at 76% of hero height behind the diamond. No duplicate podium; no new raster; scene/contact use the same fade at 2.12s and honor reduced motion. Do not alter successful trace/controls timing, header or buttons, game/save/navigation, other skins/landscape. Added two targeted source regressions, bounded the prior phase's CSS test. The chosen anchor and masking are calculated from video and not yet verified on a physical phone. Full tests and build pending. No Picsart credits or GitHub Actions.

---

## P1.12d — Activate verified local Neon Arena V2 (2026-11-25)

**ASSET PASS; SOURCE INTEGRATED; ANDROID QA PENDING.** User uploaded the optimized 1440x2560 WebP by PowerShell, commit 0706f1f, 286968 bytes, SHA256 4f3448c8d2bfbdb50b240ed1c0813b16d74aeae9fe935e8032b3a353c8632a03. Repository blob verified against local Git blob 14fe3f440fc6b14412a87ded04be38c3f870c0f8. Portrait Neon Core Home now uses V2 offline: upper 45% mapped to actual hero row, lower crystals to footer, continuous navy middle. Existing logo and wordmark share a responsive aspect-ratio box with diamond tip near the photographic podium; hide the redundant vector pedestal only in this layout. Fade scene after trace; preserve P1.7b timeline and reduced-motion behavior. Add local preload and decode, retain H6 for legacy/landscape. No changes to game mechanics, storage, buttons, currency, other skins or navigation. Two additional source tests including binary SHA256, updated startup assertion. Alignment, aspect ratio, small-height clipping and animation require physical Android QA; full npm tests/build pending. No new Picsart credits or GitHub Actions. Next P1.12e combined test APK.

---

## P1.12c — Home color harmony (2026-11-25)

User approved adapting the Home palette to the new Picsart Neon Arena V2, rather than generating another background. Source: cyan/blue secondary glass and violet/magenta Quick Play, Career and Skin Store, matching the approved concept; header rim and progress gradient, launch lights, vector rim and orbit harmonized. Original red X and cyan O symbols, board cells, wordmark raster, gameplay palette, rules, economy, rival artwork, layout, and all other screens remain unchanged. Updated color-specific assertions to the new palette without removing interaction/layout checks; added two source tests. P1.12b artwork generated for 3 credits (659 left at generation), URL https://gcdn.picsart.com/pipeline-output/68d80a15-a3c9-4d1e-bb72-6507b03e7a69.webp, 1440x2560 WebP. Binary retrieval blocked in current environment (DNS and download failure); actual palette sampling and offline asset integration pending original file upload. Existing local H6 background is deliberately retained until the new WebP can be committed and alignment verified; no external runtime URL. Color choices are based on approved mockup, not measured V2 pixels. No additional Picsart spend, no GitHub Actions. Full tests, Android compile and device QA pending.

---

## P1.12a — Approved premium reference, full-width three-group HUD (2026-11-25)

User approved the visual mockup. First source implementation: full-width Neon Core portrait header, identity/avatar/level/coins group, XP and career progress group, stars/Brain Points group, existing Settings icon on right. Bright glass edge and no new counters or duplicate IDs. Help stays in the existing lower footer. Existing six Core actions and unavailable Gems/Infinity features remain unchanged; mockup is a visual target, not an expansion of release scope. Existing game logic, native navigation, startup sequence, other skins and landscape untouched. Header uses existing nodes and scoped display:contents; explicit accessible name for progress. P1.12b new offline background/pedestal artwork is a separate asset gate, not yet integrated. Two new source tests; physical layout and full regression/build pending. No GitHub Actions.

---

## P1.11 — Integrated Home source review / combined APK gate (2026-11-25)

**SOURCE INTEGRATED; FULL REGRESSION AND PHONE QA REQUIRED.** Found three concrete integration defects: legacy rival caption pseudo-element and clipped 25px name plate could survive P1.9; P1.9 test read all following CSS and would fail after P1.10 introduced grid declarations; removing the startup intro could restart the older P1.2 Home entry fade. Fixed explicit Core-only caption reset, bounded phase-test slices, and startup-settled marker/timeout cleanup (normal showHome clears it). Neutralized old portrait -7px row offsets and 1.08 logo scale to reserve the actual hero box for the new pedestal; no changes to logo lattice or Home background artwork. Added three integration source regressions, extended startup VM assertion. All six prior Home polish objectives now implemented in source, NOT accepted as phone PASS. Combined Codemagic APK is the next gate. Verify test suite, compilation, cold/warm startup, 2-point trace then logo then UI, no replay or duplicate fade, platform visible, buttons/disabled Continue, six rivals and HUD, no clipping/scroll on device, Android Back, game/save/other skins. No GitHub Actions, no Picsart credits. Browser/WebView pixel QA and full npm suite not run here; repository connector provides source but no execution runner.

---

## P1.10 — Organized and readable Home HUD (2026-11-25)

**SOURCE IMPLEMENTED; ANDROID QA PENDING.** Reorganized the existing Neon/Core header into an explicit responsive grid: avatar and player identity, larger XP and stars, coins and Brain Points on their own aligned row, 44×44 CSS-pixel Settings control, separate level/progress label and a 6px progress bar. Added restrained glass panel material and tabular numeric styling. Preserve existing safe-area padding, original DOM IDs, actual wallet/XP/daily/career values and Core campaign cap. Gems remain hidden because Core has no active Gems currency; no fictional balances or duplicate counters. CSS only; no changes to gameplay, save data, native navigation, other skins or other screens. Added two source regressions. Physical QA required at 360/393/412px, compact height, long names, high balances, unavailable data, safe area and non-scrollable Home. Next P1.11 integration review and combined APK. No GitHub Actions or Picsart credits.

---

## P1.9 — Larger Home rival portraits and plain names (2026-11-25)

**SOURCE IMPLEMENTED; ANDROID QA PENDING.** Updated the six existing Neon/Core Home rival portraits to fit almost the full width of their six equal columns (up to 68px, with a compact portrait-height fallback). Retain the original local character artwork, diamond frames and real Career state. Names are plain text without plates, border or shadow boxes and can wrap instead of clipping Grandmaster. Current rival uses a cyan glow on its outer diamond frame (not the clipped image), with reduced-motion support; locked portraits are less excessively dim and remain identifiable, defeated rivals retain a subdued gold state cue. Six Home images now load eagerly with async decoding so they can be ready sooner when the startup intro finishes; Career images remain lazy. No changes to progression, names, saved data, navigation, other skins, Career screens, Home grid structure or asset generation. Added three source regressions. Verify 360/393/412px portrait and compact height, all six names visible, actual current rival, no overlap with buttons or Help. Next P1.10 header, then P1.11 combined QA. No GitHub Actions, no Picsart credits. Full tests, APK and phone QA not yet run.

---

## P1.8 — Faceted luminous glass Home controls (2026-11-24)

**SOURCE IMPLEMENTED; ANDROID QA PENDING.** Following user reference `34697.png`, revised the EXISTING `src/neon-p1-material.css` in the same `@layer neonControls`, not another competing style layer. Six real Home buttons now use brighter beveled rims, diagonal translucent facets, stronger top and bottom specular highlights, internal glass depth and dark centers for readable text. Play remains cyan-primary; Career and Skin Store get coral glass accents, other controls cyan; disabled Continue remains muted. Apply external glow to existing action rows so the child clip-path does not cut the entire shadow off; How to play receives matching compact glass treatment. Preserve P1.6 ::after press sweep, existing button geometry and all other screens. No art assets, layout, navigation, game logic, startup sequencing or Picsart credits changed in this step. Added two P1.8 source regressions. Existing P1.3/P1.5 paint-only checks retain their prior invariants. Next: P1.9 rivals, P1.10 HUD, then combined Android QA for P1.7b–P1.11. Full test/build and physical phone visuals still pending. No GitHub Actions.

---

## P1.7b — two-light logo trace and delayed Home reveal (2026-11-24)

Video `34694.mp4` shows the new startup guard functioning and logo assembly visible, but Home controls appear before the logo is complete. User requests two light bodies drawing the logo first, then the rest of the screen. Reference `34697.png` is a style reference, not a replacement of the current cyan/coral X/O artwork or current Core six-action layout. Implemented in source: dark launch cover with two points instead of a static logo; two SVG light sources move along complementary exact perimeter halves and draw synchronized cyan/coral traces; existing logo rim/cells/X/O, orbit, wordmark and a new luminous vector pedestal appear next; Home background and actual HUD/buttons/rivals/footer reveal last (~2.7–3.05s). One-time document startup only; normal navigation remains static. Native Android OS launch icon remains OS-controlled. Reduced motion skips optional intro. No new raster assets or Picsart credits. Remaining Home polish: stronger glass/reflections, larger rival portraits with plain names, organized wallet/XP/level header. Full npm tests, Android build and video QA pending; no GitHub Actions.

---

## Regression build unblock — 2026-11-24

Codemagic log `run_regression_tests.log (4).txt`: **236 test results, 235 PASS, 1 FAIL**. All six dedicated startup source assertions passed, but `tests/input.test.cjs` failed as a suite after four asynchronous unhandled rejections: the VM window does not provide `matchMedia`. The new startup callback set its internal revealed flag before calling the unsupported API, so an exception could also leave the launch cover visible. Fixed the production capability check: missing/throwing media query or reduced motion skips optional logo assembly, while Home still reveals. Normal supported non-reduced-motion Android behavior is unchanged. Added an executable VM regression covering all four cases and early-click cleanup. No changes to artwork, timing, Android native splash or gameplay. Full regression run and APK compilation remain pending; device QA for P1.6a/P1.7 is still blocked. No GitHub Actions.

---

## P1.6a / P1.7 follow-up — Android video 34690.mp4 (2026-11-24)

**PHONE FAIL at prior source; NEW SOURCE FIX, QA PENDING.** Video first launch shows old complete Home preview then blank navy then Home; second launch shows Android icon/black then partial dim labels before Home. Likely native Task Snapshot plus WebView visibility race; source confirms visibility can be overridden by descendants and P1.3 `!important` animation overrides the logo wordmark. New source: explicit navy native splash/window/WebView background and AndroidX splash setup, API 33+ recents screenshot opt-out (Overview preview becomes generic; ordinary screen recording unaffected), opaque Web launch guard with branded cover and retry rather than exposing incomplete UI on main-module failure, and temporary startup-only 1.7-second logo assembly with rim, cells, symbols, orbit and wordmark. Removes obsolete P1.3 conflicting animation. No wallpaper, board geometry, gameplay, saved data, button layout or Back changes. Existing old OS snapshots may persist until task recreation. Full regression suite and Android compilation, then fresh and warm launch phone QA required; do not claim PASS yet. Do not use GitHub Actions. P1.8 remains blocked until startup QA passes.

---

## P1.6a follow-up — gate existing logo animation on first visible frame (2026-11-24)

Source inspection after the reported startup/absent logo motion shows that the existing P1.1 logo animation can run while the initial WebView guard hides the app. Added the readiness flag to the three existing logo animation selectors so the rim, symbols and wordmark start only after the guard releases, plus a regression assertion. No timings, geometry, artwork, buttons, navigation, native splash or game state changed. This is NOT the P1.7 startup-only assembly; replay on later Home returns has not yet been addressed. The native startup flash is not confirmed resolved. Full regression/build and cold-start phone footage required; no GitHub Actions.

---

## Android regression build unblock — 2026-11-24

Codemagic `RombMaster Cloud Test APK` for source `46aec69` stopped at `npm test`: **232 tests, 230 PASS, 2 FAIL**. The uploaded `run_regression_tests.log (3).txt` identifies exactly two obsolete test assertions, not demonstrated application regressions: `tests/neon-career-clarity.test.cjs` test #150 still expected the old 300×533 `neon-home-calm-300.webp` despite approved P1.4 switching to local 893×1600 `neon-home-h6.webp`; `tests/neon-p1-transitions.test.cjs` test #162 assumed an adjacent Home visibility pair despite P1.6 intentionally inserting `clearNeonHomePress(document)` between those two assignments. Updated ONLY those test expectations and strengthened offline-art checks. No changes to application logic/CSS/assets or any runtime behavior. Source-level preflight verifies both fixes match current code, but **all 232 tests must be rerun in Codemagic**. No APK and no Android PASS are claimed yet; do not start P1.7 until build and cold-start recording pass. Build manually in Codemagic on `feat/android-closed-test-core` using the `RombMaster Cloud Test APK` workflow; do NOT use GitHub Actions.

---

## P1.6a — Eliminate WebView startup FOUC before P1.7 (2026-11-24)

**CODE IMPLEMENTED; ANDROID QA PENDING.** Startup footage `34665.mp4` around 0.9s shows a partially styled default Home (small diamonds, placeholder regions) before the final Neon screen. `34667.mp4` around 0.58s shows a partly rendered/dim Home before full graphics. The current HTML displays visible menu DOM while most Neon styles load through JS imports; this creates a first-paint race. Android splash configuration also immediately exits (`launchShowDuration:0`). This is not the planned logo animation.

Added an INLINE Core-only launch visibility guard at the start of the HTML head. The app remains over a matching dark-navy background until the main module initializes the UI and local `neon-home-h6.webp` + `neon-home-logo.webp` are decoded; assets are preloaded in HTML. JS reveals at most after 2 seconds, with an additional 3-second HTML fail-open so errors cannot leave a permanently blank screen. Only the Core initial display is gated; other editions unaffected. No navigation, layout, button, Continue, Back, saved game, P1.6 press animation, native theme or splash config changed. **P1.7 must assemble the logo once on initial launch AFTER the ready flag and never replay on Home navigation.**

Added source regression test `tests/neon-startup-firstframe.test.cjs`. **Full npm tests, Vite build, Codemagic and Android phone QA are still PENDING.** Validate cold start/warm launch, no briefly unstyled Home or missing Continue, no prolonged blank screen, no logo re-animation on return, Quick Play/Career navigation and Android Back. No GitHub Actions.

---

## Neon Polish P1.6 — Home press microinteraction (2026-11-24)

**IMPLEMENTED IN SOURCE; TEST/APK/PHONE QA STILL PENDING.** On Android Core + Neon Home six action buttons, pointerdown triggers an immediate 230ms press effect rather than relying on a nearly invisible :active-only style. CSS scales slightly inward (0.963) then recovers while a pair of Cyan light sweeps travels from the outer ends toward the center using a reusable `::after` surface behind the text. Existing `::before` glass and P1.5 button materials are preserved. The short press class is cleaned by animationend/cancel and when returning Home; repeated touches restart it. Keyboard Enter/Space and screen-reader synthetic click are also supported. Disabled Continue, nonprimary/right click and other skins never animate. Reduced-motion suppresses animation.

Source files: `src/neon-home-press.js` (no timers; capture listeners only for feedback), `src/neon-p1-press.css` imported after existing P1.5 styles, and minimal wiring in `src/main.js`. **No extra sound/haptic trigger**: the existing document-wide click handler already calls `Native.vibrate('light')` and `Game.playButtonSound()` with the user's existing preferences. No delaying or intercepting clicks, no new image assets, no button/layout/background/logo, game rules, save data or Android Back changes.

New `tests/neon-p16-press.test.cjs` covers simulated input paths, cleanup, reduced-motion, scope and unchanged sound/haptic ownership. This is not a completed build: full `npm test`, `npm run build`, Codemagic APK and physical device video are still required before marking Android PASS. Check rapid Home→Quick Play and Home→Career transitions, keyboard, disabled Continue, no blocked taps and no layout jank. P1.7 next: longer one-time logo assembly **only on initial app startup** (not each Home return). No GitHub Actions.

---

## Neon Polish P1.5 — brighter primary Play, calmer secondary Home glass (2026-11-24)

**IMPLEMENTED IN CODE; ANDROID VISUAL QA PENDING.** Following the approved sequence P1.4 -> P1.5 -> P1.6 -> P1.7, revised the EXISTING `src/neon-p1-material.css` rather than stacking another competing CSS layer. All styles remain inside the named `@layer neonControls`, scoped to Neon + Core + visible premium Home two rows. Secondary Continue, Daily, Career, Profile and Skin Store receive a darker navy glass face and subdued rim with highlights concentrated at their upper corners. Play has a distinctly lighter cyan-blue glass face, brighter cyan light on BOTH upper corners, a slightly thicker luminous rim (via inset 3.25px), clearer label and cyan icon, and stronger but restrained 3.8s cyan breathing halo. No permanent flashing of other controls. **No button geometry, sizing, grid columns, backdrop, logo, rivals, saved-game state, game rules, navigation or Android Back edits.** Existing `prefers-reduced-motion` remains. P1.6 will add the more noticeable light-sweep/ripple touch feedback separately; P1.7 will change logo to startup-only assembly.

Updated the historical P1.3 test to reflect the improved layered radial-gradient material and new pulse and added `tests/neon-p15-material.test.cjs`. Checked source constraints; full `npm test`, `npm run build` and Android APK test still REQUIRED. On the next phone test compare Play vs Continue/Daily in a static screenshot at 360/393/412px, first load with disabled Continue, label contrast, highlight isolation and existing pressed feedback. If Play still does not stand out, inspect computed `--rim`, `--face`, `::before` and `filter` in Android WebView rather than adding more arbitrary overrides. No GitHub Actions.

---

## Neon Polish P1.4: stable Continue and crisp offline Home (2026-11-24)

SOURCE IMPLEMENTED — FULL TEST/ANDROID QA PENDING. User video 34667.mp4 shows Continue disappearing on the first render and a pixelated Home background. Root cause of Continue: Game.init refreshes saved-game button BEFORE syncSkin assigns data-skin=neon; P0.1 incorrectly depended on this skin flag. Core always uses Neon, so Continue now uses data-edition=core alone; visible but disabled on empty save, enabled on resumable save, never removed from first Home row. Non-Core editions retain original behavior. Added a first-launch regression test.

The current Home override scaled a 300×533 local `neon-home-calm-300.webp` (4266 bytes). Changed Home only to already bundled `neon-home-h6.webp` (893×1600, 117884 bytes) plus a subtle navy readability gradient; no blur. The high-resolution composition is from the same Neon arena family but has more visible crystalline geometry and reflections. Other screens, buttons, game saves and Android Back unchanged. Updated tests expecting the old low-resolution image and startup condition. No Picsart credits or network are needed.

This change is NOT device-verified. Before marking PASS run npm test, npm run build and a manual Codemagic `RombMaster Cloud Test APK` (not GitHub Actions). Verify no Continue gap at fresh install, after finishing a match, and when resuming; check art sharpness/readability at 360/393/412px; ensure Quick Play remains isolated and Back unaffected. Next: P1.5 premium Play/button contrast; P1.6 touch ripple/press animation; P1.7 one-time logo assembly on launch.

---

## Neon Polish P1.3 — premium Home button material (2026-11-24)

IMPLEMENTED IN SOURCE; ANDROID QA PENDING. Latest phone video 34665.mp4 showed Play insufficiently prominent, flat secondary Home buttons and a wordmark dimmed too long on returning Home. Root cause: named cascade layer neonControls applies important --rim/--face and background values, so earlier P1.1 --neon-action-* settings did not reliably affect the final rendered surface.

Added isolated src/neon-p1-material.css, imported last, reopening the EXISTING neonControls layer. Strict scope: Android Core / Neon / visible premium Home / two rows of action buttons. Secondary buttons use darker navy glass, subtle cyan/coral rim and upper-corner reflection; Play has brighter cyan-focused rim, illuminated face and icon. Re-tuned the EXISTING single 3.8s Play pulse to cyan (not pink). Existing wordmark now fades from 68% to full opacity within 260ms after a 120ms start. Reduced-motion disables those effects. No layout, button dimensions, backgrounds, rivals, Career, Quick Play, gameplay, saving, score, native Back, sound, haptics, other skins or GitHub Actions changed.

Added tests/neon-p13-material.test.cjs checking actual cascade variables, load order, scope, unchanged native Back/Continue and reduced motion. Commit preflight checks source structure only. Full npm test, npm run build, Codemagic APK and phone QA NOT RUN here. Next gate: run full suite and build, manually build RombMaster Cloud Test APK, and compare Play vs Continue/Daily, dim disabled Continue, icon readability, logo reveal, two fixed rows and Back at 360/393/412px portrait. Do not mark device PASS until actual evidence.

---
## Neon Polish P1.2 — safe entry transitions for Home / Quick Play / Career (2026-11-23)

**Source implementation candidate; device QA PENDING.** Added isolated `src/neon-p1-transitions.css` after P1.1 styles, limited to Android Core + Neon. Home **foreground controls/rivals/help** fade from 72% and move only 6px to their existing position over 220ms; the wallpaper and animated logo remain anchored. Quick Play and Career content separately enter with a 7px fade/slide over 220ms. On small-height devices this is 170ms; `prefers-reduced-motion: reduce` disables transitions. The existing navigation still hides the old screen **immediately**, reveals the new screen **immediately**, resets scroll position and responds to Android Back without delay; this change does not modify JS handlers, DOM order, game rules, saves, audio, vibrate, or other skins. P1.2 uses CSS-only animation of already-visible content: there is no delayed exit animation and no overlay swallowing taps. The new source test `tests/neon-p1-transitions.test.cjs` asserts scope, load order, 220ms effects, reduced-motion and hidden view invariants. **No `npm test` / `npm run build` or Android APK executed yet**, so do not mark visual polish PASS. Suggested next gate: run full test suite and build, manually generate Codemagic `RombMaster Cloud Test APK` from this branch, then check Home→Quick Play→Back→Career→Back and game→Home on 360/393/412px portrait, including reduced motion. Protect P0.1 disabled Continue and P1.1 Play/logo. No GitHub Actions.

## Neon Polish P1.1 — Home primary CTA and controlled microinteractions (2026-11-23)

**Source implementation only; Android QA PENDING.** Preserves the approved Home geometry, the two rows of three buttons, six rivals, locally approved artwork, existing X/O logo, disabled Continue behavior and working Android Back. New isolated file `src/neon-p1-home.css` imports **after** the existing Neon styles from `src/main.js` to avoid reworking broad legacy CSS rules. Neon Android Core visible Home only: Play uses a tuned cyan/red rim, dark-glass inner fill, stronger word contrast and **one** subtle 3.8s breathing glow; active Home buttons compress slightly (~150ms), with a short light response; hover only applies on fine pointers. The existing calibrated logo animates in a short rim -> symbols -> wordmark sequence (~1s total) when Home becomes visible. Reduced-motion disables the animations and transition delays. No changes to underlying button handlers, sound/haptics, scroll behavior, AI, scoring, saves, Career, Quick Play, other skins or native Back. Source regression test `tests/neon-p1-home.test.cjs` added; full `npm test`, `npm run build`, Codemagic APK and handset PASS not yet verified. Next: run the test/build gate and visually inspect Home across 360/393/412 px before P1.2 screen transitions. Avoid GitHub Actions.
  
## Neon Polish P0.3 — typography, contrast and icon legibility (2026-11-23)

**Code candidate committed; handset QA PENDING.** A small refinement after P0.1 Continue slot and P0.2 controlled cyan/red palette. Raised minimum label sizes in the Home action row, Quick Play headings/subtitles, Career level-status copy and gameplay bottom action captions. Increased SVG icon stroke weight and improved text/icon contrast in Home, Quick Play and result actions. CSS only: `src/neon-screens.css`, `src/skin-store-compact.css`; one regression test. **Preserved** the Home grid geometry, button widths/heights, backdrop, existing Neon button material, Android Back, saved data and game rules. Disabled Continue was intentionally excluded from the enabled-text emphasis. QA gates P0.1–P0.3 remain unverified on phone. Before accepting: run full `npm test`, `npm run build`, generate APK manually with Codemagic (never GitHub Actions), check 360/393/412px portrait. Pay attention to three-column Home (Continue and Skin Store), four-column Quick Play labels, Career state captions, and in-game Undo/Restart/Sound/Home. No claim of compiled/tested device PASS.

## P0.2 Neon palette audit — first controlled color pass (2026-11-23)

**Implementation candidate, NOT device-approved.** Following the rejected broad Build #48 material rewrite, this pass updates existing color variables/gradient stops in `src/skin-store-compact.css` and `src/neon-screens.css` only. Candidate tokens: cyan `#2DE6F4`, red `#FF5965`, navy `#0A1C30`, text `#F3FAFF`. Removed the conspicuous pink/magenta accents from existing Neon button-rim sources; kept a cyan default for Home, and gave Home **Play** a differentiated red rim. Selected Quick Play and dialog primary buttons also use red, while the existing button silhouettes, border widths, positioning, face overlays, font sizes and interactions are unchanged. **No new universal button override, no animation or DOM layout change**; other skins untouched. Added a source regression test. Device gates NP-01 and NP-02 remain PENDING (check color, contrast, disabled Continue, Play hierarchy, Quick Play selected states, Career, game controls, results and dialogs). Run full `npm test` + `npm run build` and then one Codemagic APK for phone comparison before accepting. No GitHub Actions.

## P0.1 — Fixed Home Continue slot after victory (2026-11-23)

Separate from the Build #48 rejected button material, `Game.refreshSavedGame()` previously set `continueBtn.hidden = saved.status !== 'ready'`. Thus a finished match intentionally removed the first button, visually breaking the 3-wide Home row. Android Core + Neon now reserves the exact same Continue element and **disables** it when no resumable save exists; the button is visibly dimmed with the existing CSS shape, no alternative action is triggered, and a short title/accessible label explains why it is unavailable. When a save exists it is enabled as before. Other skins/editions preserve their old visibility behavior. The regression test checks that an empty-save Continue is disabled; other saved-match tests remain. **QA: source-only change, APK/phone verification PENDING.** Start next with systematic Neon palette/button component audit (P0.2); do not add broad CSS overrides until the Home flow and rendering are checked. No GitHub Actions.

## Neon P0 Build #48 rollback (2026-11-23)

User reviewed `34638.mp4` (~42.8s) and **rejected** the P0 visual materials from `54e29e3` (Build #48) due to weak first impression and a missing Home first-row item after a match. This is a **non-destructive source rollback** to the pre-P0 styling/test versions from `1d4c273`, not a force-reset: only `src/neon-screens.css` and `tests/neon-build40-followup.test.cjs` are restored; the established documents and later build records are preserved. Root cause of the vanishing Continue tile is separate, preexisting behavior in `src/game.js:refreshSavedGame()`: hides the control if no resumable save, which breaks stable Home visual hierarchy after victory. Track it as P0.1; do not equate missing Continue with lost saved progress. Resume Neon Polish in small testable increments and never change gameplay/AI/profile state, other skins or native Android Back. No GitHub Actions. Rollback commit itself was not yet compiled or tested on a device.

# NEXT — RombMaster Android 1.0 / Neon Polish (design and UX handoff, 2026-11-23)

Codemagic build **#48** finished for `54e29e3`. `RombMaster-Cloud-Test-48.apk` (27.89 MB) is ready for physical-device QA. [Build and artifact](https://codemagic.io/app/6afc82905eb39306a8e3c3fa/build/6b04b76fd17d55100e0f7978)

**P0 candidate implemented from 1d4c273.** Compare the candidate with the previous APK on the same handset before accepting the palette. Next gate: NP-01, NP-02 and Home hierarchy in NP-03. P1–P3 remain planned.

**Original handoff.** This is the prioritized proposal distilled from the latest physical-device walkthrough `34636.mp4` and the user's request to make RombMaster more visually polished, distinctive, animated and intuitive. Continue implementation in ChatGPT Work. Base repository `Aleksandar1105/RombMaster`, current working branch `feat/android-closed-test-core`; start from the actual HEAD when Work begins (do not assume a hard-coded SHA). **Do not use GitHub Actions.** Use manual/local tests and Codemagic `RombMaster Cloud Test APK` for Android verification.

## Product direction / non-negotiable design boundaries

- **Refine, do not restart.** Preserve the accepted Neon dark-blue arena, locally bundled Home background, cyan/red X/O identity, geometric/hexagonal button silhouette, Home logo, six rivals and the current feature set. Keep existing save files/progress, player slots, Career gameplay and AI, Quick Play, Daily, Shop, Back behavior and monetization roadmap unchanged unless a later explicit decision requires it.
- **Avoid visual noise.** Keep background darker and quieter behind information. Give one clear focal point per screen; controlled bloom/depth rather than every element blinking. No new backgrounds, logo replacement or Picsart credits required for the initial polish. Use CSS/SVG/Canvas animations and crisp, scalable UI.
- **Navigation:** Home always fits portrait without vertical scrolling; two rows of three buttons remain (**Continue / Play / Daily**; **Career / Profile / Skin Store**), followed by six rivals and How to Play. Quick Play is an independent view; never show Home behind it. Android Back already behaves correctly on device: protect this regression.
- **Proposed color tokens (design candidates, not yet signed-off implementation):** Neon Cyan `#2DE6F4`, Neon Red `#FF5965` (stronger red, less pink), Deep Navy `#0A1C30`, Text White `#F3FAFF`. Define tokens centrally, verify all Neon controls/states, ensure text contrast and consistency before sweeping replacements. Keep other skins unaffected.
- **Performance and accessibility:** target responsive animation at ~60 fps on supported phones (measure, do not promise), avoid animation-induced input delay, preserve ~44px+ touch targets and readable labels, honor `prefers-reduced-motion` / comfort settings, and keep essential assets available offline.

## Execution order and acceptance gates

### P0 — Foundations: unified Neon visual language (first implementation batch)
- Audit all Neon buttons, selected/unselected/disabled states, typography, borders, gradients, icons, result controls, secondary screens and legacy image-based chrome. Replace inconsistent pinkish mixed borders with a coordinated cyan/red system only after a side-by-side phone comparison.
- Establish one reusable button surface: dark glass/navy face; subtle inner reflection/edge light; measured outer glow and depth; readable white type; cyan as default interaction accent, red as X/active/important accent. Choose a visibly stronger **Play** CTA while keeping existing geometry and button order.
- Define shared scale and motion tokens; avoid the existing cascade of per-screen CSS overrides. Where feasible isolate polish styles in a maintainable layer without rewriting game logic.
- **Gate:** all buttons are visually unified across Home, Quick Play, Career, Profile, Skin Store, gameplay, dialogs and Results; icons and labels remain readable; selected/disabled states unmistakable; no inherited raster duplicates; no new overlap or Home scroll.

### P1 — Home + Quick Play first impression
- Make **Play** the visual focal point (clearer fill/inner glow + discreet slow breathing pulse); Continue and Daily secondary. Keep the two existing 3-wide button rows, six portrait rivals and How to Play.
- Add a *brief entrance sequence*: diamond highlights → X/O → RombMaster wordmark, then settle. Never continually animate all components. Make buttons react on press with small compression + inward light sweep + existing short sound/haptic response, roughly **120–180 ms**.
- Use light transition/fade+small offset between Home/Quick Play/other subpages, roughly **200–250 ms**; avoid UI jump or stacked screens.
- **Gate:** immediate visual focus on Play; balanced, non-scrolling Home; rivals current/defeated/locked clearly distinguished; Quick Play opens at top without Home content; single-tap input and Android Back remain correct.

### P2 — Career clarity and child-friendly flow
- Replace the confusing stacked navigation/dual arrow pairs and oversized, largely empty level tiles with one intuitive chapter/rival selector: **6 opponents, 5 levels each in Android Core (1–5, 6–10, ... 26–30)**, large current chapter/rival header and a clearly visible progress indicator.
- Compact, legible level cards use *number + stars/check + state*; completed in color, current highlighted with an unmistakable **Play Level N**, future locked and dimmed. Replace tiny explanatory copy with meaningful large labels and simple visual symbols; show mission details on selection instead of cluttering the level overview.
- Keep the mission preview with a single dominant **Start Match** CTA and a clearly named Back control (not an arrow alone). Display completion and next unlock information *inside Career* in a child-readable presentation, not as tiny Home rival subtitles.
- **Gate:** a child can identify current level, completed levels, locked levels and the next action without explanation; saved progress/maps unchanged; current rival/chapter across screens is consistent.

### P3 — Gameplay feedback and results
- Preserve board and rules, implement short nonblocking line-draw glow (~**120–180 ms**), cell ownership fill + X/O highlight (~**200–300 ms**), score bump on capture, subtle particles traveling toward scoreboard and **Extra Turn** cue (~**400–600 ms**). Active player is always evident.
- Refine Undo / Restart / Sound / Home visually; their behavior stays unchanged. Victory/defeat: reveal/reward animation, crystal shine and optional XP/count-up, total celebration about **900–1200 ms** without blocking further interactions.
- **Gate:** a move can be made immediately even if effects from a prior move are still playing; turn/game rules and scoring unchanged, no ghost input, no audio buildup or seizure-like flashing.

### P4 — Device QA and release gate (after each completed batch)
- Run local regression suite and production web build before every manual Codemagic APK; no GitHub Actions. Test both fresh and returning player, saves, Career 1–30 states, Home/Quick Play, Daily, store, sound and vibration, Android Back/exit confirmation, results, offline background loading and viewport variants.
- Compare at least 360px / 393px / 412px portrait with representative Android hardware; check FPS/perceived jank, tap latency and reduced-motion fallback. Use explicit PASS/FAIL/BLOCKED and screenshots/video per milestone. Never mark anything PASS merely because code compiles.
- Roll out in small reversible commits: visual tokens & CTA → Home transitions → Career overview → gameplay/rewards. Update all three status docs after each gate. Avoid unrequested new assets or changes to other skins.

**Work restart prompt:** “Продолжи со RombMaster од GitHub `Aleksandar1105/RombMaster`, гранка `feat/android-closed-test-core`. Прочитај `ROADMAP-CURRENT.md`, `DEVELOPMENT_STATUS.md`, `QA_STATUS.md`, почни со P0 Neon Polish, зачувај ги Home и Android Back регресиите, направи тестови и нов APK преку Codemagic, без GitHub Actions. Не означувај QA PASS без реална проверка.”

---

## Codemagic regression log #2 — obsolete Career label assertion · 2026-11-23

The uploaded `run_regression_tests.log (2).txt` contains 205 tests: 204 PASS, 1 FAIL. Test 128 (`multiple local players keep match saves and Career progress independent`) stopped at `tests/input.test.cjs:409` because the expected legacy text `0 / 100 levels cleared · Level 1 unlocked` no longer matches the intentional new label `Completed 0 of 100 · Next: Level 1` in `src/main.js:renderCareerProgress`. The test is updated to check the actual new text, while its meter, per-player stored data, saved games and switching assertions remain unchanged. No game logic or UI modifications in this commit. The uploaded log reflects the earlier candidate, and the full suite / Android build must be rerun on this commit before claiming PASS. No GitHub Actions.

## Core Career presentation mapping audit · 2026-11-23

The visual Career chapter and rival label for Android Core are now derived from the same 5-level grouping as the six Home rivals (1–5 / 6–10 / 11–15 / 16–20 / 21–25 / 26–30). This changes presentation only, not underlying Career gameplay, AI difficulty, persistent world data or rewards. Optional chaining on DOM querySelector protects lightweight test stubs. Verify chapter labels, per-rival locked/cleared/current states and mission screens in Android. No handset PASS claimed.

## Regression test sync · 2026-11-23

The previous background-trial regression test still expected the temporary Picsart URL and searched beyond the Home-only section. It now checks the locally bundled WebP and scopes its assertions to the background trial block, without incorrectly inspecting newer Career polish CSS. Phone/regression suite still pending; no automated PASS claimed.

## Android Core UI polish gate · 2026-11-23

Owner screenshot/video review: accepted Home background, requested offline local image, lift Home hero and both button rows by 7px, improve rival title and hide level-range subtitles on Home, smaller Help. Neon controls across screens use less magenta / more coral-red in the rim while keeping cyan. Back button visible as '← Back'; native Android Back behavior unchanged. Career overview: compact selected / completed / locked cards, simpler labels and progress indication, clear 3-step navigation, centered chapter navigation; Career mission condensed, clearer caption. Core rival collection follows 6 groups of 5, without mutating saved 100-level data. The asset at public/assets/premium/master/neon-home-calm-300.webp is a locally bundled, aggressively compressed 300px wide WebP test asset derived from the accepted artwork; validate quality on phone and replace with higher-resolution local artwork before final release if needed. No CI claim until tests + Android QA rerun. GitHub Actions not used.

## Neon Home background trial · 2026-11-23

User approved trying the newly generated subdued blue/coral Neon chamber background, ONLY on the Home screen. Added a final CSS override in `src/neon-screens.css` scoped to the visible Neon premium Home hub, replacing the old split Home wallpaper with a single portrait composition and a dark fallback. The HUD, button styling/positions, hero wordmark+X/O board, six rivals/statuses, Help, Quick Play, game, result panel and all non-Neon skins are unchanged. Source artwork is stored durably in Picsart Drive as `rombmaster_neon_home_trial.png` and referenced through a Picsart-hosted URL during this test. This source needs network at runtime; before release, rehost as an optimized local asset in `public/assets/` for offline support. Device screenshot QA required: verify image loading, legibility, alignment and menu navigation; no automatic tests, Android build or phone visual PASS have been claimed. No GitHub Actions.

## Build #43 Codemagic Run regression tests: one false-negative assertion · 2026-11-23

Uploaded Codemagic test log: 201 tests total, 200 passed, 1 failed (test 145, Neon Home preserves logos and restores true rendered match button content). The sole failing expression looked for a whitespace-sensitive literal `grid-template-columns:repeat(3,minmax(0,1fr)) !important`; current, semantically identical CSS uses a space after ':' in `grid-template-columns: repeat(3,minmax(0,1fr)) !important`. The updated test selects the actual Core Neon Home `.mode-grid` block and checks a three-column layout with whitespace-tolerant matching. Live CSS and navigation have NOT been altered by this commit. Targeted source-rule verification passed; rerun full Codemagic regression tests and phone QA is still required, and no new APK or full PASS is claimed. No GitHub Actions.

## Android Core Home/Quick Play screen isolation · 2026-11-23

Fix highest-priority Build #42 navigation regression: make [hidden] authoritative for Home and Quick Play, present Home controls in two separate rows (Continue/Play/Daily; Career/Profile/Skin Store), followed by all six rivals and How to Play, no Home scrolling. Keep Quick Play as a separate full-screen setup with its own scrolling only if its layout cannot fit (never display Home behind it). Run tests, build and install new Codemagic APK manually. No GitHub Actions; preserve profile, saves, game logic, logo and Neon design.

## Build #40 follow-up phone gate · 2026-11-22

Owner video 34580.mp4 adds five corrections: disable zoom, restore six Career Rivals after Career/Profile/Store controls and before Help (Core intervals of five to level 30), increase Neon logo shine and chromed gradient button legibility, remove legacy match/result button art, enlarge Home portrait while preserving progress visibility. Next gate: run source regression / web build / Android sync and manual Codemagic APK on feat/android-closed-test-core, then phone QA. Keep Home non-scrolling, catalog swipe-scrolling, saved games and original 100-level world mapping unchanged. No GitHub Actions.

## Build #40 correction gate · 2026-11-22

Three owner-reported defects in Android Build #40: first system Back gesture swallowed by bar reveal; transparency through the active playing cells across match/setup/Career; crooked X/O Home logo board. Prepare the code fix on feat/android-closed-test-core, then build manually with Codemagic (not GitHub Actions). Verify native Back with the tradeoff of a visible OS gesture indicator, all boards and the reconstructed board on Home. Do not carry prior PASS to the new APK. Do not change progress, saved games, score or AI.

# RombMaster — current roadmap checkpoint

## Neon board palette and handset corrections · 2026-11-22

Use the board cyan O and coral X as the Neon palette across Home, setup, match and secondary controls. Next handset gate covers the revised button silhouettes, fifth player creation and bottom-edge immersive gesture.

## Quick Play Home-style controls · 2026-11-22

Quick Play now uses the approved Home scene and control geometry. Next phone review: all mode, size and difficulty choices, Back and Start match, selected-state visibility and preview contrast.

## Neon Quick Play and Android Back · 2026-11-22

Neon Home accepted by owner for this stage; minor polish deferred to Play Store release candidate. Royal preview layout deferred. Current review scope: Neon Quick Play setup and active-match Android Back. Verify both confirmation choices and Continue on the next handset build.

## Core phone walkthrough · 2026-11-22

Phone walkthrough covers new-player entry, the first Career win, opening level 2, Royal preview and a complete Quick Play match. Next verify active-match Back and resume, then progress through level 30 and test an in-place update.

## Android Core Test · 2026-11-22

1. Test the isolated APK on a physical Android phone. Check the top edge, first Back gesture and temporary status-bar reveal on Home, setup and during a match.
2. Play through Career levels 1–30 on the phone. Check Continue after restart and verify existing progress during an in-place upgrade of a compatible test installation.
3. Observe first-time players completing a match, starting another and returning for Daily. Use those findings to refine the opening and the daily puzzle.
4. Prepare a signed AAB and start the Google Play closed test after device QA. The current deliverable is a sideloadable test APK.

## Android recording 34528 · 2026-11-21

Verify the secondary-screen top edge on the next test APK. On the phone, compare Home, Quick Play setup, a continued match and a newly started match; check a side Back gesture separately from a top-edge pull.

## Android top edge and Back · 2026-11-21

The Android candidate draws into the camera area and keeps Android Back navigation available. Next phone check: compare a side Back gesture with a pull from the top; record the actual transient-bar timeout.

## Neon pre-build implementation · 2026-11-21

The six screen groups in the recorded walkthrough now have a Neon styling pass. Next checkpoint: run the visual comparisons and Android system-bar checks in phase 7 below before approving the next APK build. No new skin assets or economy changes were needed.

## Neon Android video review and pre-build plan · 2026-11-21

Reference: the 2m19s portrait recording 34526.mp4. Use the opening Home as the reference for the active Neon skin. Preserve its transparent crystal artwork, compact player header, dark surfaces, beveled controls and restrained cyan/magenta highlights. The Home with an active match (0:00) and after victory (0:28) are two valid states.

| Order | Evidence in the recording | Work before the next test APK |
| --- | --- | --- |
| 1. Shared Neon controls and branding | Home has the illustrated wordmark. Match and Victory use a plain diamond and type. Store and Arena use the older two-line logo. | Derive a compact header wordmark from the approved artwork. Use a shared title/back header, button bevel, icon size, text alignment, focus and disabled treatments. Specify primary, secondary and selected states. Reserve the full hero scene for Home. Keep geometry reusable and colors, art, effects and audio selectable per skin. |
| 2. Quick Play and live match | 0:02–0:22. The size preview responds, but mode, size and AI tiles have similar dark faces. Scores and turn occupy narrow strips, far from the small board. | Give each selected option a clear marker. Group board preview and Play. In the match, consolidate scores, active player and turn, leave room for the board and anchor the four controls inside the safe area. Use red X and blue O consistently; retain a single shared edge. Check 9, 21, 37 and 57 cells and both local and AI turns. |
| 3. Confirmations, tutorial and result | 0:14 replace-match, 0:24–0:27 victory, 1:42 tutorial, 2:14 leave-challenge. Victory separates 8–1, crystal and actions with large empty bands. | Compose result, score and existing trophy together. Use the same action row in results and dialogs. Clearly distinguish Continue Playing from destructive actions. Keep the tutorial diagram prominent, show the step and make Next and Close visually distinct. Reuse the pattern for defeat and draw. |
| 4. Profile and collection | 0:30–0:58. Players and tabs use bright textured frames, character filters use plain rectangular tiles and equipped characters use a third treatment. | Give tabs, filters and player choice a common selected state. Highlight the equipped portrait with a readable badge. Give the name field, Save, avatar arrows, page indicators and statistics the same spacing and label sizes. Verify the keyboard and long player names. |
| 5. Career, Daily and Challenge Arena | 1:46–2:00 shows levels, rivals, mission and match. At 2:08 the first challenge shows a puzzle, and at 2:10–2:16 Arena artwork competes with small descriptions. | Align level cards, mission brief and rival portraits with Home. Distinguish selected, cleared, available and locked. For Daily, group objective, board, progress and reward. In Arena give each card a readable title over a quiet text area and put the selected mode’s rule beside Start. Keep Infinity’s unlock condition visible. Carry the style through Progress & Rewards. |
| 6. Store, previews and Settings | 1:00–1:32 shows catalog, details, My Collection, Prestige and two other skin previews. Single-item collection starts at the upper left. | Keep the collection top-left and the catalog scrollable. Unify header, price, balance, lock and equip states. Keep the preview's own art and palette; use a consistent Exit preview action and restore Neon on return. Apply the same controls to Settings and verify toggles and back navigation. |
| 7. Layout and Android verification | The system bars appear intermittently, including around 1:08, 1:22 and 2:00. The recording does not establish the trigger. | Before packaging, compare screen captures at 320×568, 390×844 and 412×915 CSS pixels. Test safe areas and screen overflow. Reproduce system bar behavior on the current APK at idle, after a swipe, preview exit, app resume and keyboard dismissal. Verify again on the candidate APK. |

Use existing art for the first pass. Only commission a compact transparent wordmark if the existing artwork cannot be reused legibly at header size. No new skin artwork is required for this milestone. Complete phases 1–6 and the pre-packaging checks in phase 7 before the next manual Codemagic build. Keep final phone approval open until the candidate has been tested.

Long-term milestones are in ROADMAP.md.

## Continuing development

For every project change, update ROADMAP-CURRENT.md (milestone and next step), DEVELOPMENT_STATUS.md (implementation and revision) and QA_STATUS.md (checks run, results and pending checks) in the same commit. When starting a new conversation, read all three at the current branch head.

## Neon visual consistency · 2026-11-21

Neon Home H6 is the visual baseline for the full Neon experience. Review Quick Play, Career, Daily, Arena, Profile, Store, Settings, gameplay, help, confirmations and results on Android before closing Neon. After Neon approval, each new skin should adapt the complete experience: scenery, typography, controls, HUD, board, dialogs, effects, results and audio. Verify switching themes and returning to Neon.

## Android fullscreen · 2026-11-21

Android fullscreen is implemented for Home and gameplay. Next device review: cold start, resume after switching apps, transient bars on an edge swipe and keyboard dismissal on the player-name field.

## Neon HUD and controls · 2026-11-21

Neon Home HUD and action icons are ready for the next Android visual review. The owner screenshot shows the repaired play row. Review the compact currency display, action bevels and centered help label. Gems remain reserved for a future economy milestone.

## Previous Android review · 2026-11-21

Runtime revision `80ea07d`. Screenshot 34510.jpg from the owner prompted a Neon Home correction to the play row, transparent logo lighting, help button and rival availability. Next gate: check this revision on Android with a saved match and on a fresh profile.

### Implementation and verification

The two play buttons use an explicit horizontal flex row with automatic widths. With no saved match, Quick Play fills the row. The transparent logo is 8% larger in portrait and has contour lighting. Help has a smaller hexagonal button, and locked portraits are dimmed. Rival status is visually hidden but available to screen readers.

190 tests passed, the web build and Android sync completed, and source, dist and Android assets matched. Phone interaction and visual confirmation for this revision remain pending.

## Previous milestone · 2026-11-21

V25.5 Neon Home is in visual review on `feat/v25-royal-master`. The owner approved the H6 arena and the wordmark/board composition in `b24c50b`. This revision integrates a transparent emblem, simplifies the bottom navigation and moves help below it. The next gate is a manual Codemagic **RombMaster Cloud Test APK** and owner review on Android. V25.6 remains planned.

## P3.8a — Career vector heading and navigation (2026-11-26)

Owner approved Quick Play-style vector heading and three equal Career tabs. Local career-title.svg (58674a9), Career-only CSS (66096df), import (237647b), packaged asset verifier (33657d1), two focused source tests (9d15476). Six direct static checks PASS: selector scope, import, asset, verifier, selection/focus and responsive fallback. Expected 308 total Node tests; full regression, actual Android rendering and interaction pending. Home and Quick Play frozen. No changes to rules, saves, progression, background art or navigation handlers. No new Picsart credits or GitHub Actions. Next P3.8b Levels proportions/portrait, then Mission, Rivals, motion and integrated P3.9 Android QA.

### P6.8 — Skin Vault Browser QA PASS (2026-11-30)
- Owner supplied `RombMaster_5_artifacts.zip`: tested source `c5f0059e58f06a5b4c9dc24316674425c22acbc2`; browser=0, regression=0; 426/426 tests PASS, 0 failures/cancelled/skipped/todo, 5962.185 ms; Chromium PASS, zero reported failures/browser errors.
- All 16 unique catalog cards loaded at 412×915 CSS px, 6/6/4 pages; all eight captured screens report zero document/view overflow. Pager y=830.046875 on every page; victory/equip buttons unchanged before/after preview (670.140625/724.140625). All three Prestige hero assets loaded without sample overlay; Halloween hero loaded; Royal sample score 3–2 and transparent trophy visually reviewed.
- Screenshot review supports proceeding to Android: minor aesthetic notes on rectangular Overview artwork and Celestial Void's three-diamond composition; no additional asset work recommended before handset QA. Only Royal detail sequence captured; other skin details, other viewports, physical touch/audio/haptics and Android rendering remain unverified. No runtime change or final owner visual approval inferred.
- Next: one manual `RombMaster Cloud Test APK` on `feat/android-closed-test-core` (free Mac mini M2 capacity only), then Samsung S24 Ultra visual/functional QA. Keep P6 freeze open until device acceptance. No new Picsart credits, GitHub Actions, billing or gameplay changes.

### P6.9a — Vault control material Browser QA PASS (2026-11-30)
- P6.9 initial Chromium gate: 30 failures in legacy flat rim cascade; 426/426 regression PASS. P6.9a selector correction `728c3d8d8a3fe160b2595484eb07a5974e16e4f2` resolves the conflict without weakening tests.
- Owner supplied `RombMaster_7_artifacts.zip`, build #7; source-commit matches exactly, browser=0, regression=0; 426/426 PASS, zero failures/skipped/cancelled/todo; Chromium failures=0, browser errors=0. Eight screenshots reviewed; cyan navigation/actions and violet selected tabs/victory now display faceted Neon glass, read-only entitlement remains visually subdued. All eight report zero document/view overflow; pager y=830.046875 on all pages; victory/equip y=670.140625/724.140625 unchanged. 16 catalog skins remain preview-only except equipped Neon.
- Browser visual review supports one manual Cloud Test APK on the same branch, Mac mini M2 free capacity; owner Android visual/touch/audio approval still pending. No further runtime changes recommended before handset QA; P6 freeze remains open. No new assets or economy/gameplay changes.

## P6.10a — Skin Vault Browser QA #9 PASS (2026-11-30)

- Evidence: `RombMaster_9_artifacts.zip`, exact tested source `4daca2932fd51cc80ce070fbbc8d0fc8c52ac17f`, status browser=0 / regression=0, 426/426 tests PASS, 0 browser errors and 0 report failures. All 24 screenshots reviewed (8 Vault + 16 Home previews) at 412x915 CSS viewport. Previous P6.10 had 22 geometry failures; P6.10a resolves them with isolated preview class, a real 44px preview bar and prevent-scroll focus. All 16 have identical grid tracks (137.641/44/435.578/54/54/100.156/44px), zero scrollTop, correct loaded arena, six actions, six rivals, read-only persistence and root Neon retained. Pager y=830.046875 across pages; victory/equip positions unchanged. No ownership or gameplay changes.
- P6.9a Android #97 installed successfully after re-download; first damaged download was not a signing issue. Handset video review identified old alternate-skin Home layout, prompting P6.10. Latest screenshots show unified Home layout, Coins/Gems-only Vault header (Gems placeholder, not currency), shorter Board heading and integrated Overview art. Alternative skins still retain some Neon logo and control accents; individual material refinements may be deferred until their activation. Browser evidence does not establish phone touch/audio/haptics or other viewport acceptance.
- Decision: proceed with one manual RombMaster Cloud Test APK on the same feature branch using free Mac mini M2 capacity only. P6 remains OPEN until owner handset visual/functional acceptance. No new Picsart assets, paid minutes, Actions or economic changes. Gems earning/purchases and monetization deferred to later economy phase, as agreed; first closed-test scope remains no ads/purchases.

## P6.11 — Skin Vault final visual polish / Browser QA #10 PASS (2026-11-30)

- Owner video review of P6.10a requested two refinements: replace the plain Coins/Gems boxes with Home-style integrated wallet presentation; soften the skin card frames. Agreed to defer visible Gems and its economy until the monetization phase, including the Home HUD. Runtime changes confined to Vault HTML and scoped CSS; reused exact Home coin SVG, open HUD surface and subtle gradient card edges (12px corners, equipped cyan accent). No Home, gameplay, ownership, wallet logic or asset changes.
- Evidence: RombMaster_10_artifacts.zip, tested source `6e9c791fbaf321fe29e0d3e25f1b8d09d82d754c`: browser=0 / regression=0, 426/426 regression PASS (12283.525875 ms), 0 browser errors, 0 report failures, 16/16 Home previews. All eight Vault captures report zero view/document overflow; new Coins-only HUD and card edge computed-style gates pass. Pager y=830.046875 on all three pages; victory/equip y=670.140625/724.140625 unchanged. Eight Vault screenshots visually reviewed; all 16 Home preview metrics pass. P6 remains open until owner visual approval of final Android candidate. Next: one manual Cloud Test APK on free Mac mini M2, no Actions or extra paid assets. Then freeze P6 and proceed to Daily Challenge.

## P6 closure / P7.3b — Daily Challenge Browser QA #3 PASS (2026-12-01)

- P6 Skin Vault: owner accepted current P6.11 presentation for now and explicitly deferred remaining visual refinements to later. Freeze current scope; final visual review P10. No final Android approval/hash is claimed for P6.11.
- P7.1–P7.3: dedicated Neon Daily scene, fixed portrait grid, stage indicators, board fit, single outcome artwork, saved result summary (30 Brain Points, streak, total), practice without reward. No changes to puzzle generation, reward rules, or storage schema. Reused existing arena assets; no new Picsart credits. P7.3a corrected unstable title/board/feedback geometry after initial browser failures; P7.3b suppressed legacy title trophy and added explicit single-emblem gates.
- Evidence: RombMaster_3_artifacts.zip, source `c3ae087765153800f3d9b9aa095b382918965490`, status browser=0/regression=0, regression 426/426 (4384.435 ms), Daily Chromium 1012/1012 checks, no failures or browser errors, 20 screenshots inspected at 360x780 and 412x915. Both portrait sizes have zero scrolling, no legacy title art, correct single outcome/summary symbols, and fixed board shell geometry. Daily reward, wrong move, loss/retry, resume, practice non-reward, reload and date rollover pass. Minor outcome art polish deferred to P10 as a recommendation pending owner review.
- P7 status: browser PASS; Android handset validation and owner acceptance pending. Next: manual RombMaster Cloud Test APK on Mac mini M2, then P8 Settings & How to Play. No new runtime changes after this evidence.

## P7.4 — Daily Final Visual Touch / Browser QA #5 PASS (2026-12-01)

- Owner requested a final Neon visual pass after Android videos 35474/35481: brighter dedicated arena, Career/Quick Play-style title, distinct outcome emblems, and live Endgame Duel score HUD. Implemented only Daily presentation; game rules, reward values, storage and other scenes unchanged. New dedicated 941×1672 WebP arena is now present and decoded by the browser test; existing gameplay arena remains fallback. First build failed on missing asset (ENOENT); resolved by asset upload.
- Evidence: RombMaster_5_artifacts.zip, source `7d3ad6da7d40e22eca0e2cba7e32de07dcd66798`; browser=0 / regression=0; 426/426 regression PASS (6088.965125 ms); 1108/1108 Daily Chromium checks, zero failures and uncaught errors. All 20 screenshots at 360×780 and 412×915 visually reviewed, zero modal scroll across all captures. Dedicated arena, live duel HUD scores, single outcome/summary art, reward/persistence/practice and overlap gates pass. P7.4 remains open pending owner handset visual acceptance. Next: manual RombMaster Cloud Test APK on Mac mini M2. No runtime changes following the tested candidate.
- **P10 mandatory Global Audio & Animation Polish (owner request):** distinguish Victory, Defeat, Draw and reward sounds throughout the app, tune tap/move/capture/chain sound hierarchy, volume/duration and haptics; audit transitions, result reveals, touch feedback and animation consistency on Android; check reduced motion, settings/mute and lifecycle behavior. Daily victory and defeat currently sound too similar per owner video review. Do not treat audio/animation as accepted by this browser test. Include P6 deferred visual refinements in final review. P8 Settings & How to Play follows P7 acceptance.

## P7.4c — Daily Challenge Browser QA #6 PASS (2026-12-01)

- Owner review of Android build #101 (video 35515.mp4) identified opaque rectangular background around the diamond and off-center Daily header. Corrected scoped CSS only: transparent canvas and shell outside opaque active cells, symmetrical 74px header columns, compact fixed vertical tracks. Existing renderer, other scenes, art, rewards and game rules unchanged.
- Evidence: RombMaster_6_artifacts.zip, source `c5025aa0d6921ea3ed268f3752eecf46d0798349`; browser=0 / regression=0; 426/426 regression PASS (5179.785542 ms), 1153/1153 Daily checks, zero failures and uncaught browser errors. All 20 screenshots reviewed on 360×780 and 412×915. Header center offset exactly 0px in all captures; active boards have corner alpha [0,0,0,0] and center alpha 255; board shell fixed within each viewport; modal scroll 0px in all captures. Existing outcome, HUD, reward and practice checks remain green.
- P7.4c browser PASS; final Android visual confirmation pending. Next: RombMaster Cloud Test APK (manual Mac mini M2), then freeze P7 on owner approval and proceed to P8. Global audio/animation polish remains mandatory in P10. No additional runtime changes after browser evidence.

## P7 freeze — owner accepted Android Cloud Test #102 / start P8 (2026-12-01)

- Owner accepted current Daily Challenge presentation after review of video 35533.mp4: transparent space outside the diamond, centered title, visible dedicated arena and live Duel HUD; Practice completion and return to Home shown. Source recorded in RombMaster_102_artifacts.zip: `ff854dbfa672ce6c09f1c7e3e1ed71ebb67a39e1`; archive contains APK checksum and source commit only, not APK bytes, so checksum is recorded, not independently verified. Earlier QA #6: 426/426 regression and 1153/1153 Daily checks PASS. Freeze P7 visual/functional scope; audio, haptics, Android Back and final motion review remain P10 gates. Minor result vertical balance may be revisited there. No changes to accepted Daily code.
- P8 starts with existing Settings (device-local sound/haptics preferences) and four-step How to Play (isolated tutorial with practice). Scope: unify Neon presentation, preserve IDs, navigation, storage and rules; no new audio engine, rewards, purchases, or paid assets. Test both portrait sizes, settings persistence and tutorial isolation before handset acceptance.

## P8.1–P8.3 — Settings & How to Play Browser QA #1 PASS (2026-12-01)

- Evidence: RombMaster_1_artifacts.zip, source `b11aba16bf00bbc228e27bd92cda68b6c341d9e7`; browser=0 / regression=0, 426/426 regression PASS (8407.394333 ms), 719/719 P8 checks, zero failures and uncaught browser errors. All 16 screenshots reviewed at 360×780 and 412×915. Title center offset 0px, modal scroll and scrollTop 0px in every capture. Device preferences toggle and persist after reload; four tutorial steps, previous/next/back/finish and practice completion pass; player progress snapshot unchanged. Existing sound engine and tutorial rules preserved. Native audio/haptics and Android Back are not established by Chromium QA.
- Visual review: Settings still has an opaque dark inner surface obscuring arena art, a rectangular speaker illustration and excess upper whitespace. Tutorial is functional but its isolated square diagram and spacing could better represent the actual rhombus board and tie the diagram to instructions. Recommend one grouped P8.4 visual correction before handset QA; P8 remains OPEN, not frozen. No runtime changes after the tested commit in this documentation update. Global audio/animation polish remains mandatory in P10.

## P8.4–P8.4a — Visual polish / Browser QA correction (2026-12-01)

- P8.4: transparent Settings surfaces, inline Neon speaker emblem, 13-cell tutorial board with four starter cells, instructions above demo, balanced step-action grid. No new paid assets or changes to preferences, storage, game rules or rewards.
- Evidence: capture_chromium_screenshots_and_run_regression_checks(2).log; 769/777 P8 checks, 426/426 regression tests, zero uncaught browser errors. Eight failures are exclusively unequal Previous/Next or Finish widths at both portrait sizes. All transparency, board geometry, capture state, centered titles, bounds, no scroll/overlap, preferences and progress isolation checks pass. The supplied log contains geometry and computed styles, not screenshot pixels; visual acceptance and exact tested source metadata are not independently established by this log.
- P8.4a: bf9641e2 removes tutorial Previous from shared compact Back selectors; 0479f944 fixes both tutorial step actions to stretch within equal grid columns, 48px height, no residual transform/scale. Compact screen-exit Back remains 70×44px; four diagonal corners retained. QA criteria unchanged. Browser retest pending; P8 remains OPEN. Next run manual RombMaster Settings & How to Play Browser QA, then inspect ZIP screenshots before Android QA. Global audio/haptics/animation work remains P10.

## P8.4a — Browser retest PASS / regression gate OPEN (2026-12-01)

- Evidence: capture_chromium_screenshots_and_run_regression_checks(3).log. 777/777 P8 checks PASS, zero browser errors, 16 geometry records, zero center offset and scroll on both portrait sizes. Previous and Next/Finish exactly 165×48 at 360×780 and 191×48 at 412×915; exit Back 70×44. All eight prior failures resolved.
- Overall workflow FAIL: regression 425/426 (one failed). Uploaded console log only contains final 80 lines of regression output, with failed test identity absent. Request complete artifacts/settings-help-qa/regression.log or ZIP before diagnosis; no runtime edits or weakened tests. Commit 6a69a7c adds failure excerpt printing to this workflow only. P8 remains OPEN; Android QA blocked until regression passes and visual screenshots reviewed. Source commit metadata and screenshot pixels are absent from supplied log; not independently verified.

## RombMaster 1.0 — remaining development and Google Play release gates (2026-12-01)

Owner requested recording the remaining development plan. This is the current execution order; historical phase numbering in earlier entries remains as history. Estimated development completion 80–85% (working midpoint 83%), overall public-release readiness approximately 75%; subjective estimates, not measured code completion or schedule guarantees.

### P8 — Settings & How to Play: close current QA
- P1–P7 accepted for their current scope; P6 deferred visual refinements remain P10 work, not a final device certification. P8.4a achieved 777/777 browser checks, 425/426 regression. Source inspection identified obsolete P4.18 compact Back assertion; test-only correction 53aabaa38070ec4277c7f06bd77035e5c48728a6 preserves compact screen-exit Back and equal tutorial Previous/Next dimensions, adds corner geometry assertion. Retest in progress per owner context; no PASS claimed. Require 777/777 (or all current browser checks), full regression PASS, actual screenshot review and handset acceptance before freeze.

### P9 — Economy & Monetization
- Audit existing wallet, coin rewards and character/skin ownership before modifying. Balance Coins earning, prices and rewards across Quick Play, Career and Daily Challenge; design Gems as second currency including earning, spending, Home HUD and consistent Vault wallet presentation. Implement purchase/unlock/equip flows for characters and skins, clear owned/locked/affordable states. Protect against duplicate rewards, negative balances, invalid transactions, repeat purchases, reload/save corruption and practice-mode rewards. Preserve existing balances and ownership; migration must be backward compatible. Test reward idempotency and persistence. Exact prices, reward amounts and premium entitlements remain decisions to review with owner before implementation.
- Keep initial closed test offline-first with NO active ads or real-money purchases. Prepare optional rewarded-ad design (user-initiated double reward or extra Undo) and future Google Play Billing integration; do not introduce interstitial ads or activate SDKs/payment flows without separate approval. Public 1.0 monetization activation is a separate decision, not a blocker by default.

### Android platform compatibility — before final integrated QA
- Verified repository baseline: android/variables.gradle compileSdkVersion=33, targetSdkVersion=33, minSdkVersion=22; android/build.gradle AGP 8.0.0; package.json Capacitor 5.x; applicationId com.rombmaster.game, versionName 1.0, versionCode 1. Current Codemagic workflow builds signed test APK, not production AAB.
- Upgrade compile/target SDK to API 36 as planning target for Android 16, or higher if required at submission. Recheck official current policy and deadlines before choosing final target: https://support.google.com/googleplay/android-developer/answer/11926878 . Audit Capacitor/AGP/Gradle/JDK and plugin compatibility; verify 16 KB memory page support (https://developer.android.com/guide/practices/page-sizes), edge-to-edge, immersive status/navigation bars, Android Back, safe areas, lifecycle, permissions and offline storage on supported devices. Preserve existing app data and test production package identity separately from cloudtest. No SDK migration performed in this documentation checkpoint.

### P10 — Global Polish & Release Candidate
- Global sound design: distinguish Victory, Defeat and Draw; tap, move, capture, chain, reward/unlock sounds; tune duration, volume, mixing, mute and lifecycle. Haptic patterns/intensity by event and preference; physical Android verification. Motion: finite and consistent screen transitions, press feedback, board captures, outcomes, reward reveals, unlocks; no first-frame flash, repeated intro or jank; reduced-motion support. Visual pass: all four diagonal button corners, unified Back/header/typography, spacing and transparency; deferred P6 skin/card/theme refinements and P7 result balance. Optimize launch, frame pacing, memory and app size on different phone sizes and at least one lower-spec device. Avoid speculative redesign of accepted screens.
- Final integrated automated regression plus real Android QA: fresh install and upgrade, offline/airplane mode, save/resume, restart, background/foreground, Quick Play AI and local two-player, board sizes/difficulty, Career progression/rivals, Daily rollover/retry/practice, all match outcomes, rewards/wallet/ownership, profile and tutorial isolation, mute/haptics, hardware Back, safe areas and accessibility. No outstanding release-blocking defects. Record evidence, tested commit, artifact hashes and owner approval separately; browser QA alone is insufficient.

### Google Play release preparation and submission
- Secure production upload key and Google Play App Signing; keep credentials outside repository, backup keys securely, set monotonically increasing versionCode, verify release applicationId, build signed production AAB with separate manual Codemagic workflow. Verify release bundle, signing, ABI/page-size support, native dependencies and install/upgrade via Play testing tracks. No production credentials or AAB verified yet.
- Prepare 512×512 app icon, 1024×500 feature graphic, recommended 6–8 authentic screenshots, short/full store description, optional promo trailer; reuse existing art where practical. Prepare privacy policy, accurate Data Safety declaration based on actual SDKs/data practices, content rating, target audience, ads declaration, app access and other required Play Console forms. Review permissions and licenses. No policy declarations submitted yet.
- Verify developer account type, creation date, identity/device verification and production-access status. For eligible new personal accounts created after 2023-11-13, plan at least 12 opted-in closed testers continuously for 14 days, then apply for production access; recruit 15–20 as buffer. Official guidance: https://support.google.com/googleplay/android-developer/answer/14151465 . Confirm applicable requirements in actual Play Console before scheduling. Closed testing must gather genuine feedback, document issues and fixes. Review/approval time is external and not guaranteed.
- Execution order: finish P8 → P9 → Android compatibility → P10 integrated RC QA → signed AAB/store listing → internal/closed testing as applicable → address feedback → production access/review → owner-approved public RombMaster 1.0 release. Store preparation and tester recruitment can run alongside engineering. No submission without owner approval.
- 1.0 scope: offline Quick Play, Career, Daily Challenge, Profile/Achievements, characters/skins and internal Coins/Gems economy. Defer online multiplayer, rankings, cloud save, weekly tournaments, season pass, seasonal events and additional modes to 1.1+ unless owner explicitly changes scope. No unnecessary paid assets or GitHub Actions; group compatible tests and use manual Codemagic free capacity.

Open blockers: current P8 retest and handset visual acceptance; economy decisions/implementation; SDK compatibility upgrade; global audio/motion/device QA; production AAB/signing; Play Console account and tester eligibility; store compliance and external review. No exact release date established. This entry records plan only; no application code, finances, SDK, or production settings changed.

## P8.4a — Full automated retest PASS; Android acceptance next (2026-12-01)

Owner-supplied archive: RombMaster_4_artifacts (1).zip; SHA-256 54ded8ca90367dda3f15a7c20a86b77d3e894c6bf6b8d59e89c803ad5081ed6f. Embedded source-commit.txt: 53aabaa38070ec4277c7f06bd77035e5c48728a6. status.txt: browser=0, regression=0. report.json: 777/777 browser checks PASS, 16 screen records, zero failures and browser errors; zero title-center offset and scroll on both portrait viewports. regression.log: 426/426 PASS, zero failed/cancelled/skipped/todo, 5868.014 ms; corrected P4.18/P8.4a test #348 PASS. All 16 supplied PNGs visually reviewed at 360×780 and 412×915: centered titles, visible Neon artwork, Settings on/off/reload, four tutorial stages including capture and win, matched Previous/Next/Finish buttons with diagonal styling; no new blocking visual issue identified. Screenshot review is not physical-device acceptance.

**Automated and browser screenshot gate PASS. P8 remains OPEN solely for Android device QA and owner approval.** Next run manual Codemagic RombMaster Cloud Test APK on feat/android-closed-test-core (free minutes only); verify source revision and APK, then on Samsung S24 Ultra: Settings sound/haptic toggles and persistence after cold restart, actual audible/physical feedback and mute, tutorial four steps and real practice capture/Finish, no changes to Career/wallet/progress from tutorial, Back and hardware Back, full-screen layout/no scroll/clipping, return Home. Capture video or checklist. No APK build or phone test is evidenced by this archive. Freeze P8 only after device acceptance; then P9 Economy & Monetization under the agreed 1.0 scope. Prior 425/426 regression failure is resolved at the tested revision. No runtime changes, new spending, or GitHub Actions in this documentation update.

## P8 visual acceptance / P9.1A Wallet foundation (2026-12-02)

Owner supplied build #103 artifacts and video 35555.mp4; previous review recorded visual acceptance of Settings and all four tutorial stages, with no apparent progression/currency changes. Owner approved moving to P9. Freeze accepted P8 visual design; carry cold-restart preference persistence, physical sound/haptics and hardware Android Back to integrated P10 device QA. Prior automated evidence 777/777 browser and 426/426 regression applies to the P8 tested source only. Do not mark those three deferred checks PASS.

P9.1A: retain the existing per-slot rombmaster_wallet_v1 key and v1 schema; add optional bounded nonnegative safe integer Gems balance, migrate missing field to zero only after existing wallet validation, preserve coin math, stars, daily totals, purchases and ownership. Existing sync and Coin purchase paths preserve Gems; malformed Gems fail closed, failed storage writes must not erase the old wallet. Three regression cases added for migration/ownership, Coin purchase and local-slot isolation, invalid data and write failures. This is storage foundation only: no new grants, Gem purchases, HUD/layout changes, price changes, real-money offers or ads. P9.1B next: integrate actual balance into Home/Profile/Vault, then approve earning/spending rates in P9.2 and implement P9.3; keep existing Coin rules until approved. New source regression suite and Android acceptance NOT RUN in this checkpoint; use grouped Codemagic free-minute QA. Expected test count 429 if the baseline 426 is unchanged. No PowerShell, paid capacity or GitHub Actions.

## P9.1B — Live Gems HUD integration (2026-12-02)

Source candidate: render the active slot's validated Gems balance (or em dash for unavailable wallet) alongside existing Coins in Home, Profile and Skin Vault. Home reuses the bundled diamond SVG and existing 12-column HUD, with Coins 1–3, Gems 4–5, XP 6–7, Stars 8–9 and Brain Points 10–12 in the existing second row. Profile adds fifth metric; Vault uses two balance cells. Core Neon scoped CSS loaded after earlier phase sheets; no change to game rules, reward rates, price policy, progression, or purchase authorization. Existing Gem-priced catalog characters remain previews until P9.2/P9.3. Three source-contract tests added, expected full regression count 432 including P9.1A tests; actual automated/build/device results pending. UI layout is a candidate, not visually accepted. Verify zero/large balances, missing or invalid wallet, switching local players, reload and migration, all five Home counters without overlap or scroll at 360×780 and 412×915 and on S24 Ultra; Profile and Vault balances must match Home, no truncation or regressions in navigation and prior accepted screens. One grouped Codemagic build for P9.1A/B; no paid capacity or GitHub Actions. P9.2 earning rates and price decisions remain open; no ads or real-money purchases.

## P9.1 — Build #104 handset visual QA (2026-12-02)

Evidence: owner-supplied 35562.mp4 (24.075s, 1080×2340), reviewed at one-second intervals plus detailed HUD crops; RombMaster_104_artifacts.zip SHA-256 58b85937829cb60f4605d3fa11da148d3aecc286ea1ffce26745937cd90ec648. Embedded source-commit.txt matches d0dccb8ca7b13ccf159c50702d8987314e53e5cf. SHA256SUMS.txt declares APK hash 2f9fdfa3d1902d767ce32994cd4dc9cad1471bd89e9e7f4911d250ae68cf7f26; APK bytes not in ZIP, no independent hash comparison. Video shows startup, Home five metrics in same row, Profile five metrics, Skin Store two balances, navigation back and Career launch. Visible balances agree: Coins 1,600; Gems 0; Home XP 0, Stars 0, Brain Points 90, Career 0/30. No visible clipping or overlap at recorded handset size. Review accepts P9.1 visual candidate without recommending further HUD changes. No new runtime edits.

Codemagic workflow at tested source runs npm test before APK creation, so recorded artifact provenance supports successful build workflow, but supplied ZIP contains only source and checksum metadata, not the regression log. Expected 432 tests; exact pass count remains unverified. Ask for existing Run regression tests log (no separate build required). Nonzero Gems, slot switch, failed storage, high balances, purchase/reload and other viewport QA remain unobserved in video; retain integrated P9.4 tests. P9.2 next: confirm coin/Gem earning rates and prices before changes, preserving all existing balances, no ads or real-money purchases. No new spending, PowerShell, or GitHub Actions.

## P9.1 — Regression gate PASS and scoped acceptance (2026-12-02)

Owner supplied the build #104 regression summary: tests 432, suites 0, pass 432, fail 0, cancelled 0, skipped 0, todo 0, duration_ms 5673.663166. Combined with previously reviewed source metadata (d0dccb8) and handset video, P9.1A/B accepted in its storage and read-only HUD scope. Full log and independent APK hash comparison were not supplied; result count is owner-provided. Defer nonzero Gems, earning/spending, local-slot switch, large balances and purchase/reload device checks to integrated P9.4. Next P9.2 economy policy: review existing rates and prices and agree changes before implementing. No runtime changes in this checkpoint.

## P9.2 — Economy balance proposal for owner approval (2026-12-02)

Source audit at abaaa575: skins.js shared wallet derives Coins from best historical Career stars (60 + 20 per star per cleared level) and 100 per completed Daily set, less cumulative spending. DailyProgress awards 30 Brain Points once after three tasks; Quick Play has no wallet reward, practice/tutorial should remain reward-free. Profile XP/stars and score rules remain untouched. Core campaign limit is 30 (bosses 5/10/15/20/25/30), while legacy collectible/skin conditions extend to 100; do not silently change those thresholds or revoke historical ownership.

Proposed P9.2 policy, NOT yet implemented or approved:
- Keep all current Coin earning and prices: first 1/2/3-star clear = 80/100/120 Coins; each improvement +20, no repeat reward at equal/lower stars. Completed Daily set +100 Coins and existing +30 Brain Points. Quick Play, losses, draws, tutorial and practice no new currency.
- New Gems: +15 once per first cleared Core boss level (5,10,15,20,25,30), +10 once per completed Daily set. No bonus for replay, reset, clock rollback or reopening results; no partial Daily grants. No retroactive Gems for previously recorded wallet milestones: preserve existing Gems, balances, ownership; use persisted per-slot high-water marks and validate migration/reconciliation against durable progress. Handle legacy/missing wallet, storage failure and interrupted save without duplicate grants; document limits of local/offline trust. No ads, real-money sales, conversion or pay-to-win.
- Retain catalog prices: Circuit Valkyrie 400, Storm Raptor 750, Ember Ronin 1500 Coins; Cyberpunk 600, Ice & Fire 900 Coins. Moon Weaver 100, Coral Corsair 200, Prism Golem 300 Gems, enable in P9.3 only after approval. Royal Gold current level 30 reward; Classic Wood level 60 and Minimal White level 90 remain future or previously owned; keep Career character thresholds as currently authored (Neon Fox 5, Azure Squire 10, Jade Huntress 25; later legacy milestones outside Core). Legendary, seasonal and prestige preview-only; no changes to those entitlements without explicit decision.
- Illustrative fresh-player gross income: 30 three-star clears = 3600 Coins; all five Coin-priced cosmetics = 4150 Coins, so 6 completed Daily sets cover remainder; 30 two-star clears = 3000 Coins, 12 Daily sets cover remainder. 6 boss milestones = 90 Gems; 100-Gem character costs 10 Daily sets alone or one after all six bosses; all three Gem characters = 600 Gems, 51 Daily sets with all six bosses (60 without). No spending assumed and figures do not measure actual playtime/difficulty. Existing players with historical progress are not given retroactive Gems under proposal; confirm this choice and pricing with owner.
- P9.3 after approval: atomic per-slot debit and entitlement for Gem characters, update catalog/confirmation/affordability/equip and display new reward deltas on Career/Daily outcomes. Preserve Coin-only skin purchase, existing entitlements and invalid-wallet fail-closed behavior. Regression: migration incl. missing wallets, no retroactive/repeat credit, reset/reload, improved stars, failed writes, daily rollover and practice, slot switching, duplicate purchase and insufficient balance, old save compatibility, UI results and full build. No code or prices changed at proposal checkpoint; group implementation and QA before next Codemagic build.

## P9.2 / P9.3A — Approved Core economy and character purchase candidate (2026-12-02)

Owner approved 30-level Career only, not expansion to 100. Core boss rewards Azure Squire/Jade Huntress/Crimson Sentinel/Frost Oracle/Onyx Warden/Crown Ascendant at 5/10/15/20/25/30. Legacy Neon Fox reward at 5 and all legacy character/skin entitlements retained; historical full-edition thresholds remain recognized. Core Skin milestones Minimal White 10, Classic Wood 20, Royal Gold 30; old wallet grants remain owned. Coin rates/prices unchanged; +15 Gems per newly cleared Core boss and +10 per new completed Daily set, existing progress baselined without retroactive Gems, no repeat grant from equal/lower stars, practice or reset. Gems earning and Gem character purchase are active in Core candidate: validated one-record debit/ownership, existing Coin debit unchanged, no real money. Wallet uses existing durable historical stars/daily high-water marks, optional gemRewards=1 marker, preserves previous balances; if first policy initialization cannot be stored before progress, first later sync baselines historical progress (no retroactive grant; potential missed initial reward). Once initialized, failed reward write can reconcile on later sync. Local offline storage is not tamper-proof. Daily and Career reward delta presentation wired; verify result layout and actual visible feedback. Five new tests added, expected 437 total, not yet executed. No new asset spending.

Important discovered pre-existing Core gates: Skin catalog/equip still preview-only; active skin currently forced Neon; Infinity route is blocked and full edition unlock at 100. This checkpoint deliberately does NOT remove these gates or change the accepted Neon shell. P9.3B must finish functional skin purchase/equip without unintentionally replacing the shell; Infinity after 30 must be separately corrected without enabling unrelated Arcade modes. Do not claim these flows finished. Group build after those corrections; no PowerShell or GitHub Actions. No new release readiness claim.

## P9.3B1 — Skin ownership and complete theme identity release gate (2026-12-02)

Owner explicitly requires every Skin to have its own complete visual identity, including backgrounds, buttons and all remaining UI elements. Mandatory before activation of any non-Neon Core theme: coherent dedicated art direction and palette/materials; backgrounds and layouts for Home, Quick Play, Career, Gameplay, Results, Profile, Characters, Achievements, Vault, Daily, Settings, How to Play and Infinity when available; buttons, headers, badges, cards, dialogs, focus/press/disabled states; board, X/O, lines and capture/chain effects; distinct victory/defeat/draw art, motion and matching sound where appropriate. Preserve accepted geometry/navigation, accessibility, reduced-motion/comfort settings, economy and game rules. Neon Arena is the quality reference, not a requirement to recolor the same art. Existing previews/assets should be reused where appropriate; audit actual coverage before requesting new art, no unnecessary paid credits. Core 1.0 themes: Neon, Royal Gold, Cyberpunk, Ice & Fire, Classic Wood, Minimal White. Seasonal/Prestige require the same full theme standard before future activation; remain previews unless separately approved. Do not expand Career beyond 30.

Implemented source candidate: real earned Skin ownership appears in Core catalog and collection rather than falsely marking every non-Neon theme unowned. Correct Core milestone labels (White 10, Wood 20, Royal 30) and coin prices displayed; introduce independent CORE_READY_SKINS allowlist (Neon only currently). Preserve previous saved skin choice without overwriting it when an incomplete theme falls back to Neon; enforce readiness in Core UI equip/purchase handlers, including career selector. Core Skin UI sales/equip intentionally gated until full theme coverage is implemented and accepted; low-level wallet purchase API exists for tests, not a player-facing offer. This is not completed theme art or full activation. Add one regression test for entitlement/readiness separation (expected total 438; not run). Existing P6 browser QA preview expectations need rechecking against new earned collection states. No new visual assets, no builds or Android QA executed here.

Next: complete Skin theme identity plan and implementation; evaluate separate Infinity-only route after level 30 (existing Arcade Core route still blocked, legacy threshold 100; not fixed here). Track both as open release gates, do not claim P9 complete. Group QA before manual Codemagic builds; no ads, payments, PowerShell or new paid assets.

## P9.3B2 — Core Infinity after Career 30 (2026-12-02)

Source candidate: persisted actual Level 30 victory unlocks Core Infinity (legacy full edition retains 100). Victory CTA and Career Level 30 primary CTA route to existing Infinity-only selection; Mission retains replay. No new Home button or levels 31–100 in Career. Core stage display begins at 31; existing per-slot Arcade history and stage generator reused. Other Arcade modes and Progress & Rewards hidden, disabled and guarded. No additional wallet/XP grants; boss indicators at every fifth level. Two new tests added, expected total 440, not yet executed. Verify final victory, defeat/locked state, re-entry after restart, advancement/persistence, replay, Back, local slot separation, no unrelated modes, and layout. Existing Infinity UI requires browser/device visual acceptance. P9.3B1 keeps unfinished skins gated; P9.5 complete distinct theme identities mandatory. Prior Wallet initialization failure edge remains open. No new assets, PowerShell, GitHub Actions or build in this checkpoint.

## P9.4A — Regression fixture corrections after first grouped run (2026-12-02)

Owner provided full Codemagic TAP output for candidate d101a650: 440 tests, 438 PASS, 2 FAIL, zero cancelled/skipped/todo, duration 4274.711042 ms; Step 4 exited 1, APK not built. Both actual failures identified: #173 tests/input.test.cjs P5.3 Core Characters expected obsolete "Future Career · Level 40" instead of approved "Win level 15"; following expectations also still required Gems preview and disabled card. #358 tests/neon-p45-result.test.cjs P4.17 failed ReferenceError isInfinityResult is not defined because isolated VM fixture omitted the real dependency. All eight newly added P9 tests passed (#12–13, #33–38), as did historical full-edition label test #174.

Test-only correction: #173 asserts all six new Core milestone labels, locked unearned characters, all three Gem prices, unaffordable state, unchanged wallet and ownership after attempted zero-balance purchase; existing 25 catalog, real equip, filters and pagination assertions retained. #358 evaluates the real production Infinity helper with campaignLimit 30, retains old reward assertions, adds actual final-win Coins/Gems/XP and Infinity text, no mutation and negative checks on loss/missing final victory. No runtime code, price, reward, save or design changes; no tests removed/skipped. Expected total 440 unchanged. Full suite rerun pending; do not mark PASS yet. P9.4 integrated device/browser checks and initial wallet-write edge remain open; P9.5 complete distinct Skin identities mandatory. No PowerShell or paid build capacity.


## P9.4A regression PASS / P9.5A Home preview material candidate (2026-12-02)

Owner supplied TAP summary: 440/440 PASS, zero fail/cancelled/skipped/todo, duration 5906.104917 ms. Uploaded build_web_app_and_sync_android.log (17).txt: Vite build and Android sync PASS; Profile Alpha 25/25, Vault 20/20, Theme 37 reference + 101 Master + 12 Career, packaged SHA256 and four fonts PASS. build_installable_apk.log (18).txt: Gradle BUILD SUCCESSFUL, debug APK assembled; nonblocking SDK/Gradle warnings. Candidate expected 054b886; source-commit metadata absent from supplied logs, so provenance not independently verified. Integrated wallet/Infinity device/browser checks and initial wallet-write edge remain OPEN. Do not equate regression pass with full P9 acceptance.

P9.5A source candidate: five distinct read-only Home preview materials (Royal metal, Cyber circuit, Ice/Fire crystal gradient, Wood grain, White matte), scoped to existing Core preview marker in neonControls layer. Existing bundled arena artwork reused; no new assets or spending. No live skin activation, economy, storage, gameplay, or approved normal Neon changes. One static contract test added; expected regression count 441, not run. Browser/device visual QA still required, including legibility, icons, disabled controls, other screens, actual gameplay and outcome art/audio; this is NOT full theme readiness. Core scope six themes, seasonal/prestige remain previews. Next: complete theme coverage, then validate all screens and gate activation only after acceptance. No GitHub Actions or paid build capacity.


## P9.5B — Core non-Neon screen material candidate (2026-12-02)

Add isolated core-p95-theme-materials.css imported after existing Core sheets. Five base themes reuse bundled Master arenas and transparent Vault victory images; dedicated material tokens, screen backgrounds, controls, selected/focus/disabled states, modal surfaces, scoreboard, read-only Board preview and outcome presentation. Defeat/draw use provisional geometric symbols, not final dedicated artwork. Existing renderer, sound cues, Home preview P9.5A, rewards, storage, entitlement and gameplay logic remain unchanged. No Neon or seasonal/prestige active selectors; Core readiness still Neon only. Two static tests added (expected 443 total, not run). Live non-Neon styles are candidates, unreachable by ordinary equip while gate closed; Board preview can be reviewed now. Full interactive Core layout adaptation, outcome art/audio, all scene browser/device QA and readiness approval remain OPEN. No new assets, paid credits, GitHub Actions, or APK build. Next group a test-only isolated browser theme matrix and resolve visual coverage before activation; do not claim all skins finished.


## P9.5C — Outcome crest candidates / isolated Core theme visual matrix (2026-12-02)

Add ten original lightweight SVG crest candidates (five theme-specific defeat and draw pairs), use existing five transparent victory assets, no paid assets. Existing outcome data/audio/game logic, Neon CSS and Core readiness gate unchanged. Add isolated Chromium script for two portrait viewports (360×780, 412×915): actual Skin Vault Home/Board/Effects previews, storage and gate checks; separate CSS-only DOM fixtures for five locked themes' menu scenes, gameplay shell, help, daily and three outcomes; verify asset decoding and geometry, retain screenshots, report, source revision and regression log. Fixtures deliberately do not equip skins, invoke reward paths, or prove real renderer/navigation/audio or actual full Core scene layouts. One static regression contract added, expected 444 tests. New manual Codemagic RombMaster Core Theme Browser QA (mac_mini_m2 free capacity only); no Actions or APK. Run this grouped browser + regression gate before further styling or enabling any non-Neon theme; visual acceptance and real interactive validation remain open. Do not mark QA PASS until evidence arrives.

## P9.5C.2 — Gameplay shell fit and fixture navigation follow-up (2026-12-02)

Evidence: second Core Theme Browser QA log reports 444/444 regression PASS, 1,645/1,655 visual checks passing, 158 screenshots and no browser errors. All ten failures are horizontal overflow in the five non-Neon Gameplay CSS fixtures at both portrait sizes. The prior Back hierarchy timeout is resolved. Source inspection identifies a missing active-view state in the fixture and an inherited arena-brand width exceeding its content box; these are candidate causes, not yet independently confirmed by the report. Scope the banner fit fix to the five non-Neon Core themes only; mirror the actual match view classes in the fixture, retain the original overflow threshold and report measured overflow and descendant geometry. No change to Neon, renderer/input geometry, rewards, persistence or readiness/entitlement gates. Next: rerun the same manual Codemagic Core Theme Browser QA and inspect report/screenshots; P9.5C remains OPEN until the complete matrix passes and visual review is performed. CSS fixtures are not live gameplay acceptance. No APK or new paid assets for this round.

## P9.6A — Isolated Neon-derived theme foundation (2026-12-02)

Owner approved shared layout and distinct per-screen theme packs. Created candidate branch `feat/p96-shared-theme-foundation` from P9.5C.2 `405072e8`; original closed-test branch remains unchanged. Added shared candidate geometry for five non-Neon Core skins, separate 13-scene artwork routing per skin (65 reserved slots, existing local art fallback), and two regression contracts. Frozen Neon files, skin readiness, economy, game/input/save logic remain unchanged. Existing actual Home Preview is reused. New art generation and visual acceptance are OPEN; no new asset is claimed or activated. Royal Gold is the proposed pilot before repeating for other skins; full plan in design/P96-THEME-PACKS.md. Run grouped browser and regression QA on candidate after current build, not an APK or entitlement change. Final common Neon migration requires parity and explicit visual review.

## P9.6B — Royal pilot intake and browser routing verification (2026-12-02)

Added seven distinct Royal Gold scene art briefs, dry-run-first local importer for 1440x2560 WebP previews (250 KiB maximum per file, distinct content, seven required inputs), and preview/hash/byte metadata separate from approval. Extended existing browser matrix to verify computed background and independent route probes, including actual Home/Board previews, with restoration before capture; no storage writes or gate changes. Extended source/dist/Android asset verifier for staged assets. Current staged art: 0/65; generation and browser execution OPEN. No credits spent. P9.5C.2 active branch remains untouched; P9.6 candidate must run existing grouped workflow and review before merge. See design/P96-ROYAL-PILOT.md.

## P9.6C — Royal Gold generated artwork candidate (2026-12-02)

Seven independent Royal Gold backgrounds generated and locally optimized: Home, Quick Play, Career, Gameplay, Victory, Defeat, Draw. Source 941×1672 each, normalized to 1440×2560 WebP, 1,660,850 total bytes, seven distinct SHA-256 hashes, all below 250 KiB. Two UI concept collages excluded; not app assets or actual game screenshots. Evidence: design/P96-ROYAL-ART-EVIDENCE.json. Binary archive Royal-Gold-P9.6C-WebP.zip is prepared outside GitHub; binary transfer to candidate branch is still OPEN. Added exact-byte dry-run-first importer scripts/import-p96-royal-webp.mjs (requires Node only). No changes to active branch, Neon, economy, game logic, approval or readiness. 0/65 currently staged in repository; 7/65 generated locally. Next: extract archive, dry run, --apply on candidate branch, commit only seven WebPs and CSS/contract, run Core Theme Browser QA. Visual and Android approval remain OPEN. No Picsart credits used.

## P9.6C.1 — Royal Gold transfer checkpoint (2026-12-03)

Local archive independently re-opened and verified: 7/7 distinct WebP files decode at 1440×2560; per-file SHA-256 and bytes match P96-ROYAL-ART-EVIDENCE.json, total 1,660,850 bytes. ZIP SHA-256: 5fb7712d348e9114a2e47e2323c689cd5118811ae93508054ff03f544eacdde7. A Windows transfer helper P96C-Import-RoyalGold.ps1 is supplied alongside the archive in chat: it clones only the candidate branch into a fresh temporary checkout, validates ancestry and archive, runs existing dry-run and apply importer, targeted tests and source asset verifier, appends progress to six docs, stages only approved paths, makes a normal non-force push and verifies the remote commit. Execution, 7/65 repository staging, browser matrix and Android visual review remain OPEN until reported. No production approval, no Neon or gameplay changes. The previously supplied P9.5C logs (444/444 regression, 10 visual overflow failures in the newer of those two logs) do not confirm the later P9.5C.2 fix; await build evidence with source commit. Next: run Core Theme Browser QA on candidate only after verified transfer. Do not activate non-Neon skins.


## P9.6C.1 - Royal Gold preview assets imported (2026-12-03)

Seven exact WebP candidates imported, SHA-256 and byte budget verified; P9.6 targeted tests and source asset verifier PASS. 7/65 staged in this candidate branch, production approval remains null. No Neon, gameplay, wallet or release gate change. Browser matrix and Android visual review remain OPEN. Next: run RombMaster Core Theme Browser QA for this commit.

## P9.5C.2 — Browser QA confirmed (2026-12-03)

Evidence: RombMaster_4_artifacts.zip, source-commit.txt = 405072e8e6020698a2aa43b8eedbd4c43df1cb23. status.txt browser=0 / regression=0; browser.log and report.json: 1,619/1,619 checks PASS, 158 screenshots, zero failures or uncaught browser errors; regression.log: 444/444 PASS, 5,892.00525 ms. Portrait 360x780 and 412x915. Previous horizontal overflow failures resolved in this matrix. Automated P9.5C.2 gate PASS, not final skin visual acceptance: actual Vault previews are real; other scenes are DOM/CSS fixtures, not active matches. Royal screenshot review shows legacy gradient-only menu/game/results backgrounds (also recorded in computed backgroundImage), residual Neon elements, sparse result layout and no real board in gameplay fixture. These are visual/integration limitations to address in P9.6, not a new regression failure. This archive does NOT test the seven new Royal WebPs or candidate commit ebbe8bdb; run RombMaster Core Theme Browser QA on feat/p96-shared-theme-foundation (446 expected regression tests). Keep CORE_READY_SKINS unchanged; no merge or APK approval from this evidence alone.

## P9.6D — CSS artwork cascade correction (2026-12-03)

Evidence: capture_chromium_screenshots_and_run_regression_checks(5).log, 446/446 regression PASS (6610.84975 ms), 2,170/2,370 browser checks PASS, 158 screenshots, zero uncaught browser errors; 200 failures exclusively actual painted asset and independent slot routing across 5 non-Neon skins × 10 scenes × 2 portrait sizes × 2 checks. No overflow or decode failures listed. Exact build source SHA not included in this log; candidate branch context and 446-test count consistent with P9.6. Source inspection identifies higher specificity of legacy style.css selectors using :is(...:has(#career-page:not([hidden]))) overriding the ordinary P9.5 scene background. Apply narrowly scoped important scene background declaration, retain independent per-screen tokens, reduce excessive gradient opacity (38/22/48%) and clear outer menu shell/page backgrounds to expose art. Add route diagnostic on failure; do not remove or weaken the two failing assertions. This is a candidate correction, not a verified PASS; next run same Core Theme Browser QA on candidate branch and inspect screenshot ZIP before further styling. Seven Royal WebPs remain staged, other slots use local fallback, gate stays Neon-only. No changes to gameplay, save, wallet, input or Neon files. Visual approval remains OPEN.

## P9.6D PASS / P9.6E candidate material and visibility polish (2026-12-03)

RombMaster_6_artifacts(1).zip source-commit 03984b075826a921244e395e095f524989827ec4: browser=0, regression=0; 2,373/2,373 browser checks, 446/446 regression (5981.153375 ms), 158 PNGs, zero browser errors. Prior 200 route failures resolved. Reviewed all 15 Royal captures at each of 360x780 and 412x915. Home and Gameplay artwork is recognizable, but opaque Results center panel conceals outcome scenes, inherited backdrop blur obscures Quick/Career/Settings; Home preview retains Neon logo/colored edges; settings sound art, Quick board sample and vault details retain Neon motifs; gameplay/results/menu outside real Vault previews remain CSS fixtures, not actual matches. Six secondary Royal slots still fallback. P9.6E candidate: clear background and backdrop blur on outer shells, visible menu sections and result panel for five non-Neon candidates; add explicit computed-cover assertions (6 menu scenes x 3 covers + 3 result scenes x 1 cover = 21 per skin/size = 210 new checks, total expected 2583 if control counts unchanged); Royal-only beveled brass/dark glass buttons, primary gold actions, clean titles and recolored read-only Home logo/rims. No changes to readiness, saves, economy, renderer or live Neon. New correction untested; repeat Core Theme Browser QA, review actual screenshots. Further work: actual match QA, theme-specific icon/brand assets and secondary scenes; no visual approval yet.

## P9.6E visual matrix PASS / P9.6E.1 isolation fix (2026-12-03)

Evidence: capture_chromium_screenshots_and_run_regression_checks(6).log: 2,583/2,583 browser checks PASS, 158 screenshots generated, zero browser errors; regression 445/446 PASS, one FAIL (#383 P9.5B materials isolation), duration 5693.402625 ms. All 210 added covering-surface assertions passed. The Royal read-only Home preview uses a Neon root with a mandatory Royal preview attribute; its addition to core-p95-theme-materials.css violated the existing static no-Neon-selector boundary. Move the exact unchanged preview block to src/theme-p96-royal-preview.css, import immediately after the original material stylesheet, keep test #383 unchanged and add a separate selector scope/import guard (447 expected tests). Static source checks confirm six root selectors all require the Royal read-only preview; no changes to actual visual CSS declarations, Neon source, readiness gate, economy or gameplay. Build SHA not supplied by log; context/count consistent with P9.6E. Next: same Core Theme Browser QA, 447/447 regression and 2583/2583 visual expected; retrieve screenshot ZIP for visual judgment. P9.6E.1 not yet run; no final visual approval.

## P9.6E.1 PASS / P9.6F primary-action cascade refinement (2026-12-03)

RombMaster_8_artifacts.zip confirms source 5793f650e126488ade14324093d0bffa903c95d5, browser=0/regression=0, 2,583/2,583 browser checks, 447/447 regressions (4195.435625 ms), 158 screenshots, zero browser errors. Reviewed all 30 Royal captures: seven main scenes now show artwork; outer panels no longer obscure Results. Computed control styles still showed the dark secondary face on intended gold Start match/Replay, and Neon rim on read-only Home Play/Exit preview. Correct the primary selector specificity and explicit Royal-only preview rim; extend existing preview scope guard to nine selectors, add 12 computed browser checks (2 Home + 4 fixture checks per viewport; expected 2595). No change to asset bytes, layout, game logic or entitlement gate. Six Royal secondary backgrounds still fallback; residual Neon board/illustrations and small result crests require further visual work. Real Vault preview vs CSS fixture distinction retained. P9.6F correction not yet built; visual acceptance and Android match QA remain OPEN. Next: repeat candidate Core Theme Browser QA; 447/447 and 2595/2595 expected. No merge or activation.

## P9.6F candidate browser QA PASS / P9.6G grouped Royal completion (2026-12-03)

Evidence: RombMaster_9_artifacts.zip, source 709d29009a68b8cb8a86d72396fafe84f5ada185; browser=0/regression=0; 2,595/2,595 browser checks, 447/447 regression tests (3952.041667 ms), 158 screenshots, zero browser errors/failures. All 12 added Royal primary-action/rim assertions pass. Reviewed all 30 Royal captures at 360x780 and 412x915: Start match and Replay show gold faces; Home Play and Exit preview have gold rims, but Home header/logo/rivals retain Neon details. Keep seven existing backgrounds. P9.6G planned: six distinct secondary scene backgrounds (Profile, Settings, Daily Challenge, How to Play, Infinity, Vault), Royal-only icons, board/tutorial illustration, readable selected states and stronger result emblems. Skin Store fixture has dark icon silhouettes; verify actual assets. Neon-shell Vault preview remains separate from themed fixtures. Actual equipped Royal match, Android capture, full visual approval and release readiness remain OPEN; do not alter entitlement, economy or gameplay, or merge/activate based on browser fixtures. No P9.6G implementation claimed.


## P9.6G.3 - Royal secondary preview assets staged

Six distinct local WebP backgrounds (profile, settings, daily, help, arcade, vault) added from verified archive 0d105dbf6dcd5814272ec38dac07bf4b6401a927d9b4be55b8f58349c32eb186; 1440x2560 output, upscaled from individual 333-337px wide crops, not native 2K. 1,317,824 bytes total. Previous Windows attempt stopped before commit (433/448) with CRLF checkout differences; this retry pins LF and checks exact checkout bytes. Existing seven pilot backgrounds preserved; 13/13 Royal preview slots, approval remains null. P9.6G.1/G.2 material and Home HUD code included; local regression, build and dist asset verifier PASS. Browser and Android visual QA, new premium outcome artwork and actual equipped match remain OPEN. No Neon/economy/renderer/entitlement change. No merge or activation.

## P9.6G.4 Royal result crests — candidate (2026-12-04)

P9.6G.3 import f118773 verified: 448/448 regression, production web build and asset verification PASS, 13/13 Royal backgrounds staged; all approvals remain null. P9.6G.4 source 1343cbe0 adds three local 256-viewBox SVG result crests (crown, broken shield, balance), Royal-only result CSS, manifest routing, packaged byte parity and new regression/browser assertions. Legacy Vault Effects art remains unchanged. Next: Core Theme Browser QA, expected 449 regression tests and 2615 browser checks if all fixtures complete. No new QA PASS claimed; active board/Android QA, visual approval and production readiness remain open. No economy, gameplay, entitlement or Neon changes. npm audit findings remain open before release.

## P9.6G.5 / G.6 — 2026-12-04

Browser QA e761e895: 449/449 regression, 2615/2615 visual checks, 158 screenshots, zero browser errors (reported PASS). G.6 candidate: Royal-only profile contrast, speaker size, Vault SVG contrast, Quick icon treatment, Home preview icon palette, result crest sizing and title pseudo-element suppression; Effects artwork now uses Royal result crest. New regression expected 450; browser and Android active-board verification pending. No background, economy, entitlement or production activation changes. Visual effectiveness of duplicate-symbol suppression and actual board colors remains to be verified.

## P9.6G.6 Final Browser QA — 2026-12-04

Codemagic RombMaster_11_artifacts.zip source 115ce8ba20a67e2c36d7be9e7821efa30c5b6078: regression 450/450 PASS (5432.527666 ms), browser 2615/2615 PASS, 158 screenshots, zero browser errors; status browser=0/regression=0. Reviewed all 30 Royal screenshots at 360x780 and 412x915. Results duplicate title symbols absent, new crest visible in real Effects preview, speaker reduced. Remaining observations: Quick main miniature still Neon palette, Home Profile/Store icons and progress retain cyan/blue, Store category silhouettes remain black; Profile fixture shows Player pane rather than Statistics. Non-Neon scene fixtures do not exercise actual game render or navigation, and gameplay/daily boards blank in fixtures. Next gate: controlled Android QA with active Royal board and actual navigation; verify these remaining details before further polish or activation. No production readiness approval, no economy or entitlement changes. Do not repeat successful browser checks without source changes.

## P9.6G.7 — isolated Android Royal QA workflow (2026-12-04)

Dedicated manual Codemagic workflow `rombmaster-royal-device-qa` (RombMaster Royal Gold Device QA APK) only runs on the candidate branch. Normal regression and asset checks precede one temporary checkout-only presentation override in applySkin; production readiness remains Neon-only and no wallet, entitlement or purchase rules are altered. Distinct application ID com.rombmaster.game.royalqa and launcher label RombMaster Royal QA, existing cloud test signing key, debug APK only. Existing Cloud Test APK workflow untouched. Artifact includes source revision, SHA256 and exact QA-only source diff. This APK starts in Royal on a separate app data sandbox; it is not intended to verify Royal purchase/equip or to be published. Actual Android build and hands-on active-board QA pending. No release approval. Next: check Home/navigation, Quick board/active match, Career, Daily, Profile Statistics, Settings, Skin Store, results and restart/offline. Separate QA app starts with fresh local profile/progress.

## Owner-approved next development phase — 2026-12-04

After completion and acceptance of P9 skin work, execute **P10A — Career Tactical Evolution** before integrated release polish. Scope and acceptance: [Career Tactical Evolution](design/P10A-CAREER-TACTICAL-EVOLUTION.md). Pilot levels 6–10, Trickster tactical finale, direct Continue, rival tactical identities, optional replay-based defeat feedback and mastery stars, then extend accepted design across remaining chapters. Preserve save/replay compatibility, game rules and economy; no paid tactical advantage. Existing P10 Global Polish & Release Candidate is retained as P10B, not removed. Historical P10 QA references still apply. P9.6G.7 device QA remains current; P10A is planned only and no runtime/workflow changes are authorized by this documentation update.

## P9.7 — Unified UI & Theme Packages (owner approved 2026-12-04)

P9.7A candidate: shared geometry tokens and compact/primary control shapes in `src/ui-p97-geometry.css`; five candidate material blocks no longer define individual corner radii; common layout uses control height/back width tokens, and candidate Home previews share the shape tokens. Added regression and browser token-propagation checks; no QA PASS yet. P9.7B/C: migrate remaining legacy geometry including Neon with measured parity, audit exceptions and verify all six skins before mass-producing remaining themes and before P10A. Existing P9.6G.7 Royal Android QA applies to its original commit only. No readiness, economy, save or game changes. See `design/P97-UNIFIED-UI-THEME-PACKAGES.md`.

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


## P9.7C.3 — integrated Browser QA PASS (2026-12-04)

Owner supplied RombMaster_14_artifacts.zip: source-commit 535c04f0a3ce58ae90fb8e0ce07409e57c3ad5c9; browser 2909/2909 PASS, 168 screenshots, zero browser errors; regression 457/457 PASS (7274.625791 ms); status browser=0/regression=0. Responsive crest checks pass. Visual review of Royal and White 412x915 sheets shows improved Royal crest hierarchy and multi-column profile counters, but compressed Profile tabs, cyan Settings switch accents and residual theme inconsistencies remain; fixture gameplay/daily/store do not prove populated runtime screens and Home preview is not active Home. No new runtime changes. Proceed with isolated Royal Android QA #3; verify actual Profile tabs/modal, Career, populated board and reward layout, toggle paint, Home and navigation; no skin activation or release approval until visual acceptance. Remaining four skin packs still require production artwork/polish.


## P9.8A.5 — Royal Gold artwork integration (2026-12-05)

Royal Gold Picsart artwork candidate integration complete, local regression and browser checks passed. Next gate: grouped Royal Gold Device QA APK and physical-device visual acceptance. After Royal approval, reuse the theme package for Cyberpunk, Ice & Fire, Classic Wood and Minimal White, then proceed with tactical rival duels in Career.

## P9.9A — Neon geometry parity recovery (2026-12-05)
Owner rejected Royal QA #3 visual parity (35744.mp4): scrolling, mismatched button shapes/spacing, Career tabs, Profile duplicate Skin Store, and layout divergence. Android build and 21 artwork hashes passed but visual acceptance FAILED. Neon is the reference: shared structure, control geometry, typography hierarchy, navigation and fit; packages replace paint, background, art and board cosmetics only. Candidate first slice derives Profile geometry from existing Neon rules, without copying paint or changing Neon selectors. Duplicate Profile Skin Store hidden for Core. Local regression 457/457 and Vite build PASS. Chromium CSS skin-switch probe of actual Players page at 360x780 and 412x915: identical Profile tabs/body/shell/menu dimensions and no overflow in measured containers; shortcut hidden. Does not certify all panes, actual equip, Android or visual/material parity. Remaining: consolidate geometry into one canonical source rather than duplicate rules, validate Characters/Statistics/Achievements, apply parity migration across all other screens, measure controls and scroll, then one manual Codemagic APK after grouped corrections. Do not activate Royal or produce more skins before parity acceptance. Owner runs Codemagic builds and Picsart imports manually; assistant prepares commits, branch/workflow instructions and creates Picsart assets as needed. No automatic builds.


## P9.9B — Shared Neon geometry compiler (2026-12-05)
Candidate Core packages now derive allowlisted layout and typography from existing Neon CSS at Vite transform time; no maintained duplicate geometry stylesheet, no copying of skin-specific artwork or paint. Shared semantic Statistics/Achievement glyph masks retain package-specific colors. Royal Home and secondary materials refined; duplicate Profile Skin Store remains hidden. Local Vite build PASS; regression 458/458 PASS. Actual navigation followed by temporary CSS-only Royal switch: 13 screens at two mobile sizes, 26/26 measured scenes without overflow, 21/26 matching measured rectangles within 2 px; remaining differences Home and Quick Play at both sizes, Statistics at 412 width. This is not equip or device QA. Earlier broad fixture run 3007/3007 passed before final tweaks; latest broad run incomplete (ready locator timed out after 2179 checks and 124 screenshots, no uncaught browser errors). Visual review confirms Royal logo and semantic icons but control shape/material parity remains open. No new artwork, release activation, game rules, or Codemagic changes. Next resolve remaining geometry and button materials and repeat browser QA before requesting a grouped owner-run Royal Device QA APK.


## P9.9C — Shared layout and control parity (2026-12-05)
Extended the canonical geometry compiler to include Home reference rules in style.css/skin-store-compact.css, border widths/styles, font shorthands and shape definitions. Removed obsolete candidate HUD layout and Royal-only Home action text/icon positioning; icons now occupy shared slots, and the active Help action uses the reference text-only layout. Added layered Home glass/inset rims and selected state treatment. Quick Play primary cut uses the shared token (10/10 five-candidate/two-viewport propagation probes). Local regression 458/458 PASS, production web build PASS, asset hashes including 21/21 Royal artwork and four fonts PASS in dist. Actual navigation with temporary CSS-only Royal presentation: 26/26 measured screen/resolution cases within 2 px, 102 selected rectangle slots, zero measured scene overflow; last change only replaces the 12px Quick Play shape literal with the equal default shared token. Broad Core browser suite 3005/3005 PASS, 170 screenshots, zero uncaught browser errors. No gameplay, wallet, entitlement, production readiness, artwork bytes or Codemagic workflow changes. Geometry gate passes for these measured scenes; package material/visual approval and actual equipped-renderer behavior are not certified. Owner to run one isolated Royal Gold Device QA APK on the feature branch and test S24 Ultra; no production activation, no new artwork import required. Other skin production artwork/polish remains pending.


## P9.9C — Android build evidence and next gate (2026-12-05)
Source checkpoint: 593af183a522b188c554b7e2fae3c5b95d4b4d91. Owner-supplied latest logs: Gradle debug BUILD SUCCESSFUL (1m12s, 160 tasks); Vite build and Capacitor Android sync PASS; Royal artwork 21/21, crests 3/3, profile 25/25, Vault 20/20, fonts 4/4 and 17,339,966 theme asset bytes verified in dist and Android. Preview staging remains 13/65. Forced Royal presentation is QA-only; ownership/readiness unchanged. Logs do not independently identify the source commit or APK hash; Android build evidence is PASS, exact revision linkage and physical-device visual acceptance remain OPEN. Previous source/browser evidence remains 458/458 regression, 3005/3005 browser, 26/26 measured geometry cases. Track CSS size 1,484.27 kB (195.28 kB gzip), Gradle 9 deprecation, SDK XML mismatch, flatDir and deprecated bundledWebRuntime as pre-release technical debt, not build failures.

Next sequence: (1) confirm APK revision and S24 Ultra Royal visual/navigation QA, including actual equipped renderer separately from forced presentation; (2) freeze accepted shared geometry and Royal materials, then finish Cyberpunk, Ice & Fire, Classic Wood and Minimal White packages with independent artwork/material QA and unchanged game logic; (3) P10A tactical rival duels as Career chapter finales, then Career variety; (4) release-scope functional/device regression, performance and Play closed-test preparation. Preserve the existing no-ads/no-purchases first closed-test scope; monetization follows playtesting. No production activation, paid spending, or runtime changes in this documentation checkpoint.


### P9.12C — current checkpoint (2026-12-06)
- Shared SVG `94dcd368`; Royal startup `92a6bc1d`, `41301c56`; source inspection 8/8 PASS, QA record `1f148ea3`. Runtime regression, Chromium and Android QA #6 pending.
- Mandatory owner rule: update all six development documents individually with separate confirmed commits after each implementation, correction or completed check, in ROADMAP order (`ad87e94d`). Retry failed writes before proceeding; no phase completion until synchronized.
- Next: finish documentation, verify CSS cascade and SVG visibility, run grouped QA. No release acceptance.

## P9.12D — Royal Home and Store preview (2026-12-06)

Commit `4d8c1c4f` lets the Royal package supply the board gradients in Store preview. Chromium at 360×780 and 412×915 confirmed a visible SVG, matching sampled cell gradient (#62502c) and zero document overflow on settled Home and preview. Equipped Royal ran both trace animations at 0.5 seconds and settled by 4 seconds. The browser used the disposable Codemagic Royal override. Full regression passed 458/458. Next is the owner's Royal Gold Device QA APK #6 on Android.


## Royal Android video review — 35792.mp4 (2026-12-06)

The capture shows a dark rectangle over the Home hero on launch and a wordmark with no visible diamond board after settling. Mark Royal Home hero visibility as failing in the recorded build. The recording shows Quick Play, Gameplay, Career, Profile, Daily, Help and Defeat. Store Home Preview and APK source revision remain unverified. Next, confirm the tested revision and inspect the Royal Home SVG and compositing layers in Android WebView.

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
- `52be8cc`: remove Royal tutorial panel dark overlay.
- `9588331`: unify Royal Back control material.
- `5662a90`: explicit Royal startup trace visibility and gold SVG paint, retaining shared SMIL trajectories and timing.
- All original user-reported items now have candidate fixes or prior approval. Additional visual parity review, current-source regression, browser QA and Android acceptance remain pending. Do not treat source changes as QA PASS or release approval.

### P9.13R — Regression contract alignment (2026-12-06)
- Previous Codemagic regression: 455/458; failures #219, #338, #437.
- Updated all three test contracts for opaque Neon/Royal cells, scoped finite outcome motion, and premium effects with reduced-motion and alternate-skin guards. Latest test commit `615334ad`.
- No gameplay or economy changes. Fresh regression, browser and Android visual QA remain pending; no release approval.

### P9.14 — Royal Gold Final Polish (2026-12-06)
- A `05c119c`: neutral startup guard until skin is known, Neon/Royal launch palettes.
- B `2d3db44`: Home label contrast; approved header and geometry unchanged.
- C/D `e09f9b8`: warm Career portrait lighting and transparent tutorial content.
- E `da830cc`: Royal ghost-grid contrast.
- F `f93dd03`: Profile statistics, portrait background and management materials; existing shared alpha assets retained.
- All six source phases committed. Regression and browser/device QA pending, including cold startup, all 25 characters, layout stability, Defeat/Draw and reduced motion. No gameplay/economy changes or release approval.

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
- Source checkpoint: f53a5e4. P9.16A implemented (shared premium control material, interaction states, candidate titles/ink/safe-area); 465/465 regression and web/assets/fonts PASS. Browser/native parity pending. Continue in order: B Profile geometry; C Career; D Gameplay; E motion/results; F secondary screens; G grouped device QA. No new skin release approval.


### P9.16B.1 (2026-12-06)
- Source ce8aa672: widened 29 existing Profile/Characters/Management geometry rule lines to all six Core skins. No game/economy or artwork changes. Neon computed geometry and regression remain unverified; do not claim visual parity. Next: fixed character gallery slots and pager, then statistics/achievements and grouped QA.


### P9.16B.2 (2026-12-06)
- Source e687b8c: shared Core Characters gallery column/row sizing, fixed portrait/name/status tracks and page-height reservations; replaced conflicting flex card fallback with grid. No entitlement, economy or artwork changes. Local regression 465/465 and Vite build PASS. Browser/native visual stability and parity remain unverified. Next: Statistics/Achievements and grouped QA.


### P9.16B.3 (2026-12-06)
- Source 46b7158: shared existing Statistics/Achievements stability CSS across Core skins, including overflow-anchor, medal tracks, text and hidden states. Added one source regression check. Local regression 466/466 and Vite build PASS. Chromium launcher present but executable missing; computed browser/native visual parity remains pending. No artwork, entitlement or economy changes. P9.16B.2 documentation complete 6/6. Next: grouped Profile visual QA, no Royal readiness activation until accepted.


### P9.16C.1 (2026-12-07)
- Source 5f81f4d: candidate Career level and mission cards now consume the shared premium optical recipe, with cleared and locked semantic treatments; Neon reference retained. No gameplay, rewards, artwork or entitlement changes. Regression and visual QA pending; previous 466/466 applies to P9.16B.3 only. Next: Career rival cards and progress hierarchy.


### P9.16C.2 (2026-12-07)
- Source 8d5943e: shared candidate Career rival panel materials, current/defeated states, progress fill and mission XP contrast using existing package tokens. Neon reference, game logic, rewards and entitlement unchanged. Regression and computed visual QA pending; no APK started. Next: Career regression and P9.16D Gameplay/HUD.


### P9.16D.1A (2026-12-07)
- Sources fa76d38 and 9293db6: shared tactical match header geometry across all six Core skins; five candidate packages supply match header paint aliases while Neon fallback values remain intact. No gameplay, economy, entitlement or artwork changes. Regression, Vite build and computed visual/device QA for C/D remain pending; previous 466/466 applies to P9.16B.3 only. Next: P9.16D.1B shared scoreboard/logo, D.2 board, D.3 controls/motion and D.4 regression. No APK or GitHub Actions started; Royal readiness remains gated by owner visual acceptance.


### P9.16D.1B — Scoreboard (2026-12-07)
- Sources a52825e and 6d8913b: shared compact scoreboard geometry across six Core skins; candidate package-driven card lighting, active side borders and score accents. Neon paint retained. Logo review, prior header token verification, regression, web build and computed visual/device QA pending. No gameplay, economy, artwork or entitlement changes. Next: logo review and D.2 board parity.


### P9.16D.1C — Gameplay logo (2026-12-07)
- Sources df3b243 and d6776a7: common six-Core gameplay logo slot using base Neon dimensions (50–84px height, width capped at 540px), contain sizing preserves artwork aspect ratio. This also changes Neon background sizing; verify reference appearance and board fit before acceptance. Header P95 aliases and candidate selectors inspected; runtime side-color resolution remains pending. No game/economy/asset/entitlement changes. Regression, build and browser/device QA pending. Next D.2 board parity.


### P9.16D.2 — Board Visual Parity (2026-12-07)
- Sources 790e243, df58246, 274235c: shared static board separation with package-specific colors; stronger metal captured-cell gradient opacity (including Royal), no extra edges. Existing shared X/O geometry and gold/platinum colors retained. No board/input/ownership/scoring/AI/economy changes. Visual contrast, CSS stacking, regression and device QA pending. Next D.3 controls and effects.
