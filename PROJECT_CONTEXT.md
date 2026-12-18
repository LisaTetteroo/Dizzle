# Dizzle — Project context

Last updated: 2026-12-18

This is a living handover document. Update it at stable checkpoints so a new development session can resume without reconstructing the entire conversation. The repository and current source code take precedence over this summary.

## Goal and constraints

- Personal-use digital Dizzle scorecard, built with Angular and TypeScript.
- Target: 11-inch and 13-inch iPads in landscape. No phone or desktop layout required.
- Installable PWA, usable offline after initial online caching, including after an iPad restart. Browser cache eviction remains possible.
- No permanent score storage or synchronization between players. Each player uses their own scorecard.
- Preserve the original paper board layout and square board cells. Support additional levels and potentially other games later.

## Development environment

- Windows, VS Code, PowerShell; Angular standalone components.
- Last reported versions: Angular CLI 22.3.1, Angular 22.3.3, Node 24, Vitest 5.1.2.
- Repository: https://github.com/LisaTetteroo/Dizzle
- Deployment: https://lisatetteroo.github.io/Dizzle/
- Local project: `C:\Users\lisa_\Documenten buiten drive\Dizzle\Dizzle-scorecard`
- Use `npm.cmd` / `ng.cmd` when PowerShell script execution policy blocks the ordinary commands.

```powershell
npm.cmd start
npm.cmd test -- --watch=false
npm.cmd run build -- --configuration production --base-href /Dizzle/
```

GitHub Actions runs tests before building and deploying to GitHub Pages on pushes to main. Check the workflow result after pushing. Node 20 action deprecation warnings are deferred maintenance.

## Development workflow

- Work in English for coding sessions unless requested otherwise.
- One manageable step at a time; explain the goal and why before implementing.
- Prefer guided development: Lisa writes the code, then review and test together. Provide copy-paste code when requested or when syntax/implementation is blocking progress.
- Explain unfamiliar TypeScript, CSS, Angular and testing concepts with small concrete examples.
- Avoid unrelated refactors and prolonged styling detours. Keep code clean and easy to locate when adding levels.
- Run regression tests at stable checkpoints; commit coherent working changes.
- For short sessions, choose a bounded task and leave a clear next step.

## Current architecture

- Home/player setup: names, 1–4 players, level selection. `PlayerSetupService` stores the current player setup in memory.
- Game route: `/game/:id`. Currently still uses Level 1 configuration directly; route-based configuration selection is pending.
- `src/app/models/board.model.ts`: `BoardCell`, `CellSymbol`, `GemType`, `PuzzleColor`, `PuzzleSet`, `RowBonus`.
- `src/app/levels/level-1.config.ts`: board rows, gem types, puzzle sets, row and column bonuses.
- Game component: state, turn handling, scoring, undo and restart. `boardCells` flattens the configured rows into fresh cell objects with one-based row/column and stable `row-column` keys.
- Cell symbol component: SVG rendering for gems, puzzle pieces/sets, bombs and bonus arrows. Gem appearance is mapped by type; puzzle appearance by colour and amount.
- Configured gem types and puzzle sets determine the score breakdown order. They are intentionally explicit rather than inferred from the board.

### State and scoring

- Separate selected, crossed, scribbled and confirmed/scored sets. Only confirmed cells count towards scoring; preprinted crosses count as completed and cannot be selected.
- Finish turn confirms selected cells and enters bomb-check mode. Only eligible bombs can be marked there. Skip bomb-check when no eligible bombs remain.
- Confirming bomb-check updates scored sets and advances the player/round or finishes the game. Empty turns require confirmation. A short action lock prevents double taps.
- Undo uses a snapshot; restart resets game state and allows a different starting player.
- Rounds by player count: 1 → 10, 2 → 6, 3 → 4, 4 → 3.
- Gems: sum the configured values of confirmed gems (types 1, 2, 3).
- Puzzles: `puzzleCountByColor`, `completedPuzzleSets`, `puzzleScore`, `puzzleScoreBySet`. A set scores its configured points when its required number of pieces is confirmed.
- Bomb scribbles: −2 each. Row/column bonuses use configured completion requirements. Running total and final popup show the score breakdown.
- Level 1: gemTypes `[3]`; one blue puzzle set, amount 2, points 10. Five scoring categories. Column bonuses 3:5, 4:10, 5:5, 6:10, 7:5; row bonuses rows 2, 4, 5, 7 each 10.

