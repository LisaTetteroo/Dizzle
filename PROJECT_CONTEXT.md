# Dizzle — Project context

Last updated: 2026-12-19

This is a living handover document. Update it at stable checkpoints so a new development session can resume without reconstructing the entire conversation. The repository and current source code take precedence over this summary.

**Resume here:** [Latest checkpoint](#latest-checkpoint) · [Next steps](#next-steps)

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

| Location under `src/app/` | Responsibility |
| --- | --- |
| `player-setup.ts` | `PlayerSetupService` keeps names and setup for 1–4 players in memory across level changes. |
| `models/board.model.ts` | Shared types include `LevelConfig`, `BoardCell`, `CellSymbol`, `GemType`, `SymbolColor`, `PuzzleSet` and `RowBonus`. |
| `levels/level-registry.ts` | `LEVEL_CONFIGS` maps route IDs to configurations. `Game.getLevelConfig()` checks the ID from `/game/:id` and throws for missing or unknown IDs. |
| `levels/level-1.config.ts` and `levels/level-2.config.ts` | Each supplies `boardRows`, `rowBonuses`, `columnBonuses`, `gemTypes` and `puzzleSets`. |
| `game/game.ts` | Board state, user actions, turns, scoring, Undo and Restart. |
| `game/game.html` | The sidebar and game-over popup render the same `#scoreBreakdown` through `NgTemplateOutlet`. Each keeps its own wrapper, heading, separator and total. |
| `cell-symbol/` | Draws the SVGs. Gem type determines shape and colour. Puzzles, keys and locks share `SymbolColor`. The lock receives `isUnlocked` from Game. |

### Board and level configuration

`boardRows` uses `null` for gaps. `boardCells` retains the original grid coordinates when flattening the rows. Both coordinates start at 1. A cell key such as `'3-2'` means row 3, column 2. A key symbol is a separate concept.

| Configuration | Level 1 | Level 2 |
| --- | --- | --- |
| Gem types | `[3]` | `[2, 3]` |
| Puzzles | Blue pair, 10 points | Blue and green pairs, 10 points each |
| Row bonuses | Rows 2, 4, 5 and 7 earn 10 each | Rows 1 and 7 earn 5 for columns 1–6 only. Rows 3 and 5 earn 15 each. |
| Column bonuses | Columns 3–7 earn 5, 10, 5, 10 and 5 | Columns 3–6 earn 10 each |
| Score items | 5 | 7 |

- Keep gem types and puzzle sets explicit. Their configured order determines display order within each group.
- `RowBonus.columns` identifies the scoring part of a row. `bonusColumns` contains the numeric keys of `columnBonuses`. Both completion checks require at least one matching cell.
- For a new level, register the configuration, check the selection link and add tests for its distinct rules. Verify the layout and values against the supplied sheet before treating them as final.

### Turn and board state

- `toggleCell()` and `scribbleBomb()` enforce different eligibility rules. Both call `toggleSetEntry(set, key)`, which returns an updated copy.
- **Finish turn** moves selections to `crossedCells` and clears `selectedCells`. An empty turn requires confirmation. Bomb checking starts unless no eligible bombs remain, in which case confirmation runs automatically.
- **Bombs checked** copies crossed cells and scribbles into `scoredCrossedCells` and `scoredScribbledBombs`, then advances the player or round, or finishes the game. Pending scribbles can be toggled. Confirmed ones cannot.
- **Unlocking** happens when the matching key enters `crossedCells`. Selection alone has no effect. One key can unlock multiple locks of its colour. `isLockUnlocked(color)` drives eligibility and visual feedback. A locked cell has a muted background and closed padlock. Unlocking restores the regular background and opens the padlock.
- `isTurnActionBlocked` combines the 500 ms action lock and `gameFinished`. The turn button and both turn guards use it. `handleTurnAction()` also checks for an open empty-turn popup.
- **Undo** restores one snapshot from immediately before the last turn action. Selections, pending bomb scribbles or the action lock can prevent Undo. **Restart** clears board and undo state, preserves player setup and allows a different starting player.
- For 1, 2, 3 and 4 players, the game lasts 10, 6, 4 and 3 rounds respectively.

### Scoring

- Scoring uses confirmed sets. Preprinted crosses count towards completion and cannot be selected.
- Sum the values of confirmed gems. Each confirmed bomb scribble scores −2.
- `puzzleCountByColor()` checks both the puzzle symbol and colour, so matching keys and locks never count. Each completed set awards its configured points once.
- `completionBonusCalculation()` groups equal bonus values for display. `totalScore` combines gems, scribbles, puzzles, rows and columns for both views.
- In `#scoreBreakdown`, use `@for` for gems and puzzle sets. Use `@if` with `hasBombs`, `hasRowBonuses` and `hasColumnBonuses` for optional entries. Show configured categories even at zero points. Keep `scoreItemCount` in sync when adding a category.

## Layout decisions

- Board grid scales with available container width/height; cells stay square.
- Top panels share responsive minimum height. Round tracker and current player typography scale with viewport height.
- Running score panel fits its content; total sits directly below the breakdown. Undo and Finish turn are anchored at the bottom of the sidebar.
- `scoreItemCount` counts configured gem types, puzzle sets, one entry for bombs if present and one for each configured bonus category. Angular binds it to `--score-item-count` on `.score-panel`.
- `--score-icon-size: clamp(30px, calc(35vh / var(--score-item-count)), 56px)` drives adaptive icon and text sizes. Puzzle and bomb icons use a 1.15 multiplier. Row padding and total typography adapt as well.
- Five to nine scoring categories are the known design range. Nine-item temporary configuration was visually tested in both iPad emulators; final adaptive total typography was accepted. Actual device and future-level verification still needed.
- Score-list scrolling is a fallback. Running panel-specific adaptive styles should not inadvertently change the final popup.
- Defer final colour and opacity adjustments until Level 2 has been playtested.

## Development principles

The following principles guide architectural decisions and code reviews.
They are guidelines rather than strict rules.

### DRY — Don't Repeat Yourself
- Avoid duplicating knowledge and logic.
- Extract shared functionality into reusable methods when appropriate.
- Example: shared toggle logic for selected cells and scribbled bombs.

### KISS — Keep It Simple, Stupid
- Prefer the simplest solution that meets the current requirements.
- Prioritise readability and maintainability.
- Avoid unnecessary architectural complexity.

### YAGNI — You Aren't Gonna Need It
- Implement functionality when it is actually needed.
- Avoid speculative features and abstractions.
- Example: use a single totalScore getter until a level requires
  separate end-of-game calculations.

### AHA — Avoid Hasty Abstractions
- Allow some duplication until a shared pattern becomes clear.
- Only introduce abstractions that improve maintainability.
- Consider whether similar code represents the same responsibility.

### SoC — Separation of Concerns
- Keep responsibilities clearly separated.
- Level configurations define level-specific data.
- Models define shared data structures.
- Game handles game state, interaction and scoring.
- CellSymbol handles visual symbol rendering.
- CSS handles presentation and layout.

### SSOT — Single Source of Truth
- Maintain one authoritative source for each piece of information.
- Derive values from existing state whenever practical.
- Example: derive unlocked locks from crossed keys instead of
  maintaining a separate collection of unlocked locks.

### SOLID
Apply these principles where appropriate:

- S — Single Responsibility Principle
  Each class should have one reason to change.
- O — Open/Closed Principle
  Design for extension without unnecessary changes to existing code.
- L — Liskov Substitution Principle
  Subtypes should respect the behaviour expected of their base types.
- I — Interface Segregation Principle
  Prefer small, focused interfaces.
- D — Dependency Inversion Principle
  Depend on abstractions where this improves flexibility and testing.

### POLA — Principle of Least Astonishment
- Use descriptive and predictable names.
- Avoid unexpected side effects.
- Keep similar methods consistent in structure and behaviour.

### AAA — Arrange, Act, Assert
Structure automated tests into three recognisable phases:

- Arrange: prepare the required state and dependencies.
- Act: perform the action being tested.
- Assert: verify the expected outcome.

### CI/CD — Continuous Integration and Continuous Deployment
- Run regression tests before committing significant changes.
- GitHub Actions automatically runs tests on pushes to main.
- Only build and deploy when all required tests pass.
- Verify the deployment status after pushing.

### Pragmatism
When principles conflict, prioritise correctness, readability,
maintainability and simplicity. Avoid introducing complexity solely
to comply with a design principle.

## Coding conventions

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
    [symbolColor]="set.color"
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

## Regression tests

- `game.spec.ts` groups tests under Level 1, Level 2 and Score panel. `setupGame(levelId)` supplies an `ActivatedRoute` snapshot and creates the fixture. Call it once per test. A second outer setup can cause TestBed to be configured twice.
- Score panel tests use `it.each()` for missing rows, columns and bombs. Mock the relevant getter on `Game.prototype` **before** calling `setupGame('1')` so the first render sees the override. Restore spies with `vi.restoreAllMocks()` after each test. Scope icon queries to `.score-panel` to exclude the board.
- These tests cover visibility with mocked flags. For a real level missing a category, also verify the actual configuration, rendered item count and layout.
- For interaction tests, prefer clicks followed by `fixture.detectChanges()`. Use fake timers for the 500 ms action lock and restore real timers afterwards.
- Lock coverage includes wrong-colour and selected keys, crossing a matching key, Undo, Restart and exclusion from puzzle counts. The board test checks the CSS class before and after Finish turn. `cell-symbol.spec.ts` checks that the SVG path changes when unlocked.

## Latest checkpoint

December 19, 2026

**54/54 tests passed locally**, reported by Lisa. Level 2 was deployed before the latest cleanup. The newest refactor and three score-panel cases have passed locally. A production build, push and deployment of this checkpoint have not been confirmed.

- Level 1 has been playtested. Level 2 has been checked visually, including the game-over popup. A full Level 2 playtest is still pending.
- The latest cleanup removed the direct Level 1 import, corrected `bonusColumns`, guarded against empty row matches and consolidated both totals into `totalScore`.
- Shared Set toggling, turn safeguards and conditional score rendering are in place. Edit scoring markup once in `#scoreBreakdown`.

## Next steps

1. Put this file in the repository root. Review `git status` and `git diff`, then run the production build above. Commit the intended changes, push and check GitHub Actions.
2. Play Level 2 on an iPad. Check that selecting a key leaves locks closed, crossing it opens only matching locks, and Undo and Restart restore the expected state. Verify partial rows, independent puzzle scores and both totals against a manual tally.
3. Check readability, scrolling and lock visibility on both iPad sizes. Open the installed app online to refresh its cache, then test reopening in airplane mode and after an iPad restart.
4. Before adding another level, review any new rules. Add three-piece puzzle scoring tests when the first such level is implemented.

## Known follow-ups and risks

- A nonempty row match can still omit a required column if its configured cell is missing. Validate configured coordinates, gem values, puzzle counts, unique puzzle colours and matching key/lock colours.
- Unknown route IDs currently throw. Consider a user-facing fallback if invalid routes become a problem.
- Tentative future rules to verify: Levels 3 and 4 may use three-piece blue sets, Level 6 may have only row bonuses, and Level 8 may require end-of-game scoring. Keep one total until a distinct calculation is needed.
- Optional future work includes placement assistance, bomb eligibility highlighting and stricter board-cell types.

## Reference material

- Score sheets: https://a.storyblok.com/f/187813/x/704d8f1ffa/diz01_dizzle_content_scoreblocks.pdf
- English rules: https://www.schmidtspiele.de/files/Retail/72dpi_PNG/88241_Dizzle_GB.pdf

Reference links were previously supplied; availability and rule details have not been reverified for this checkpoint.
