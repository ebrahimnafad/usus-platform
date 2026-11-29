# English Level Hub and Acquisition Level route restructuring

ADR-0009 established a clean hub-to-workspace split for Math (`/math` Grade Hub → `/math/[gradeId]`), matching Reading (`/reading` → `/reading/level/[levelId]`). Previously, `/english` rendered both the three `Acquisition Level` cards and all 12 unit cards inline on a single scrolling page (`#level-L1-units`, etc.), which created a contradiction on `L2`/`L3` level cards ("coming soon" with no link while planned units appeared below) and would not scale once Foundation (`L1`) expands from 4 to 8 units.

We now make `/english` a pure 3-card **Level Hub** (`L1`, `L2`, `L3`, each showing authored vs. planned unit counts) and move each level's unit grid one route level deeper into `/english/level/[levelId]` (accessible for all three levels so `L2`/`L3` planned roadmaps remain browsable). At the same time, `/english/unit/[unitId]` and `/english/unit/[unitId]/teacher-sheet` remain the canonical flat URLs for units, with breadcrumbs and back-navigation updated to pass through `/english/level/[levelId]`.

## Considered Options

- **Nest units under `/english/level/[levelId]/unit/[unitId]`** (matching Reading's `/reading/level/[levelId]/story/[storyId]`): produces a strictly nested URL tree, but breaks or forces permanent redirects for `/english/unit/<unitId>/teacher-sheet?play=<card_id>` QR codes printed on A6 `Teaching Card`s and A4 `Teacher Sheet`s (`src/lib/qr.ts`, ADR-0022).
- **Keep all units on `/english` with client-side tabs or accordions**: avoids a new route, but loses shareable level-level URLs and diverges from `/math` and `/reading`.