## Layout decisions

- Board grid scales with available container width/height; cells stay square.
- Top panels share responsive minimum height. Round tracker and current player typography scale with viewport height.
- Running score panel fits its content; total sits directly below the breakdown. Undo and Finish turn are anchored at the bottom of the sidebar.
- `scoreItemCount` counts configured gem types, puzzle sets, bomb presence and two bonus categories. Angular binds it to `--score-item-count` on `.score-panel`.
- `--score-icon-size: clamp(30px, calc(35vh / var(--score-item-count)), 56px)` drives adaptive icon and text sizes. Puzzle and bomb icons use a 1.15 multiplier. Row padding and total typography adapt as well.
- Five to nine scoring categories are the known design range. Nine-item temporary configuration was visually tested in both iPad emulators; final adaptive total typography was accepted. Actual device and future-level verification still needed.
- Score-list scrolling is a fallback. Running panel-specific adaptive styles should not inadvertently change the final popup.
- Styling values are provisional; defer further visual polish until genuine levels exist.

### CSS ordering convention

1. Positioning (position, offsets, z-index).
2. Layout (display, flex/grid, alignment, gap).
3. Dimensions (width, height, min/max sizes, box-sizing).
4. Spacing (margin, padding).
5. Overflow.
6. Appearance (background, border, radius, shadow).
7. Typography (font, line-height, color).
8. Interaction and animation.

Place component-specific CSS custom properties at the top of the relevant rule. Keep related selectors grouped under descriptive section comments.

### TypeScript conventions

#### Formatting and naming

- Use four spaces for indentation.
- Use single quotes for strings.
- Always use semicolons.
- Use `camelCase` for variables, properties, getters and methods.
- Use `PascalCase` for classes, interfaces and types.
- Use `UPPER_SNAKE_CASE` for module-level constants representing fixed values or lookup tables.
- Use descriptive names rather than unnecessary abbreviations.
- Prefix boolean properties with `is`, `has`, `can` or `show`, where appropriate.

#### Code practices

- Use explicit return types for methods and getters.
- Prefer `const` over `let` where possible.
- Use `readonly` for properties that should not be reassigned.
- Use `protected` for members intended for internal and Angular template access.
- Use `private` for internal implementation details that are not accessed by templates.
- Prefer small, focused methods over methods with multiple responsibilities.
- Avoid hardcoded level-specific values in shared game logic.
- Use comments to explain why, rather than repeating what the code does.
- Avoid unnecessary duplication.
- Prefer readable code over unnecessarily compact solutions.

#### File structure

Order TypeScript files as follows:

1. Angular and external library imports
2. Internal project imports
3. Type and interface declarations
4. Module-level constants
5. Angular decorator, where applicable
6. Class declaration

Separate import groups with a blank line.

#### Class member ordering

Organise class members in the following order:

1. Dependency injections
2. Inputs and outputs
3. Configuration and readonly properties
4. State properties and signals
5. Constructor, if applicable
6. Angular lifecycle hooks
7. Getters and computed values
8. Event handlers
9. Supporting methods

Properties must be declared before other properties that depend on them.

Within these sections, group related members by functional
responsibility rather than strictly by access modifier.

For example, within the Game component:

- Board getters
- Player getters
- Round getters
- Scoring getters
- Board interaction methods
- Bomb check methods
- Turn and round management
- Undo and snapshot management
- Game restart methods

Use descriptive section comments to separate larger groups.

```ts
/* =========================
   Scoring getters
   ========================= */
```

Keep related methods together where this improves readability.

### HTML / Angular template conventions

#### Formatting and naming

- Use four spaces for indentation.
- Use double quotes for attribute values.
- Use `kebab-case` for CSS classes and component selectors.
- Place attributes on separate lines when an element becomes difficult to read.
- Indent nested elements and Angular control flow blocks consistently.
- Separate major template sections with blank lines.

#### Template practices

