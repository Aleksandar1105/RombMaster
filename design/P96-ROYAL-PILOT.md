# Royal Gold — seven-image pilot art specification

Status: generation pending; no image claimed or approved. Use the same visual identity across all seven images but distinct compositions, not duplicates. Portrait 9:16; clean high-end 3D architectural game environments. Deep obsidian and warm charcoal marble, restrained polished gold edges, warm ivory reflections. Quiet usable center, luminous accents at edges, never text, logo, UI, people, buttons, game grid, trophy, numbers or baked-in score. No external links in shipped app. Use the existing transparent crests.

| Filename | Composition |
|---|---|
| home.png | Monumental symmetrical royal atrium, softly illuminated low gold podium, subtle arches behind emblem; uncluttered lower area for live controls. |
| quick.png | Refined tactical chamber, slim vertical gold inlays at edges, dark central field, subtle low platform; prioritize legibility of option rows. |
| career.png | Grand ascending palace gallery, layered depth and distant arches, side-lit columns, quiet center for the live level list and rivals. |
| gameplay.png | Dark polished marble tournament hall; discreet warm side lighting and floor reflection; nearly uniform dark central board area and quiet upper/lower HUD zones. No grid. |
| victory.png | Triumphant ascending gold light from the distant arch, restrained fine golden rays at sides, open central space for separate victory crest and score. |
| defeat.png | Same architectural world with muted bronze light, dusk-like dark atmosphere, restrained side shadows; no broken objects or baked symbols. |
| draw.png | Balanced bilateral gold-and-silver illumination, calm symmetrical hall, low visual noise, central space for separate draw crest. |

## Import and review
`python -m pip install Pillow`
`python scripts/stage-p96-royal-pilot.py /path/to/seven/images` (dry run)
`python scripts/stage-p96-royal-pilot.py /path/to/seven/images --apply` (stages seven preview candidates; not user approval)
Run npm test, npm run build, node scripts/verify-theme-assets.mjs --dist, and the existing Core Theme Browser QA. Review the actual Home/Board preview and remaining CSS fixtures at both portrait sizes. Check visual material quality and contrast separately. No new paid image generation without explicit approval. No release gate change.

## P9.6C — Royal Gold generated artwork candidate (2026-12-02)

Seven independent Royal Gold backgrounds generated and locally optimized: Home, Quick Play, Career, Gameplay, Victory, Defeat, Draw. Source 941×1672 each, normalized to 1440×2560 WebP, 1,660,850 total bytes, seven distinct SHA-256 hashes, all below 250 KiB. Two UI concept collages excluded; not app assets or actual game screenshots. Evidence: design/P96-ROYAL-ART-EVIDENCE.json. Binary archive Royal-Gold-P9.6C-WebP.zip is prepared outside GitHub; binary transfer to candidate branch is still OPEN. Added exact-byte dry-run-first importer scripts/import-p96-royal-webp.mjs (requires Node only). No changes to active branch, Neon, economy, game logic, approval or readiness. 0/65 currently staged in repository; 7/65 generated locally. Next: extract archive, dry run, --apply on candidate branch, commit only seven WebPs and CSS/contract, run Core Theme Browser QA. Visual and Android approval remain OPEN. No Picsart credits used.

## P9.6C.1 — Royal Gold transfer checkpoint (2026-12-03)

Local archive independently re-opened and verified: 7/7 distinct WebP files decode at 1440×2560; per-file SHA-256 and bytes match P96-ROYAL-ART-EVIDENCE.json, total 1,660,850 bytes. ZIP SHA-256: 5fb7712d348e9114a2e47e2323c689cd5118811ae93508054ff03f544eacdde7. A Windows transfer helper P96C-Import-RoyalGold.ps1 is supplied alongside the archive in chat: it clones only the candidate branch into a fresh temporary checkout, validates ancestry and archive, runs existing dry-run and apply importer, targeted tests and source asset verifier, appends progress to six docs, stages only approved paths, makes a normal non-force push and verifies the remote commit. Execution, 7/65 repository staging, browser matrix and Android visual review remain OPEN until reported. No production approval, no Neon or gameplay changes. The previously supplied P9.5C logs (444/444 regression, 10 visual overflow failures in the newer of those two logs) do not confirm the later P9.5C.2 fix; await build evidence with source commit. Next: run Core Theme Browser QA on candidate only after verified transfer. Do not activate non-Neon skins.


## P9.6C.1 - Royal Gold preview assets imported (2026-12-03)

Seven exact WebP candidates imported, SHA-256 and byte budget verified; P9.6 targeted tests and source asset verifier PASS. 7/65 staged in this candidate branch, production approval remains null. No Neon, gameplay, wallet or release gate change. Browser matrix and Android visual review remain OPEN. Next: run RombMaster Core Theme Browser QA for this commit.

## P9.6D PASS / P9.6E candidate material and visibility polish (2026-12-03)

RombMaster_6_artifacts(1).zip source-commit 03984b075826a921244e395e095f524989827ec4: browser=0, regression=0; 2,373/2,373 browser checks, 446/446 regression (5981.153375 ms), 158 PNGs, zero browser errors. Prior 200 route failures resolved. Reviewed all 15 Royal captures at each of 360x780 and 412x915. Home and Gameplay artwork is recognizable, but opaque Results center panel conceals outcome scenes, inherited backdrop blur obscures Quick/Career/Settings; Home preview retains Neon logo/colored edges; settings sound art, Quick board sample and vault details retain Neon motifs; gameplay/results/menu outside real Vault previews remain CSS fixtures, not actual matches. Six secondary Royal slots still fallback. P9.6E candidate: clear background and backdrop blur on outer shells, visible menu sections and result panel for five non-Neon candidates; add explicit computed-cover assertions (6 menu scenes x 3 covers + 3 result scenes x 1 cover = 21 per skin/size = 210 new checks, total expected 2583 if control counts unchanged); Royal-only beveled brass/dark glass buttons, primary gold actions, clean titles and recolored read-only Home logo/rims. No changes to readiness, saves, economy, renderer or live Neon. New correction untested; repeat Core Theme Browser QA, review actual screenshots. Further work: actual match QA, theme-specific icon/brand assets and secondary scenes; no visual approval yet.

## P9.6E visual matrix PASS / P9.6E.1 isolation fix (2026-12-03)

Evidence: capture_chromium_screenshots_and_run_regression_checks(6).log: 2,583/2,583 browser checks PASS, 158 screenshots generated, zero browser errors; regression 445/446 PASS, one FAIL (#383 P9.5B materials isolation), duration 5693.402625 ms. All 210 added covering-surface assertions passed. The Royal read-only Home preview uses a Neon root with a mandatory Royal preview attribute; its addition to core-p95-theme-materials.css violated the existing static no-Neon-selector boundary. Move the exact unchanged preview block to src/theme-p96-royal-preview.css, import immediately after the original material stylesheet, keep test #383 unchanged and add a separate selector scope/import guard (447 expected tests). Static source checks confirm six root selectors all require the Royal read-only preview; no changes to actual visual CSS declarations, Neon source, readiness gate, economy or gameplay. Build SHA not supplied by log; context/count consistent with P9.6E. Next: same Core Theme Browser QA, 447/447 regression and 2583/2583 visual expected; retrieve screenshot ZIP for visual judgment. P9.6E.1 not yet run; no final visual approval.
