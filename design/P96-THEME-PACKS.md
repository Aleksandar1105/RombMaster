# P9.6 — Neon-derived theme system and screen artwork

Status: foundation candidate, isolated branch. P9.5C.2 remains on the active closed-test branch; no merge until its QA and this candidate's QA are complete.

## Architecture
- Keep the approved Neon files byte-identical. Home preview already reuses actual Neon layout and read-only state.
- One candidate geometry sheet for Royal Gold, Cyber, Ice, Wood, White; separate artwork routing. This is a staged migration, not yet the final single source of truth for Neon.
- Existing P9.5 materials and crests remain as fallbacks; no missing or remote asset referenced. The JSON contract reserves 65 independent file names, but does not claim that new artwork exists. Future approved assets replace the relevant CSS variable and manifest entry together.
- Preserve original game renderer, actual match sizing, input, wallet, local slots, sound, career and navigation. CORE_READY_SKINS remains Neon only.

## Visual direction
| Skin | Material language | Lighting / X-O distinction |
|---|---|---|
| Royal Gold | Deep obsidian marble, brushed gold, architectural symmetry | Warm metal / cool ivory |
| Cyber | Dark violet technology, circuit motifs, faceted metal | Magenta / acid green |
| Ice | Frosted glass, crystal, silver, dark blue depth | Amber / ice blue |
| Wood | Walnut, carved wood, bronze inlay, subtle grain | Warm copper / cool jade |
| White | White ceramic, brushed steel, soft neutral stone | Wine / deep blue |

## Asset production order
Royal Gold pilot first: Home, Quick Play, Career, Gameplay, Victory, Defeat, Draw; validate on the real Home preview and isolated browser scenes, then repeat for the other four skins. Profile, Settings, Daily, Help, Arcade, Vault get distinct slots after core screens pass; reuse existing master art in the meantime. Existing outcome crests stay separate from backgrounds.
- Portrait source 1440x2560 (9:16) or equivalent; safe crop for 360x780 and 412x915 and landscape fallback. Optimize to WebP, provisional 150–250 KB target per background. No baked text, logos, buttons, UI, dots, board, numbers, or score.
- Gameplay: quiet center for canvas and low visual noise behind HUD/actions. Home: central emblem clearance and lower controls safe area. Career/Quick: calm readable center. Results: keep crest separate; victory upward light, defeat restrained, draw balanced.
- Secondary screens: quiet functional treatment; no unnecessary effects. White must remain readable without darkening the entire theme.
- Visual acceptance requires screenshots and actual Android interaction tests after owner approval; CSS fixtures do not prove a playable theme. Do not unlock, equip or sell until readiness passes. No paid generation without specific approval.

## QA and integration gates
1. Finish existing P9.5C.2 build on its original source.
2. Run candidate browser matrix and regression suite on this branch. Compare before/after Neon Home and active gameplay on both portrait sizes; inspect all captured scenes, especially header, results and controls.
3. Approve Royal visual pack before mass production. Then verify each complete skin, including real renderer colors, audio, animation, navigation, saved game and wallet isolation on device.
4. Only after parity and review, migrate remaining Neon geometry to the common layout and remove duplicate rules; merge in controlled increments.

## P9.6B — Royal pilot intake and routing verification

Seven art briefs in design/P96-ROYAL-PILOT.md. Dry-run-first local Pillow importer validates seven distinct portrait sources and stages bounded WebP candidates; manifest preserves approval as null. Existing browser matrix now checks actual painted assets and independently probes each per-screen token, restoring paint before capture. Packaged verification checks hashes and bytes. No new artwork has been generated; no visual QA is claimed.

## P9.6C — Royal Gold generated artwork candidate (2026-12-02)

Seven independent Royal Gold backgrounds generated and locally optimized: Home, Quick Play, Career, Gameplay, Victory, Defeat, Draw. Source 941×1672 each, normalized to 1440×2560 WebP, 1,660,850 total bytes, seven distinct SHA-256 hashes, all below 250 KiB. Two UI concept collages excluded; not app assets or actual game screenshots. Evidence: design/P96-ROYAL-ART-EVIDENCE.json. Binary archive Royal-Gold-P9.6C-WebP.zip is prepared outside GitHub; binary transfer to candidate branch is still OPEN. Added exact-byte dry-run-first importer scripts/import-p96-royal-webp.mjs (requires Node only). No changes to active branch, Neon, economy, game logic, approval or readiness. 0/65 currently staged in repository; 7/65 generated locally. Next: extract archive, dry run, --apply on candidate branch, commit only seven WebPs and CSS/contract, run Core Theme Browser QA. Visual and Android approval remain OPEN. No Picsart credits used.

## P9.6C.1 — Royal Gold transfer checkpoint (2026-12-03)

Local archive independently re-opened and verified: 7/7 distinct WebP files decode at 1440×2560; per-file SHA-256 and bytes match P96-ROYAL-ART-EVIDENCE.json, total 1,660,850 bytes. ZIP SHA-256: 5fb7712d348e9114a2e47e2323c689cd5118811ae93508054ff03f544eacdde7. A Windows transfer helper P96C-Import-RoyalGold.ps1 is supplied alongside the archive in chat: it clones only the candidate branch into a fresh temporary checkout, validates ancestry and archive, runs existing dry-run and apply importer, targeted tests and source asset verifier, appends progress to six docs, stages only approved paths, makes a normal non-force push and verifies the remote commit. Execution, 7/65 repository staging, browser matrix and Android visual review remain OPEN until reported. No production approval, no Neon or gameplay changes. The previously supplied P9.5C logs (444/444 regression, 10 visual overflow failures in the newer of those two logs) do not confirm the later P9.5C.2 fix; await build evidence with source commit. Next: run Core Theme Browser QA on candidate only after verified transfer. Do not activate non-Neon skins.


## P9.6C.1 - Royal Gold preview assets imported (2026-12-03)

Seven exact WebP candidates imported, SHA-256 and byte budget verified; P9.6 targeted tests and source asset verifier PASS. 7/65 staged in this candidate branch, production approval remains null. No Neon, gameplay, wallet or release gate change. Browser matrix and Android visual review remain OPEN. Next: run RombMaster Core Theme Browser QA for this commit.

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

After completion and acceptance of P9 skin work, execute **P10A — Career Tactical Evolution** before integrated release polish. Scope and acceptance: [Career Tactical Evolution](P10A-CAREER-TACTICAL-EVOLUTION.md). Pilot levels 6–10, Trickster tactical finale, direct Continue, rival tactical identities, optional replay-based defeat feedback and mastery stars, then extend accepted design across remaining chapters. Preserve save/replay compatibility, game rules and economy; no paid tactical advantage. Existing P10 Global Polish & Release Candidate is retained as P10B, not removed. Historical P10 QA references still apply. P9.6G.7 device QA remains current; P10A is planned only and no runtime/workflow changes are authorized by this documentation update.

## P9.7 — Unified UI & Theme Packages (owner approved 2026-12-04)

P9.7A candidate: shared geometry tokens and compact/primary control shapes in `src/ui-p97-geometry.css`; five candidate material blocks no longer define individual corner radii; common layout uses control height/back width tokens, and candidate Home previews share the shape tokens. Added regression and browser token-propagation checks; no QA PASS yet. P9.7B/C: migrate remaining legacy geometry including Neon with measured parity, audit exceptions and verify all six skins before mass-producing remaining themes and before P10A. Existing P9.6G.7 Royal Android QA applies to its original commit only. No readiness, economy, save or game changes. See `design/P97-UNIFIED-UI-THEME-PACKAGES.md`.
