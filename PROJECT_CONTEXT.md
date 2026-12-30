# Dizzle — Project context

Last updated: 2026-12-25

This is a living handover document. Update it at stable checkpoints so a new development session can resume without reconstructing the entire conversation. The repository and current source code take precedence over this summary.

**Resume here:** [Latest checkpoint](#latest-checkpoint) · [Next steps](#next-steps)

## Goal and constraints

- Personal-use digital Dizzle scorecard, built with Angular and TypeScript.
- Target: 11-inch and 13-inch iPads in landscape. No phone or desktop layout required.
- Installable PWA, usable offline after initial online caching, including after an iPad restart. Browser cache eviction remains possible.
- Maintain one local recovery save. No permanent score history or synchronization between players. Each player uses their own scorecard.
- Preserve the original paper board layout and square board cells. Support additional levels and potentially other games later.

## Project access

- The project is accessible through Google Drive.
- Project folder: [Dizzle-scorecard](https://drive.google.com/drive/folders/1NLw2Zl7zumk9WA0FghplPVawXcC02PfP)
- Always consult the latest synced source files before advising on changes.
- Access is read-only by agreement. The user implements all changes.
- Do not create, edit, move or delete files without explicit permission.
- If compiler errors contradict the available source files, check whether synchronization is complete.
- GitHub may be behind the local development version.

## Development environment

- Windows, VS Code, PowerShell; Angular standalone components.
- Last reported versions: Angular CLI 22.3.1, Angular 22.3.3, Node 24, Vitest 5.1.2.
- Repository: https://github.com/LisaTetteroo/Dizzle
- Deployment: https://lisatetteroo.github.io/Dizzle/
- The local project folder is synchronized with Google Drive (.developer account).
- Open the project root containing `angular.json` in VS Code.
- Use `npm.cmd` / `ng.cmd` when PowerShell script execution policy blocks the ordinary commands.

```powershell
npm.cmd start
npm.cmd test -- --watch=false
npm.cmd run build -- --configuration production --base-href /Dizzle/
```

GitHub Actions runs tests before building and deploying to GitHub Pages on pushes to main. Check the workflow result after pushing. Node 20 action deprecation warnings are deferred maintenance.

## Working agreement – Guided development and architecture

The user enjoys the problem-solving aspect of implementing software. She understands architectural principles, but maintaining an overview of the entire architecture and its dependencies requires significant cognitive effort and executive functioning.

### Responsibilities

**Assistant**
- Maintain the architectural overview.
- Track previously agreed decisions and their implications.
- Anticipate dependencies and downstream changes.
- Ensure consistency across models, configuration, components and game logic.
- Distinguish necessary changes from optional improvements.
- Prevent unnecessary complexity and repeated refactoring.

**User**
- Participate in architectural decisions.
- Solve implementation problems with guidance.
- Write and understand the code.
- Make functional and visual design decisions.

### Development approach

- Guide implementation one step at a time.
- Provide complete solutions only when explicitly requested.
- Evaluate proposed changes against the existing architecture before suggesting them.
- Do not revisit settled architectural decisions without a concrete reason.
- Do not introduce abstractions, types, properties or methods without a clear purpose.
- Reduce cognitive load rather than transferring architectural oversight to the user.

### Architectural principles

- The model is the source of truth for valid data structures.
- Prevent invalid configurations through type definitions and configuration tests rather than redundant gameplay checks.
- Resolve defaults and enrich configuration data before gameplay consumes it.
- Preserve type information throughout the application.
- Use type inference where explicit annotations would discard more specific information.
- Prefer readable, consistent implementations over unnecessary abstraction.
- Follow the single responsibility principle without excessive fragmentation.

The purpose of guided development is to support learning and enjoyable problem-solving, not to require the user to compensate for the assistant's lack of architectural oversight.

### Working agreement additions

- Before proposing architectural changes, consider reasonable alternatives, explain their trade-offs and provide a clear recommendation.
- Maintain architectural oversight without requiring the user to repeatedly challenge inconsistent decisions.
- Explain the purpose of changes before asking the user to implement them.
- Check whether existing functionality already fulfills a responsibility before introducing another method, property or safeguard.
- Use properties and methods for their intended purpose.
- Verify the relevant source files and exact locations before suggesting changes. Never rely solely on memory when current files are accessible.

## Development workflow

- Work in English for coding sessions unless requested otherwise.
- One manageable step at a time; explain the goal and why before implementing.
- Use guided development by default. Explain the goal,
  provide hints and let Lisa implement the code herself.
  Review her implementation before moving on.
- Provide complete copy-paste implementations only
  when explicitly requested.
- Explain unfamiliar TypeScript, CSS, Angular and testing concepts with small concrete examples.
- Avoid unrelated refactors and prolonged styling detours. Keep code clean and easy to locate when adding levels.
- Run regression tests at stable checkpoints; commit coherent working changes.
- For short sessions, choose a bounded task and leave a clear next step.

## Current architecture

| Location under `src/app/` | Responsibility |
| --- | --- |
| `player-setup.ts` | `PlayerSetupService` stores player names in memory across level changes and derives `playerCount` from the length of the player names array. |
| `models/board.model.ts` | Defines valid board cell combinations, positioned cells, symbol types and colours, die values, scoring structures and the `LevelConfig` interface. |
| `levels/level-registry.ts` | `LEVEL_CONFIGS` maps string IDs to raw level configurations. `getLevelConfig()` retrieves the configuration and throws for unknown IDs. |
| `levels/level-1.config.ts` through `level-3.config.ts` | Define each level's board layout and scoring configuration for rows, columns and puzzle sets. Optionally override default gem and flag scoring. |
| `game-rules.ts` | Defines the number of rounds based on player count, default gem and flag scoring, and the bomb penalty. |
| `levels/level-config-resolver.ts` | Resolves raw level configurations by applying defaults, positioning board cells, completing scoring definitions and deriving puzzle counts and available gem and flag colours. |
| `game/game.ts` | Manages board state, user interactions, turn phases, popup handling, player rotation, scoring, Undo, Restart and game recovery through snapshots. Delegates persistence to `GameStorage`. |
| `game/game.html` | Renders the game board, sidebar, controls and popups. Reuses the `#scoreBreakdown` template through `NgTemplateOutlet` in the sidebar and game-over popup. |
| `cell-symbol/` | Renders SVG board symbols and scoring arrows. Resolves symbol colours and gem shapes using `SymbolColor`. Receives display-specific inputs such as lock state, puzzle amount, arrow direction and points. |
| `home/home.ts` and `home/home.html` | Manage player setup, dynamically render available levels from `LEVEL_CONFIGS` and offer the option to resume a previously saved game when available. |
| `models/game-state.model.ts` | Defines `GameSnapshot`, `StoredGameSnapshot`, `SavedGame` and `StoredGame`. Uses mapped and generic types to keep in-memory and stored game structures consistent. |
| `game-storage.ts` | `GameStorage` handles serialization, deserialization, validation, saving, loading and removal of a single recovery save in `localStorage`. |

### Board and level configuration

Level configuration follows this sequence:
`/game/:id` → `getGameId()` → `getLevelConfig(gameId)` → `resolveLevelConfig(config)` → Game getters and template.

- `boardRows` uses `null` for gaps.
- The resolver flattens the board into `boardCells`, excluding gaps while preserving the original grid coordinates.
- Row and column coordinates are one-based.
- Each cell receives a unique key based on its coordinates. For example, `3-2` represents row 3, column 2.


| Configuration | Level 1 | Level 2 | Level 3 |
| --- | --- | --- | --- |
| Gems | Blue (3) | Blue (3), green (2) | Purple (1), green (2), blue (3) |
| Puzzle sets | Blue pair (10) | Blue and green pairs (10 each) | Blue triple (15) |
| Bombs | 4 | 4 | 3 |
| Keys and locks | None | Blue and green | One blue key, two blue locks |
| Rockets and planets | None | None | One rocket and one planet |
| Flags | None | None | One blue flag |
| Row scoring | Rows 2, 4, 5 and 7 earn 10 each | Rows 1 and 7 earn 5 for columns 1–6. Rows 3 and 5 earn 15 each. | Row 2 earns 15. Rows 3–7 earn 5 each for columns 1–5. Row 6 independently earns another 5 for columns 7–9. |
| Column scoring | Columns 3–7 earn 5, 10, 5, 10 and 5 respectively | Columns 3–6 earn 10 each | Columns 2 and 4 earn 10 each |
| Score items | 5 | 7 | 8 |

- Gem and flag colours are derived automatically from the board in order of first appearance.
- Gem and flag scoring use defaults from `game-rules.ts`, which individual levels can override.
- Puzzle set colours and points are configured explicitly in `puzzleSetScoring`. The resolver derives the required number of pieces per colour from the board.
- `rowScoring` and `columnScoring` define independently scored groups of cells.
- Optional `columns` and `rows` properties restrict scoring to specific cells. When omitted, the resolver includes all occupied cells in the corresponding row or column.
- Multiple scoring groups can exist within the same row or column.
- Arrow positions and directions can be overridden. Row arrows default to pointing right from column 0. Column arrows default to pointing up from the row below the board.
- Configuration tests should ensure each scoring group contains at least one valid cell, because `every()` returns true for an empty array.
- When adding a new level:
  - Create a new level configuration implementing `LevelConfig`.
  - Register it in `LEVEL_CONFIGS`.
  - Level selection buttons are generated automatically.
  - Add configuration tests and tests for any new mechanics.
  - Verify board layout, cell values, symbols, scoring groups and arrow positions against the original score sheet.
  - Verify responsive layout and gameplay on iPad.

### Turn and board state

- `onBoardCellTap(cell)` validates board interactions and delegates them according to the current turn phase.
- During the main phase, `toggleCell()` handles cell selection and enforces lock restrictions.
- During the end-of-turn phase, `scribbleBomb()` handles pending bomb scribbles and `togglePlanet()` handles planet selections within the earned allowance.
- All three methods use `toggleSetEntry(set, key)`, which returns an updated copy without mutating the original set.
- Board interactions trigger an autosave through `saveCurrentGame()`.

- **Finish turn** triggers `onTurnButtonClick()`. An empty main phase requires confirmation before proceeding.
- `executeTurnAction()` saves an undo snapshot and delegates to the appropriate phase.
- `finishMainPhase()` transfers selected cells into `newlyCrossedCells`, clears `selectedCells` and activates the end-of-turn phase.
- If eligible bombs remain or rockets have been newly crossed, the game waits for end-of-turn board interactions. Otherwise, it automatically proceeds to `finishEndOfTurnPhase()`.

- `finishEndOfTurnPhase()` crosses any selected planets.
- If newly crossed flags require position assignments, the end-of-turn popup opens before the game is saved.
- Otherwise, the turn proceeds directly to `finalizeTurn()`.
- `finalizeTurn()` commits the turn score, resets the turn phase, advances the game and saves the updated state.
- `commitTurnScore()` merges temporary crossings and bomb scribbles into their scored collections and clears the temporary collections.

- **Unlocking** occurs when the matching key is committed to `scoredCrossedCells` at the end of a turn.
- One key unlocks all locks of the same colour.
- `isLockUnlocked(color)` determines both selection eligibility and visual feedback.
- Locked cells have a muted background and closed padlock. Unlocked cells restore their regular background and display an open padlock.

- `isPopupOpen` indicates whether a gameplay popup is active.
- `isTurnActionBlocked` prevents turn actions during button lockout, while required planet selections remain outstanding or while a popup is open.
- `activateButtonLockout()` temporarily blocks button interactions to prevent accidental double taps.
- Button interaction methods validate their respective conditions before executing gameplay actions.

- **Undo** restores the snapshot captured immediately before the last accepted turn action, clears the undo snapshot and saves the restored state.
- isUndoActionBlocked prevents Undo during the empty-turn and end-of-turn popups, button lockout, active selections or pending bomb scribbles, or when no undo snapshot exists. Undo remains available in the game-over popup.
- Cancelling the end-of-turn popup also restores the previous snapshot.
- **Restart** delegates to `initializeGame(startingPlayerIndex)`, which resets gameplay and undo state while retaining the configured level and player names.

- `getTotalRounds(playerCount)` in `game-rules.ts` defines 10, 6, 4 and 3 rounds for 1, 2, 3 and 4 players respectively.
- `advanceGame()` advances to the next player, starts the next round or marks the game as finished.

### Scoring

- Scoring uses confirmed sets. Preprinted crosses count towards completion and cannot be selected.
- Gem scoring uses `scoredGems` and the resolved `gemScoring` configuration. Each gem's colour determines its point value.
- `gemCountByColor()` and `gemScoreByColor()` provide the individual scoring breakdown.
- Bomb scoring multiplies `scoredScribbledBombs.size` by `BOMB_POINTS` (-2).
- `scoredPuzzleCellCountByColor()` counts completed puzzle pieces of the specified colour.
- `completedPuzzleSets` uses `isCellGroupCompleted()` to determine which configured puzzle sets are complete.
- `puzzleSetScoreByColor()` returns the configured points for a completed set or zero for an incomplete set.
- Only cells with the puzzle symbol and matching colour contribute to puzzle set completion.
- Row and column scoring use `isCellGroupCompleted()` to determine which configured scoring groups are complete.
- `formatCompletionScoreCalculation()` groups identical point values and formats the calculation for display.
- Flag scoring uses `flagPositionsByColor` and the resolved `flagScoring` configuration. `flagScoreByColor()` returns the points associated with the assigned position.
- `totalScore` combines gem, bomb, puzzle set, row, column and flag scores.
- The shared #scoreBreakdown template dynamically displays configured scoring categories, including those with zero points.
- `scoreItemCount` determines the number of scoring entries from the resolved level configuration.

### Flag assignment

- FLAG_POSITIONS is a readonly numeric tuple from which FlagPosition
  is derived.
- All four flag positions remain valid in the model and storage.
- The interface restricts available positions based on player count
  to prevent accidental selections.
- Flag positions are selected using radio buttons.
- pendingFlagPositionsByColor contains temporary selections.
- assignFlagPositions() merges pending positions into the committed
  record and clears the pending record.
- Pending positions are excluded from snapshots and cleared during
  snapshot restoration and game initialization.
- Confirmation is unavailable until all newly crossed flags have
  assigned positions.

### Calculation formatting

- Row and column calculation getters return arrays of formatted terms.
- The template renders these terms with separators.
- CSS controls wrapping and prevents individual terms from splitting.
- Empty calculations return an empty array, because the total score
  already displays zero.
- Avoid constructing data only to deconstruct it in another layer.

### Cell state helpers

- isCellCrossed() accepts a PositionedBoardCell.
- It reuses isCellCompleted() and checks newly crossed cells.
- Both scored and newly crossed cells, including preprinted crosses,
  are correctly represented in the interface.

## Snapshot contract

- `GameSnapshot` represents the gameplay state shared by Undo and game recovery.
- `StoredGameSnapshot` derives its structure from `GameSnapshot` using a mapped type that converts set property types to string arrays.
- `SavedGame<TSnapshot>` combines player setup, level ID, starting player, current gameplay state and the optional undo snapshot.
- `StoredGame` uses `StoredGameSnapshot` for both snapshots.
- `createGameSnapshot()` and `restoreGameSnapshot()` create independent copies of collections.
- Temporary button lockout, empty-turn confirmation and the restart player picker are excluded from snapshots.
- `GameStorage` is responsible for runtime conversion, validation and persistence.

## Layout decisions

### Board layout

- Grid dimensions are derived from the resolved level configuration.
- Cells remain square and maximise available container space.
- Both outer columns are reserved: full cell width when occupied by a scoring arrow, 0.2 cell width when empty.
- A bottom row is added only when column scoring arrows require it, with a height of 0.8 cell size.
- Cell sizing accounts for effective column widths, row heights, gaps and padding.
- Row and column scoring arrows support configurable positions and directions.
- Keep 6px gaps and 10px padding.

### Sidebar and scoring layout

- Top panels share responsive minimum height.
- Round tracker and current player typography scale with viewport height.
- The running score panel fits its content, with the total directly below the breakdown.
- Undo and the turn button are anchored at the bottom of the sidebar.
- `scoreItemCount` determines adaptive sizing based on configured scoring categories, including flags.
- `--score-icon-size: clamp(30px, calc(35vh / var(--score-item-count)), 56px)` controls adaptive icon and text sizes.
- Puzzle and bomb icons use a 1.15 size multiplier.
- Score-list scrolling is a fallback.
- Running score panel styles should not inadvertently affect the game-over popup.

### Visual verification

- Previous layouts were verified on 11-inch and 13-inch iPad emulators.
- Scoring panels containing up to nine entries were visually tested.
- Verify the migrated HTML layout on both iPad screen sizes.
- Defer final colour and opacity adjustments until gameplay and layout have been verified.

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
The following notes describe regression coverage before the current architecture refactoring. Existing tests must be migrated to the updated game state, method names and snapshot structure. Passing results from previous checkpoints do not establish that the current implementation works.

- `game.spec.ts` groups tests under Level 1, Level 2 and Score panel. `setupGame(levelId)` supplies an `ActivatedRoute` snapshot and creates the fixture. Call it once per test. A second outer setup can cause TestBed to be configured twice.
- Score panel tests use `it.each()` for missing rows, columns and bombs. Mock the relevant getter on `Game.prototype` **before** calling `setupGame('1')` so the first render sees the override. Restore spies with `vi.restoreAllMocks()` after each test. Scope icon queries to `.score-panel` to exclude the board.
- These tests cover visibility with mocked flags. For a real level missing a category, also verify the actual configuration, rendered item count and layout.
- For interaction tests, prefer clicks followed by `fixture.detectChanges()`. Use fake timers for the 500 ms action lock and restore real timers afterwards.
- Lock coverage includes wrong-colour and selected keys, crossing a matching key, Undo, Restart and exclusion from puzzle counts. The board test checks the CSS class before and after Finish turn. `cell-symbol.spec.ts` checks that the SVG path changes when unlocked.

## Next steps

Updated: 2026-12-29

Project restructuring has the highest priority and should be completed
before introducing additional features or games.

### 1. Project restructuring

Prepare the application to support multiple dice games and scorecards.

- [ ] Review the previously proposed folder structure.
- [ ] Separate shared functionality from Dizzle-specific functionality.
- [ ] Introduce a shared game selection screen.
- [ ] Support multiple games, each with its own levels or scorecards.
- [ ] Review routing, player setup, game initialization and persistence.
- [ ] Preserve existing Dizzle functionality during restructuring.
- [ ] Resolve affected imports and update existing tests.

Avoid introducing unnecessary abstractions. Shared functionality should
be extracted based on actual responsibilities and requirements.

### 2. Player setup and game navigation

- [ ] Allow users to enter player names without specifying turn order.
- [ ] Select the starting player when starting a game.
- [ ] Preserve player names when switching games or levels.
- [ ] Allow the same or a different starting player when restarting.
- [ ] Improve game-over navigation.
- [ ] Initialize new games with a clean game state.
- [ ] Reuse existing player setup and initialization functionality.

### 3. Turn progression and player feedback

- [ ] Always display an end-of-turn popup indicating the next player.
- [ ] Integrate player handover into the existing turn progression.
- [ ] Include previously assigned flag positions in the popup for
      reference by other players.
- [ ] Retain mandatory position selection for newly crossed flags.
- [ ] Display the current turn number within the round
      (e.g. Turn 2 / 4).
- [ ] Account for undo, resume, restart and game completion.
- [ ] Extend the automated test inventory.

### 4. Shared color palette

Centralize application and symbol colors in global CSS custom properties.

- [ ] Review the existing color inventory.
- [ ] Define a shared base palette for all six symbol colors.
- [ ] Generate reusable shades using HSL-based adjustments.
- [ ] Adjust saturation and lightness independently where appropriate.
- [ ] Preserve sufficient saturation for borders, crosses and text.
- [ ] Explore replacing pink with an orange hue.
- [ ] Ensure symbol colors remain distinguishable at reduced opacity.
- [ ] Derive turn phase palettes from the shared symbol colors:
  - Start phase: coral.
  - Main phase: blue.
  - End phase: yellow/orange.
- [ ] Introduce semantic CSS variables for interface elements and states.
- [ ] Make palette values accessible to CSS, HTML and SVG symbols.
- [ ] Replace existing hardcoded colors with shared variables.
- [ ] Preserve illustration-specific colors where appropriate.

Changing a base color should automatically update its derived shades.
Avoid maintaining separate, unrelated hex values for each UI state.

### 5. Board interaction and visual states

- [ ] Explore phase-specific board styling that matches the header
      and turn action button.
- [ ] Maintain clear visual distinctions between turn phases.
- [ ] Determine cell selectability based on the current phase
      and cell state.
- [ ] Visually distinguish selectable from non-selectable cells.
- [ ] Review the appearance of locked, crossed and disabled cells.
- [ ] Reuse existing interaction rules rather than duplicating
      conditions in the template.
- [ ] Maintain sufficient contrast between dice pips, symbols,
      crosses and cell backgrounds.

### 6. Automated testing

Use `DIZZLE_TEST_SCENARIOS.md` or
`DIZZLE_TEST_SCENARIOS_TABLE.csv` as the testing backlog.

- [ ] Rerun the existing automated test suite.
- [ ] Update tests affected by restructuring.
- [ ] Complete remaining Level 3 and Level 4 coverage.
- [ ] Verify poop and square scoring, including total score,
      score item count and square cell configuration.
- [ ] Extend coverage to Levels 5–7.
- [ ] Test all turn phases and phase transitions.
- [ ] Test flag scoring and player handover popups.
- [ ] Verify undo and persistence across all phases and popups.
- [ ] Implement tests for the level configuration resolver.
- [ ] Implement tests for game rules and the level registry.
- [ ] Update the test scenario inventory as tests are completed.

Avoid duplicating existing test scenarios. Reuse shared testing
patterns and parameterized tests where appropriate.

### 7. User testing and playtesting

Levels 5 and 6 have been playtested and the identified issues
have been addressed.

Save/resume and undo are currently working but require further
verification across different gameplay scenarios.

- [ ] Playtest Level 7, particularly lava scribbles and
      start-of-turn functionality.
- [ ] Verify save/resume during different turn phases.
- [ ] Verify save/resume while popups are open.
- [ ] Verify undo, restart and game completion.
- [ ] Test multiplayer turn order and player handover.
- [ ] Verify the interface on both target iPad screen sizes.
- [ ] Collect feedback from users and address identified issues.

### 8. Additional games and levels

Dependency: completion of project restructuring.

- [ ] Add Chili Dice as the second supported game.
- [ ] Identify game-specific models, scoring and gameplay requirements.
- [ ] Reuse shared functionality where appropriate.
- [ ] Add remaining Dizzle levels and their required mechanics.
- [ ] Extend automated tests when introducing new functionality.

### 9. Project documentation

Create proper documentation to support future development and
the implementation of additional games.

- [ ] Document project structure and architectural decisions.
- [ ] Document shared and game-specific responsibilities.
- [ ] Document how to register a new game or level.
- [ ] Document game configuration and scoring.
- [ ] Document turn progression and state management.
- [ ] Document persistence and undo functionality.
- [ ] Document the shared color palette and UI conventions.
- [ ] Document testing and deployment procedures.
- [ ] Remove or update outdated documentation.

### 10. Finalization

- [ ] Rerun the complete automated test suite.
- [ ] Build and deploy.
- [ ] Update the project context and create a new checkpoint.

## Known follow-ups and risks## Known follow-ups and risks

### Technical maintenance

- Review remaining comments, test descriptions and naming following
  the introduction of `turnPhase`.
- Update outdated references to the 500 ms action lock.
- Review injected dependencies for consistency with the readonly
  convention.
- Address GitHub Actions Node.js 20 deprecation warnings.
- Remove unused CSS classes, properties and methods.

### Architecture and restructuring

- Distinguish shared application functionality from game-specific
  functionality.
- Avoid coupling player setup, routing and persistence to Dizzle.
- Ensure game and level identifiers remain unambiguous when multiple
  games are supported.
- Avoid premature abstractions that complicate existing functionality.
- Preserve working functionality throughout restructuring.

### Validation and recovery

- Cell key validity and consistency between stored collections are
  not yet fully validated.
- Consider saved-game format versioning.
- Review saved-game compatibility when introducing multiple games.
- Browser storage can be unavailable or cleared by the operating system.
- Verify recovery when a saved game is missing, invalid or belongs
  to a different game or level.
- Verify recovery during all turn phases and gameplay popups.
- Verify that automatic turn progression saves the final resulting
  state.
- Verify that restarting and resuming preserve the correct starting
  player.
- Test undo after game completion.

Save/resume and undo are currently functioning, but successful
playtesting does not establish coverage of every possible game state.

### Turn progression

- Ensure the new player handover popup does not introduce additional
  turn advancement or scoring actions.
- Account for mandatory flag position selection before advancing.
- Ensure popup visibility, turn phase and button lockout remain
  separate responsibilities.
- Verify automatic phase skipping when no actions are required.

### Level configuration

- A nonempty row match can still omit a required column if its
  configured cell is missing.
- Validate configured coordinates, gem values, puzzle counts,
  unique puzzle colors and matching key/lock colors.
- Unknown route IDs currently throw. Consider a user-facing fallback.
- Verify Level 7 lava and start-of-turn functionality.
- Level 8 may require separate end-of-game scoring.
- Keep one total until a distinct calculation is needed.

### Shared color palette and visual consistency

- Ensure symbol colors remain distinguishable at reduced opacity.
- Preserve sufficient contrast between dice pips, symbols,
  backgrounds and overlays.
- Verify that replacing pink with orange does not make existing
  symbol colors difficult to distinguish.
- Verify that CSS color calculations render correctly on the
  target iPads.
- Keep palette definitions centralized, including SVG symbol colors.
- Avoid duplicating interaction rules solely for visual styling.

### Testing

- Existing tests may contain outdated assumptions about turn phases,
  game state and snapshot structures.
- Previous passing test results do not establish that the current
  implementation works after restructuring.
- Continue combining automated regression testing with real-world
  playtesting.

Optional future improvements include placement assistance and
stricter board-cell types.

## Reference material

- Score sheets: https://a.storyblok.com/f/187813/x/704d8f1ffa/diz01_dizzle_content_scoreblocks.pdf
- English rules: https://www.schmidtspiele.de/files/Retail/72dpi_PNG/88241_Dizzle_GB.pdf

Reference links were previously supplied; availability and rule details have not been reverified for this checkpoint.

# Checkpoints

## Checkpoint — 29 December 2026 (end of day)

### Completed

- Extended turn progression to support three phases:
  - Start phase.
  - Main phase.
  - End phase.
- Fixed turn progression by calling `startTurn()` when advancing
  to the next turn.
- Restored the empty-turn confirmation.
- Verified that undo functionality works following the turn
  progression fix.
- Restored save/resume functionality.
- Corrected two incorrect die values in Level 5.
- Improved key visibility in Level 6.
- Displayed achievable points in the score breakdown, excluding
  row and column scoring, where points are displayed on the board.

### Interface improvements

- Replaced numerical die values with SVG die pips.
- Introduced a `turn-header` containing the round tracker and
  phase-specific information.
- Moved the round tracker to the left of the header.
- Added end-of-turn counters for newly crossed bombs and rockets.
- Reused crossed-cell styling for the action counter icons.
- Highlighted newly crossed bombs on the board.
- Introduced phase-specific header and action button colors:
  - Start phase: coral.
  - Main phase: blue.
  - End phase: yellow/orange.
- Added visual highlighting for relevant start-of-turn cells.

### Playtesting and testing status

Levels 5 and 6 have been playtested. The identified functional
and visual issues have been addressed.

Save/resume and undo are currently functioning. Further testing
is required across different phases, popups and game states.

Level 7, particularly lava scribbles and start-of-turn functionality,
still requires playtesting.

No new complete automated test result has been confirmed at
this checkpoint.

### Color palette review

Reviewed all current HTML and CSS source files, including
the symbol color definitions in `cell-symbol.ts`.

The review identified 51 distinct hardcoded hexadecimal colors,
excluding dynamically calculated colors and opacity variations.

Agreed direction for future styling:

- Centralize application and symbol colors in global CSS properties.
- Define base hues, saturation and lightness values.
- Generate reusable shades using HSL-based calculations.
- Preserve saturation when generating darker shades for outlines,
  crosses and text.
- Derive turn phase palettes from the existing symbol colors.
- Introduce semantic CSS variables for interface elements and states.
- Explore replacing pink with an orange hue.
- Preserve illustration-specific colors where appropriate.
- Investigate phase-specific board styling.

The shared color system has not yet been implemented.

### Planned architecture restructuring

The application will evolve from a Dizzle-specific scorecard into
a multi-game application, provisionally named Dice Games.

The home screen should support shared player setup and selection
of a game or scorecard.

Initial supported games:

- Dizzle, with multiple levels.
- Chili Dice.

Project restructuring takes priority over introducing additional
features.

#### Proposed file structure

The following is a reconstructed architectural proposal.
Exact folder and file names should be reviewed before implementation.

```text
src/
├── app/
│   ├── app.ts
│   ├── app.html
│   ├── app.css
│   ├── app.config.ts
│   ├── app.routes.ts
│   │
│   ├── home/
│   │   ├── home.ts
│   │   ├── home.html
│   │   ├── home.css
│   │   └── home.spec.ts
│   │
│   ├── shared/
│   │   ├── components/
│   │   ├── models/
│   │   └── services/
│   │       ├── player-setup.ts
│   │       └── player-setup.spec.ts
│   │
│   └── games/
│       ├── dizzle/
│       │   ├── game/
│       │   │   ├── game.ts
│       │   │   ├── game.html
│       │   │   ├── game.css
│       │   │   └── game.spec.ts
│       │   │
│       │   ├── cell-symbol/
│       │   ├── models/
│       │   ├── levels/
│       │  

## Checkpoint — 26 December 2026 (end of day)

### Completed

- All 92 existing automated tests passed before Level 4 development.
- Level 4 configuration created and registered.
- Poop scoring implemented.
- Square scoring implemented, including score calculations and visual board outlines.
- Level configuration resolver updated:
  - Missing scoring arrays default to empty arrays.
  - Square cell keys resolve to positioned board cells.
  - Square outline dimensions and positions are derived from resolved cells.
- Board padding and square outline styling adjusted.
- Production build and deployment succeeded.

### Playtesting

Levels 3 and 4 were playtested successfully.

Gameplay worked as intended. Several interface improvements were identified.

### Interface improvements needed

- Make player transitions more noticeable, potentially using a popup
  displaying the next player.
- Visually distinguish the main phase from the end-of-turn phase.
- Visually disable cells that cannot be selected during the current phase.
- Improve the appearance of disabled and locked cells.
- Display achievable scoring points, even when not yet earned.
- Allow starting a different level from the game-over popup, preserving
  the players and allowing selection of the starting player.

### Symbol design

- Replace blue game symbols with an existing yellow from the palette,
  retaining blue for interface elements.
- Introduce a fourth symbol color for Level 5.
  A muted coral red is preferred for better visual distinction.
- Volcano SVG designed for future levels.
- Existing scribble SVG can be reused for lava, with a red color.
- Volcano and lava gameplay are not yet implemented.

### Testing status

- Last confirmed automated test result: 92/92 passed.
- The full automated suite has not been rerun since Level 4 development.
- Complete test scenario inventory created and stored separately:
  - DIZZLE_TEST_SCENARIOS.md
  - DIZZLE_TEST_SCENARIOS_TABLE.csv
- The inventory covers existing and outstanding tests, grouped by
  test file and feature.

### Outstanding work

- Verify scoring issues identified during the source review:
  - Poop scoring uses the correct point constant.
  - Total score includes poop and square scoring.
  - Score item count includes square scoring.
  - All configured square cell keys are correct.
- Write the outstanding automated tests.
- Implement playtest-driven interface improvements.
- Expand the symbol palette.
- Continue with Level 5 and subsequent levels.

## checkpoint – 26 December 2026

### Game test migration

All existing tests in `game.spec.ts` have been migrated
to the refactored architecture and passed successfully.

| Test suite | Status |
| --- | --- |
| Level 1 | 31/31 passed |
| Level 2 | 11/11 passed |
| Score panel | 3/3 passed |
| Total | 45/45 passed |

### Completed

- Migrated board interaction and turn progression tests.
- Updated scoring assertions and calculation arrays.
- Updated Undo, Restart and player rotation tests.
- Updated key and lock tests to reflect committed crossings.
- Replaced mocked score panel getters with temporary level
  configuration modifications.
- Restored original level configurations using try/finally.

### Resume here

- Run the remaining regression tests.
- Add new Level 3 tests for rockets, planets and flags
  using guided development.
- Run the full test suite and production build.

## checkpoint December 25

The Game class refactoring, storage migration and HTML
integration are complete.

### Completed

- Updated snapshot serialization, deserialization and validation.
- Updated existing storage tests and added flag-related test coverage.
- Migrated the game template to the refactored Game class.
- Updated scoring arrows, board state indicators and button handlers.
- Added support for downward-pointing column arrows.
- Integrated flag scoring and the flag assignment popup.
- Restored Undo availability in the game-over popup.
- Standardized scoring terminology in HTML and CSS.
- Simplified row and column calculation formatting by returning
  arrays of formatted terms rather than joining and splitting strings.

### Verification status

- Successful application build.
- Successful initial manual test of flag assignment and scoring.
- Full regression testing has not yet been performed.
- Extensive gameplay, recovery and iPad testing remain outstanding.

### Resume here

Start with reviewing and migrating `game.spec.ts`.
The storage tests have already been updated but have not yet been run.

No outstanding production-code migration tasks have been identified.

## Refactoring progress – 24 December 2026

### Working agreement additions

- Before proposing architectural changes, consider reasonable alternatives, their trade-offs and provide a clear recommendation.
- Maintain architectural oversight without requiring the user to repeatedly challenge inconsistent decisions.
- Explain the purpose of changes before asking the user to implement them.
- Check whether existing functionality already fulfills a responsibility before introducing another method, property or safeguard.
- Use properties and methods for their intended purpose.

### Getter refactoring

Reviewed and updated all existing getters.

- Model-derived collections use inferred return types.
- Individual scored symbols use the terminology scoredGems and scoredFlags.
- Completed scoring groups use completedRows, completedColumns and completedPuzzleSets.
- Aggregated scoring getters use totalRowScore, totalColumnScore, totalPuzzleSetScore, totalGemScore, totalFlagScore and totalBombScore.
- Removed unnecessary count getters and simple boolean getters with no meaningful additional responsibility.
- GemScoring and FlagScoring are complete records. Only level-specific overrides are partial.
- Introduced BOMB_POINTS in game-rules.ts.
- Introduced isCellNewlyCrossed() as a shared cell state helper.
- Planet selection requirements are derived from newly crossed rockets and fulfilled planet selections, independently of gameplay phase.

### Bomb state refactoring

Replace the overlapping scribbledBombs and scoredScribbledBombs collections with:

- selectedBombScribbles: pending, reversible bomb scribbles.
- scoredScribbledBombs: committed bomb scribbles.

Bomb scribbles require only two logical states, unlike dice cells which require selected, crossed and scored states.

Removed the obsolete scribbledBombs property and newlyScribbledBombs getter.

All outdated references must be reviewed individually. In particular:
- Bomb availability
- Undo availability
- Committing the turn score
- Snapshots and persistence
- Restart
- HTML rendering

When finalizing a turn, merge selected bomb scribbles into scored bomb scribbles and clear the selection.

### Board interaction methods

Refactored handleBoardTap() to onBoardCellTap().

- Accepts a PositionedBoardCell directly instead of looking it up using a key.
- Centralizes shared interaction restrictions: open popups, preprinted crosses, crossed cells and committed bomb scribbles.
- Routes bomb and planet interactions during the end-of-turn phase.
- Only routes die-bearing cells to toggleCell() during the main phase.
- Private action methods no longer repeat restrictions already enforced by the event handler.
- Lock validation relies on the mandatory color defined in the board model.
- Planet selection uses hasPendingPlanetSelections and allows deselection even when the selection allowance is fulfilled.
- toggleSetEntry() and isLockUnlocked() remain unchanged.

### Button interaction and double-click prevention

Use the on...Click or on...Tap naming convention for interface event handlers.

Introduced isPopupOpen to describe whether any game popup is visible.

Renamed the lockout signal to isButtonLockoutActive.

Double-click prevention must use one shared mechanism:

- isButtonLockoutActive stores the temporary lockout state.
- activateButtonLockout() activates it and releases it after one second.
- Button handlers check permission and activate the lockout when accepting a gameplay-changing interaction.
- Opening or cancelling a confirmation popup does not activate the lockout.
- executeTurnAction() must not contain button permission checks or lockout management.

Do not use popup visibility properties as alternative double-click prevention mechanisms.

### Current stopping point

Board interaction methods have been refactored.

Button interaction methods are partially refactored.

Resume with:
1. Correct the signal read in confirmEmptyTurn() to isButtonLockoutActive().
2. Rename confirmEmptyTurn() and cancelEmptyTurn() to onConfirmEmptyTurnClick() and onCancelEmptyTurnClick().
3. Remove the old permission check, lockout activation and timer from executeTurnAction().
4. Continue reviewing turn progression methods.
5. Complete flag confirmation and color-specific scoring methods.
6. Review undo, snapshots, persistence and restart, including the new bomb state and flag positions.
7. Update HTML and consolidate calculation-string formatting in TypeScript.
8. Finish tests and address remaining compilation errors.

The shared lockout mechanism must also be used for accepted Undo and flag confirmation interactions.

### Organization

Complete the functional refactoring before reorganizing the file.

The eventual high-level grouping should distinguish:
- Game setup and interface
- Game actions
- Scoring
- State management

Keep feature-specific scoring functionality together where practical.

The current refactoring is unfinished and has not been fully compiled or tested.

## Architecture refactoring – 23 December 2026

### Separation of responsibilities

- `board.model.ts`: defines valid cell structures, symbol types and scoring configuration.
- `game-rules.ts`: defines shared game rules and default scoring values.
- `level-registry.ts`: registers levels and retrieves their configuration.
- `level-config-resolver.ts`: resolves optional configuration, applies defaults and derives board information.
- `cell-symbol`: handles visual representation of symbols independently of game logic and scoring.
- `game.ts`: manages gameplay, runtime state, turn progression and score calculations.

### Board model

Replaced the original generic `BoardCell` interface with a union of specific cell interfaces:

- `RegularDieCell`
- `ConfigurableSymbolDieCell`
- `FixedSymbolDieCell`
- `ConfigurableSymbolCell` (reserved for future expansion)
- `FixedSymbolCell`

These types enforce which properties are required, optional or prohibited.

Additional decisions:

- Renamed `value` to `dieValue` to distinguish dice values from scoring values.
- `DieValue` is restricted to integers 1 through 6.
- Symbol-only cells no longer use a die value of 0.
- Configurable symbols require a color.
- Fixed symbols do not accept a configurable color.
- Symbol definitions are independent of their use within cells.
- `PositionedBoardCell` extends the board cell structure with row, column and key, while preserving the original cell restrictions.
- Avoid introducing additional cell types for individual symbols when type narrowing and inference can provide the necessary information.

### Scoring configuration

Renamed bonuses to scoring for consistent terminology.

Scoring categories:

- RowScoring
- ColumnScoring
- PuzzleSetScoring
- GemScoring
- FlagScoring

Row and column scoring now follow the same configuration structure.

- Individual cell positions can be specified when only part of a row or column is required.
- If omitted, all existing cells in that row or column are required.
- Arrow position and direction can be overridden.
- Default row arrows are positioned on the left, pointing right.
- Default column arrows are positioned below the board, pointing up.

Puzzle sets are identified by color. All puzzle pieces of that color are required to complete the set. The required amount can therefore be derived from the board rather than specified separately.

Gems are identified by color instead of a numerical GemType.

Default gem scoring:
- Purple: 1
- Green: 2
- Blue: 3

Default flag scoring by position:
- First: 10
- Second: 6
- Third: 3
- Fourth: 1

Individual levels can override default scoring values.

### Level configuration resolver

The resolver prepares configuration before gameplay begins.

Responsibilities:

- Generate positioned board cells from boardRows.
- Assign row, column and key to each existing cell.
- Resolve omitted row and column scoring cell collections.
- Resolve default arrow positions and directions.
- Merge default scoring with level-specific overrides.
- Derive the gem colors and flag colors present on the board.

Game consumes the resolved configuration rather than repeatedly resolving or validating it during gameplay.

### Type inference

Preserve the type information established by the model and resolver.

- Explicitly type method parameters and state properties where necessary.
- Use explicit primitive return types where they improve readability.
- Use inferred return types for model-derived objects and collections.
- Avoid broad return annotations such as BoardCell[] when they discard positioning information or required symbol properties.
- Use type narrowing when retrieving specific symbol cells.

Type inference is not weaker typing. It can preserve more information than an explicit, broader return type.

### Cell completion

Centralize individual cell completion in `isCellCompleted()`.

A cell is completed when:
- It is a preprinted cross.
- Its key is present in scoredCrossedCells.

Use `isCellGroupCompleted()` to check completion of collections of cells.

Reuse this method for:
- Row scoring
- Column scoring
- Puzzle set scoring
- Future scoring based on specific groups of cells

Invalid or empty scoring groups should be prevented through configuration tests, not repeated gameplay validation.

Completion getters should return collections of cells or scoring configurations. Determine their length only where a count is required.

### Current refactoring status

- Board model refactored.
- Level configurations updated.
- Default scoring introduced.
- Level configuration resolver introduced.
- Cell symbol component migrated from GemType to SymbolColor.
- Game properties and getters partially migrated.

Next:
1. Finish reviewing getter return types and cell type narrowing.
2. Update scoring getters and methods.
3. Review remaining gameplay methods.
4. Update HTML and scoring panel.
5. Complete flag scoring and persistence.
6. Write basic gameplay and level configuration tests.

The refactoring is still in progress and has not yet been fully compiled or tested.

## Progress update – 2026-12-22

### Completed
- Implemented rocket and planet interactions during end of turn.
- Renamed turn buttons to "Lock in dice" and "Finish turn".
- Restructured header with responsive sizing and a separate
  outlined "Back to levels" button.
- Improved adaptive board sizing and optical vertical centring.
- Visually verified Levels 1–3 on both iPad sizes.
- Created custom flag and poop SVG symbols.
- Flags reuse the existing symbol colour palette.
- Removed duplicate symbol type definitions using Exclude<>.

### Flag scoring – work in progress
- Added FlagPosition type and optional flagPoints to LevelConfig.
- Level 3 flag points: 1st = 10, 2nd = 6, 3rd = 3, 4th = 1.
- Added flagPositionsByColor to store achieved positions.
- Assumption: each flag colour occurs only once per level.
- Added newlyCrossedFlags getter and showFlagScoring property.
- Refactored confirmEndOfTurn() to open the flag popup when
  needed, otherwise call finalizeTurn().
- finalizeTurn() commits scoring state and advances the game.
- Flag scoring is not yet fully implemented or tested.

### Turn flow and method responsibilities

### Phase 1 – Regular turn (dice placement)
- Player selects and deselects board cells.
- Clicking "Lock in dice" calls handleTurnAction().
- An empty turn requires confirmation before continuing.
- executeTurnAction() saves an undo snapshot and calls finishTurn().
- finishTurn() crosses the selected cells, clears the selection
  and enters the end-of-turn phase.

### Phase 2 – End-of-turn board actions
- Player checks bombs and selects planets where applicable.
- Mandatory board actions must be completed before continuing.
- If no board-related actions are available, this phase
  is automatically skipped.
- Clicking "Finish turn" calls confirmEndOfTurn().
- Remaining selected planets are crossed.

### Phase 3 – Additional scoring
- confirmEndOfTurn() checks for newly crossed flags.
- If there are no new flags, call finalizeTurn().
- Otherwise, display the flag scoring popup.
- Player assigns a finishing position to each newly crossed flag.
- Confirming the popup validates the positions, closes the
  popup, calls finalizeTurn() and saves the game.
- This phase does not involve further board interaction.

### Phase 4 – Turn finalisation
- Commit crossed cells and scribbled bombs to the scored state.
- Reset the end-of-turn phase.
- Advance to the next player or round.
- If it was the last player's last round, finish the game.

### Important considerations
- Do not update scoredCrossedCells before flag scoring is complete.
  newlyCrossedFlags depends on the difference between crossed
  and scored cells.
- Flag points are calculated from stored finishing positions
  and the level configuration.
- Review undo and persistence across all phases.
- Keep the flow straightforward and extensible for future levels.

### Refactoring consideration
Review method names before introducing more game mechanics.
Several current names are too similar despite having
different responsibilities.

Prefer names that describe what a method actually does,
rather than variations of "finish", "confirm" and "finalize".

### Method responsibilities and refactoring

Review existing turn-related methods for the Single
Responsibility Principle.

- Each method should have one clear responsibility.
- Method names should accurately describe that responsibility.
- Separate game-state changes, validation, scoring,
  navigation between players and persistence where appropriate.
- Methods coordinating a phase should call the relevant
  smaller methods in the correct order.
- Avoid duplicated logic and unnecessary intermediate methods.
- Avoid overengineering: only extract logic when it improves
  readability, testability or maintainability.

Review the turn flow and method names before introducing
further level-specific mechanics.

### Next steps
- Implement setFlagPosition().
- Build flag scoring popup and validate position selections.
- Calculate flag scores from positions and level configuration.
- Integrate flag state into save/restore, undo and restart.
- Restore any temporary changes made to Level 3 for symbol testing.
- Add end-of-turn reminders alongside the round tracker.
- Add or update basic tests for planets, flags and turn flow.
- Implement Level 4, including poop penalties, multiple flags
  and a four-cell square bonus.

### Deferred
- Home screen redesign.
- Final opacity and visual polish.
- Levels 5–8.

## checkpoint December 21, 2026

All existing regression tests passing locally.

### Completed

- Added and registered Level 3 configuration.
- Extended the board model with rocket, planet and flag symbols.
- Implemented dynamic grid dimensions and square cell sizing.
- Implemented adaptive outer column widths.
- Made column bonus positioning dynamic.
- Added bidirectional row bonus arrows.
- Resolved overlapping row bonuses in Level 3.
- Made home level selection dynamic using LEVEL_CONFIGS.
- Visually verified Levels 1–3 and both iPad screen sizes.

### Commit

c7f8087 — Add Level 3 configuration and adaptive board layout

Deployment status: succesfull

## checkpoint December 20, 2026

**76/76 tests passing locally**, including 22 GameStorage tests.

Level 1 and Level 2 have been playtested. The previous checkpoint was successfully deployed through GitHub Actions. The latest storage and resume functionality has been tested locally, with an initial successful manual recovery test on the laptop.

### Completed

- Corrected incorrect board cell values identified during playtesting.
- Increased the turn action lockout from 500 ms to 1000 ms.
- Renamed `isBombCheckMode` to `isEndOfTurn` in preparation for additional end-of-turn mechanics.
- Extracted `getTotalRounds()` into `game-rules.ts` for reuse across gameplay and validation.
- Extracted `createGameSnapshot()` and `restoreGameSnapshot()` for reuse across Undo and game recovery.
- Implemented local game storage, validation and error handling.
- Implemented automatic saving and the Resume previous game button.
- Maintained compatibility with existing scoring, Undo and Restart functionality.

### Game storage and recovery

Relevant files under `src/app/`:

| File | Responsibility |
| --- | --- |
| `models/game-state.model.ts` | Game state and storage interfaces |
| `game-storage.ts` | Saving, loading, clearing, serialization and validation |
| `game-storage.spec.ts` | Storage and validation tests |
| `game-rules.ts` | Shared game rules |
| `home/home.ts` | Detecting saved games and initiating recovery |
| `game/game.ts` | Capturing, saving and restoring game state |

The application stores one saved game locally using `localStorage`.
No permanent game history, backend or synchronization between devices is required.

A saved game contains:

- Level ID
- Player names
- Starting player index
- Current game snapshot
- Previous undo snapshot, if available

A game snapshot contains:

- Selected cells
- Crossed cells
- Scribbled bombs
- Scored crossed cells
- Scored scribbled bombs
- End-of-turn state
- Game completion state
- Current player index
- Current round

Scores and unlocked locks are derived from the restored board state.

Sets are converted to arrays before serialization and reconstructed when loading.

### Automatic saving

Save the game after successful state changes:

- Selecting or deselecting a cell
- Scribbling or unscribbling a bomb
- Finishing a turn
- Confirming the end of a turn
- Undoing an action
- Restarting a level

Rejected actions and opening or closing temporary popups do not require saving.

### Resuming a game

- Home checks for a valid saved game on initialization.
- The Resume previous game button is only displayed when a valid save exists.
- Resuming restores the player setup before navigation.
- Navigation uses router state `{ resume: true }`.
- Game checks whether recovery was requested and verifies the level ID.
- The current snapshot, undo snapshot and starting player index are restored.
- Regular level selection starts a fresh game.
- A finished game should remain recoverable until replaced by a new save.

### Storage validation

- Treat parsed JSON as `unknown` until validated.
- Validate the level ID against `LEVEL_CONFIGS`.
- Validate player names and player count (1–4).
- Validate both the current and undo snapshots.
- Player indexes range from 0 through `playerCount - 1`.
- Rounds range from 1 through `getTotalRounds(playerCount)`.
- Validate integer values, booleans and arrays of strings.
- Missing, corrupted or invalid saved games return `null`.
- Saving and clearing return a boolean indicating success.
- Storage errors are caught and logged.
- Storage failures must not prevent normal gameplay.

### Important architectural decisions

- `currentPlayerIndex` represents the position in the turn order relative to `startingPlayerIndex`.
- The first turn always starts at `currentPlayerIndex = 0`.
- Store cell keys rather than complete board cell objects.
- Keep level configuration separate from mutable game state.
- Keep snapshot creation and restoration independent of their purpose.
- Use `private readonly` for injected dependencies, unless template access requires `protected readonly`.
- Prefer shared pure functions for rules required by multiple classes.
- Continue applying DRY, KISS, YAGNI and Separation of Concerns.
