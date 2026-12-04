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