- Use Angular's modern control flow syntax: `@if`, `@for` and `@switch`.
- Use meaningful, unique tracking keys in `@for` loops.
- Keep template expressions simple.
- Move complex logic into TypeScript.
- Use semantic HTML elements where appropriate.
- Use CSS classes instead of inline styling, except for dynamic Angular style bindings.
- Group major template sections using descriptive comments.
- Avoid unnecessary wrapper elements.
- Use accessible labels where the purpose of an interactive element is not obvious.
- Prefer native interactive elements, such as buttons, over clickable divs.

#### Attribute ordering

Order HTML and Angular attributes as follows:

1. ID and static CSS classes
2. Static HTML attributes
3. Accessibility attributes
4. Angular property bindings
5. Angular class bindings
6. Angular style bindings
7. Angular event bindings

Keep related attributes together.

Example:

```html
<app-cell-symbol
    class="puzzle-set"
    type="puzzle"
    [puzzleColor]="set.color"
    [puzzleAmount]="set.amount">
</app-cell-symbol>
```

#### Section comments

Use descriptive comments to identify major template sections.

```html
<!-- =========================
     Current score
     ========================= -->
```

Avoid comments for small or self-explanatory elements.

## Latest checkpoint — December 18, 2026

- Level 1 iteration 2 and original 35-test regression suite were previously deployed successfully.
- Local refactor: extracted Level 1 config and board models; generalized row/column bonuses, gem types and puzzle sets.
- Gem refactor added four tests (three SVG variants and mixed scoring).
- Puzzle refactor added colour/amount-based scoring and connected two-/three-piece SVG icons.
- Adaptive score panel and responsive top panels implemented.
- Temporary test gem types, extra gems and puzzle sets removed; original Level 1 configuration restored.
- Obsolete puzzle pair getter, puzzle icon helper and old hardcoded puzzle score implementation removed; new score getter named `puzzleScore`.
- Existing puzzle test updated to assert `completedPuzzleSets.length` instead of the old boolean.
- **39 tests passing locally**, as reported by Lisa. Current refactor not yet confirmed committed or deployed.
- Decision: defer automated mixed-puzzle-set and three-piece-set tests until the corresponding genuine levels are implemented. Their scoring is not yet covered by automated tests.

## Next steps

1. Review `git status` and diff for leftover temporary changes or obsolete CSS/imports; ensure this document is in the repository root.
2. Run production build, commit the stable refactor and push; verify GitHub Actions and deployment.
3. Introduce a shared `LevelConfig` interface and select the configuration from the route ID. Handle unsupported IDs explicitly; update route-dependent tests.
4. Implement Level 2 using the actual score sheet and rules. Add its configuration and tests, including mixed puzzle sets and gem categories.
5. Add keys/locks and any other new mechanics only after verifying their rules. Avoid level-specific branching where configuration or shared mechanics suffice.
6. Add three-piece puzzle scoring tests when the corresponding level is built.

## Known follow-ups and risks

- `scoreItemCount` checks bomb presence, but bomb score rendering is not yet conditional. Row and column categories are assumed present. Make count and rendering agree when adding levels without those categories.
- Validate configuration consistency (gem/puzzle metadata, unique puzzle colours, required cells, configured score categories). Current optional metadata permits invalid combinations; missing gem value can silently score zero.
- Row completion uses `every()`; missing required cells or an empty match could incorrectly award a bonus. Validate or explicitly check required cells.
- Consider a discriminated union for board cells and clearer game phases later, separately from feature work.
- Level 2 notes to verify against source: two gem types, two puzzle colour pairs, two key/lock colours, four 10-point column bonuses, partial rows 1/7 worth 5 and full rows 3/5 worth 15. Levels 3/4 reportedly have three-piece blue sets. Do not treat unverified notes as final rules.
- Optional placement assistance and bomb eligibility highlighting are future features.
- Recheck offline installation and full restart on both actual iPads after deployment, especially the 11-inch. Open installed app online, allow caching, close and reopen in airplane mode, then test after full restart.

## Reference material

- Score sheets: https://a.storyblok.com/f/187813/x/704d8f1ffa/diz01_dizzle_content_scoreblocks.pdf
- English rules: https://www.schmidtspiele.de/files/Retail/72dpi_PNG/88241_Dizzle_GB.pdf

Reference links were previously supplied; availability and rule details have not been reverified for this checkpoint.
