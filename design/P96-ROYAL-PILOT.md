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
