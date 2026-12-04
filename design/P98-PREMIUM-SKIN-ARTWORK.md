# P9.8 — Premium Skin Artwork

Owner approved phase and Royal Gold outcome crests. Preserve frozen Neon and P9.7 shared geometry, no economy/gameplay/entitlement changes. Royal Gold first; Cyberpunk, Ice & Fire, Classic Wood, Minimal White after Royal acceptance.

## P9.8A — Royal Gold
Picsart Drive folder: 43baa901-9107-4a7d-a12c-25ba0e673edc (RombMaster/P9.8 Premium Skin Artwork/Royal Gold).
Source model: gpt-image-2.6-sunburst. Source PNG, alpha requested; actual alpha and content must be checked before conversion. Existing approved background art remains unchanged.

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

Validate exact icon mapping, alpha, isolation, legibility at actual UI size. If sheet fails, retain existing icon fallback and regenerate only affected icons. Crop individual transparent icons; optimize WebP. Existing SVG/accessibility labels and handlers preserved. Do not ship an unvalidated sheet or hotlink runtime art.

## Remaining
Validate alpha and safe margins, exact logo spelling, crest dimensions and silhouette; optimize and record byte sizes/hashes; integrate local assets through theme contract and scoped Royal CSS without changing geometry or Neon. Browser/regression then isolated Royal Android QA. No source integration or release approval yet. P10A tactical rival duels follows skins.


## P9.8A.4 — staging workflow
Icon sheet generation completed; PNG 2048x2048, 5,181,094 bytes, saved to Drive as royal-gold-icons-4x4.png (durable): https://gcdn.picsart.com/pipeline-output/6329463c-c70d-4b60-b269-f82233e938b5.png. All six source files are generated. Local environment could not resolve Picsart CDN; no local pixel inspection or conversion completed. Staging script 898cd6b and Codemagic workflow 5349e70 prepare candidate WebP files, alpha checks, per-cell crop, SHA256 report and review contact sheet; no runtime assets or automated push. Run RombMaster P9.8 Royal Artwork Review on feat/p96-shared-theme-foundation. Visual icon mapping, logo spelling and real UI readability remain open even if technical checks pass. Do not integrate until review.
