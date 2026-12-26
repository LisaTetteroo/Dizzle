## Test scenario inventory — 26 December 2026

Last confirmed automated test run before Level 4 additions: **92 passed (6 test files)**. Levels 3 and 4 were subsequently playtested successfully for gameplay. Current changes have not been retested.

| Test file | Existing automated tests |
|---|---:|
| game.spec.ts — Level 1 | 31 |
| game.spec.ts — Level 2 | 11 |
| game.spec.ts — Score panel | 3 |
| game-storage.spec.ts | 38 |
| cell-symbol.spec.ts | 5 |
| app.spec.ts | 2 |
| home.spec.ts | 1 |
| player-setup.spec.ts | 1 |
| **Total** | **92** |

Checked boxes indicate written automated coverage or completed manual playtests, not an individual test count. A single test may address multiple scenarios; outstanding related scenarios can be combined or parameterized.

### game.spec.ts

#### Board interaction

- [x] Select a cell when clicked.
- [x] Deselect a cell when clicked again.
- [x] Prevent selection of a committed crossed cell.
- [x] Prevent selection of a committed scribbled cell.
- [ ] Select multiple cells independently.
- [ ] Prevent selection of a preprinted crossed cell.
- [ ] Prevent selection of a newly crossed cell.
- [ ] Prevent board interaction while a popup is open.
- [ ] Prevent board interaction after game completion.

#### Turn management — main phase

- [x] Cross selected cells when finishing the main phase.
- [x] Enter the end-of-turn phase when board actions are required.
- [x] Show confirmation when finishing an empty turn.
- [x] Cancel the empty-turn confirmation.
- [x] Confirm the empty turn and continue.
- [ ] Automatically finalize a turn when neither board nor non-board end-of-turn actions are required.
- [ ] Skip directly to the flag popup when no end-of-turn board actions are required.
- [ ] Preserve the current player until all required end-of-turn actions are completed.

#### Turn management — end-of-turn phase

- [x] Commit crossed cells and scribbled bombs.
- [x] Advance to the next player.
- [x] Advance to the next round after the last player.
- [x] Skip bomb checking when no bombs are available.
- [ ] Continue to the flag popup when flag positions require assignment.
- [ ] Combine multiple end-of-turn mechanisms within one turn.
- [ ] Clear pending state after finalizing the turn.
- [ ] Preserve previously committed state when committing additional cells.

#### Action lockout

- [x] Prevent a second turn action during lockout.
- [x] Release the lockout after 1000 ms.
- [ ] Prevent undo during lockout.
- [ ] Prevent repeated flag confirmation during lockout.
- [ ] Block turn completion while mandatory planet selections are outstanding.

#### Player and round management

- [x] Advance between players.
- [x] Advance between rounds.
- [x] Finish the game after the last player completes the final round.
- [ ] Correct turn order with one player.
- [ ] Correct turn order with three players.
- [ ] Correct turn order with four players.
- [ ] Correct turn order when the starting player is not the first player.
- [ ] Display the correct current player name.
- [ ] Display the correct number of round markers.
- [ ] Update active and completed round markers.
- [ ] Do not finish the game before the actual final turn.

#### Gems

- [x] Score only committed crossed gems.
- [x] Calculate the score of mixed gem colors.
- [ ] Exclude newly crossed, uncommitted gems from scoring.
- [ ] Count scored gems independently by color.
- [ ] Calculate the score independently by color.
- [ ] Respect level-specific gem scoring overrides.

#### Bombs

- [x] Scribble a bomb during the end-of-turn phase.
- [x] Remove a pending scribble.
- [x] Prevent removal of a committed scribble.
- [x] Prevent scribbling a non-bomb cell.
- [x] Score only committed scribbled bombs.
- [x] Calculate negative bomb points.
- [x] Skip bomb checking when all bombs have been crossed.
- [ ] Select a bomb normally during the main phase.
- [ ] Prevent scribbling a newly crossed bomb.
- [ ] Prevent scribbling a previously crossed bomb.
- [ ] Skip bomb checking when all bombs have been crossed or scribbled.
- [ ] Do not penalize bombs crossed by the player.

#### Puzzle sets

- [x] Award points only for a completed puzzle set.
- [x] Score differently colored puzzle sets independently.
- [x] Exclude keys and locks from puzzle-piece counts.
- [ ] Complete and score a three-piece puzzle set.
- [ ] Respect the configured points for a puzzle set.
- [ ] Exclude newly crossed, uncommitted puzzle pieces from scoring.

#### Keys and locks

- [x] Prevent selection of a locked cell.
- [x] Visually unlock a lock after committing its matching key.
- [x] Allow selection after committing its matching key.
- [x] Keep a lock locked when its key is only selected.
- [x] Keep a lock locked when its key is newly crossed but not committed.
- [x] Keep a lock locked when a differently colored key is committed.
- [x] Lock the cell again after undoing the key commitment.
- [x] Lock cells again when restarting the game.

#### Row scoring

- [x] Award points only when the required row cells are completed.
- [x] Count preprinted crosses toward completion.
- [x] Award points for partial rows when all required cells are completed.
- [x] Combine completed rows with the same point value.
- [ ] Score multiple independent scoring groups in the same row.
- [ ] Score left-side and right-side partial rows independently.
- [ ] Exclude newly crossed, uncommitted cells from completion.
- [ ] Update the row arrow's appearance when its group is completed.

#### Column scoring

- [x] Award points only for completed columns.
- [x] Count preprinted crosses toward completion.
- [x] Combine columns with equal and different point values.
- [x] Sort calculation terms by descending point value.
- [ ] Award points for partial columns containing only the required cells.
- [ ] Support columns whose arrows are positioned above or within the board.
- [ ] Exclude newly crossed, uncommitted cells from completion.
- [ ] Update the column arrow's appearance when its group is completed.

#### Square scoring — Level 4

- [ ] Return no completed squares when no square cells are completed.
- [ ] Award no points for an incomplete square.
- [ ] Award no points when the final required cell is only selected.
- [ ] Award no points when the final required cell is newly crossed but not committed.
- [ ] Award the configured points when all square cells are committed.
- [ ] Count preprinted crosses toward square completion.
- [ ] Count planets toward square completion after committing them.
- [ ] Produce the correct square score calculation.
- [ ] Score multiple configured squares independently.
- [ ] Combine the points of completed squares.
- [ ] Return zero square points on levels without squares.
- [ ] Remove square points when undoing its completion.
- [ ] Reset square completion when restarting.
- [ ] Render the square outline over the correct grid area.
- [ ] Keep cells inside the square selectable.

#### Rockets and planets — Levels 3 and 4

- [ ] Allow rocket selection during the main phase.
- [ ] Prevent planet selection during the main phase.
- [ ] Identify newly crossed rockets.
- [ ] Exclude previously committed rockets from the current planet requirement.
- [ ] Enter the end-of-turn phase when a rocket is newly crossed.
- [ ] Allow planet selection during the end-of-turn phase.
- [ ] Require one planet per newly crossed rocket.
- [ ] Require multiple planets when multiple rockets are crossed.
- [ ] Prevent selection of more planets than required.
- [ ] Allow deselection of a pending planet.
- [ ] Prevent selection of previously crossed planets.
- [ ] Prevent finishing the turn when insufficient planets are selected.
- [ ] Allow finishing the turn when all required planets are selected.
- [ ] Prevent planet selection when no rocket was crossed.
- [ ] Commit selected planets when finalizing the turn.
- [ ] Restore rocket and planet state when undoing.
- [ ] Reset rocket and planet state when restarting.

#### Flags — popup

- [ ] Open the popup when a newly crossed flag requires a position.
- [ ] Do not reopen the popup for previously scored flags.
- [ ] Display all newly crossed flags.
- [ ] Display the correct flag colors.
- [ ] Display only the positions applicable to the player count.
- [ ] Display the correct ordinal labels: 1st, 2nd, 3rd and 4th.
- [ ] Allow different flags to receive independent positions.
- [ ] Prevent confirmation while any flag has no assigned position.
- [ ] Confirm when all required positions have been assigned.
- [ ] Cancel the popup and restore the previous state.

#### Flags — scoring

- [ ] Correctly score first position.
- [ ] Correctly score second position.
- [ ] Correctly score third position.
- [ ] Correctly score fourth position.
- [ ] Respect level-specific flag scoring overrides.
- [ ] Award no points for flags with unassigned positions.
- [ ] Award no points for pending flag assignments.
- [ ] Award points after confirming assignments.
- [ ] Combine differently colored flag scores.
- [ ] Preserve previously assigned flag positions.
- [ ] Clear pending positions after committing.
- [ ] Restore flag positions when undoing.
- [ ] Clear flag positions when restarting.

#### Poop — Level 4

- [ ] Allow poop cells to be selected during the main phase.
- [ ] Do not allow poop cells to be scribbled during the end-of-turn phase.
- [ ] Award no penalty for selected poop cells.
- [ ] Award no penalty for newly crossed, uncommitted poop cells.
- [ ] Deduct 3 points per committed poop cell.
- [ ] Combine penalties from multiple poop cells.
- [ ] Remove the penalty when undoing.
- [ ] Reset the penalty when restarting.

#### Combined scoring

- [x] Correctly combine all Level 1 scoring mechanisms.
- [ ] Correctly combine Level 2 scoring mechanisms.
- [ ] Correctly combine Level 3 scoring mechanisms, including flags and planet contributions to group completion.
- [ ] Correctly combine Level 4 scoring mechanisms, including squares and poop.
- [ ] Allow a negative total score.
- [ ] Calculate the same total in the current score panel and final score popup.

#### Score panel

- [x] Hide row scoring when unavailable.
- [x] Hide column scoring when unavailable.
- [x] Hide bomb scoring when no bombs are present.
- [ ] Hide square scoring when unavailable.
- [ ] Hide poop scoring when unavailable.
- [ ] Display only gem colors present on the board.
- [ ] Display only flag colors present on the board.
- [ ] Display configured puzzle sets and their required quantities.
- [ ] Display the correct number of score items.
- [ ] Display the correct values for each scoring mechanism after commitment.
- [ ] Display multiple calculation terms with a plus sign between them.

#### Board layout and rendering

- [ ] Calculate the correct grid dimensions.
- [ ] Adjust the left column width when left-side arrows are present.
- [ ] Adjust the right column width when right-side arrows are present.
- [ ] Adjust the bottom row when bottom arrows are present.
- [ ] Render board cells in their configured positions.
- [ ] Render the correct number of dice pips for values 1–6.
- [ ] Render symbol-only cells without dice pips.
- [ ] Render preprinted crosses.
- [ ] Render selected, crossed, scribbled and locked states.
- [ ] Render the pending scribble state separately from committed scribbles.

#### Undo

- [x] Restore the previous board state after the main phase.
- [x] Restore the previous state after the end-of-turn phase.
- [x] Undo the final action after completing the game.
- [x] Restore locked cells after undoing a committed key.
- [ ] Prevent undo when no snapshot exists.
- [ ] Prevent undo while cells are selected.
- [ ] Prevent undo while pending bomb scribbles exist.
- [ ] Prevent undo while an unresolved popup is open.
- [ ] Restore the previous player when undoing a turn.
- [ ] Restore the previous round when undoing a round transition.
- [ ] Restore committed flag positions and clear pending positions.
- [ ] Keep the stored snapshot independent of subsequent state changes.
- [ ] Save the restored state after undoing.

#### Game completion and restart

- [x] Display the game-over popup after the final turn.
- [x] Close the popup when undoing the final action.
- [x] Restart with the same starting player.
- [x] Restart with a different starting player.
- [x] Reset the board, score, round and undo state.
- [x] Reset locks when restarting.
- [ ] Reset all additional Level 3 and 4 state.
- [ ] Save the freshly restarted game.

#### Game persistence integration

- [ ] Save a newly initialized game.
- [ ] Save cell selections and deselections.
- [ ] Save the transition into the end-of-turn phase.
- [ ] Save pending bomb scribbles and planet selections.
- [ ] Save an open flag popup.
- [ ] Save committed scores and player progression.
- [ ] Save a completed game.
- [ ] Resume the correct level and player names.
- [ ] Restore the starting player.
- [ ] Restore the board and scoring state.
- [ ] Restore the undo snapshot.
- [ ] Resume an unfinished end-of-turn phase.
- [ ] Resume an open flag popup.
- [ ] Resume a completed game.
- [ ] Do not restore a saved game belonging to another level.
- [ ] Handle a missing or invalid saved game when resuming.

### game-storage.spec.ts

#### Save, load and clear

- [x] Create the storage service.
- [x] Return null when no saved game exists.
- [x] Restore a first-turn game without an undo snapshot.
- [x] Restore a mid-game save with an undo snapshot.
- [x] Restore assigned flag positions.
- [x] Restore an open flag popup.
- [x] Clear a previously saved game.
- [ ] Replace an existing saved game with a newer version.
- [ ] Restore a completed game.
- [ ] Restore valid saves for every registered level.

#### Saved game validation

- [x] Reject an unknown level ID.
- [x] Reject zero players.
- [x] Reject more than four players.
- [x] Reject starting player indices below, above or between valid integer values.
- [x] Reject current player indices below, above or between valid integer values.
- [x] Reject round numbers below, above or between valid integer values.
- [x] Reject an invalid undo snapshot.
- [ ] Reject a non-object saved game.
- [ ] Reject missing or non-string level IDs.
- [ ] Reject invalid player-name arrays.
- [ ] Reject missing or malformed game snapshots.
- [ ] Reject missing, malformed or non-string cell-state arrays.
- [ ] Reject missing or non-boolean turn and game-completion properties.
- [ ] Reject missing or incorrectly typed player indices and round numbers.
- [ ] Verify valid round boundaries for every supported player count.

#### Flag position validation

- [x] Reject unknown flag colors.
- [x] Reject positions below 1 or above 4.
- [x] Reject fractional positions.
- [x] Reject string positions.
- [x] Reject null positions.
- [x] Reject null, missing, array or string flag-position records.
- [ ] Accept all valid colors and integer positions from 1–4.
- [ ] Preserve valid positions regardless of player count, as intended by the storage model.

#### Popup validation

- [x] Reject string popup state.
- [x] Reject numeric popup state.
- [x] Reject null popup state.
- [x] Reject missing popup state.

#### Error handling

- [x] Handle corrupted JSON.
- [x] Handle local storage write failures.
- [x] Handle local storage read failures.
- [x] Handle local storage removal failures.

### cell-symbol.spec.ts

#### Component

- [x] Create the component.

#### Gems

- [x] Render the purple gem with the correct shape and color.
- [x] Render the green gem with the correct shape and color.
- [x] Render the blue gem with the correct shape and color.
- [ ] Use the explicit shape and color when no symbol color is supplied.

#### Arrows

- [ ] Render a right-facing row arrow.
- [ ] Render a left-facing row arrow.
- [ ] Render an upward column arrow.
- [ ] Render a downward column arrow.
- [ ] Display point values inside arrows.
- [ ] Position point values correctly for each direction.
- [ ] Omit points when none are supplied.
- [ ] Apply configurable arrow and text colors.

#### Puzzle pieces

- [ ] Render a single puzzle piece.
- [ ] Render a two-piece puzzle set.
- [ ] Render a three-piece puzzle set.
- [ ] Apply the configured puzzle color.

#### Other symbols

- [x] Change the lock icon when unlocked.
- [ ] Render the locked icon and its configured color.
- [ ] Render a key with its configured color.
- [ ] Render a bomb.
- [ ] Render a rocket.
- [ ] Render a planet.
- [ ] Render a flag with its configured color.
- [ ] Render poop.
- [ ] Render the square scoring icon.
- [ ] Render the volcano once its symbol type is integrated. *(deferred)*

### level-config-resolver.spec.ts (new)

#### Board resolution

- [ ] Convert board rows into positioned board cells.
- [ ] Exclude null cells.
- [ ] Assign correct one-based row and column coordinates.
- [ ] Generate correct cell keys.
- [ ] Preserve cell properties and symbols.

#### Row scoring

- [ ] Resolve missing row scoring to an empty array.
- [ ] Derive required columns when omitted.
- [ ] Preserve explicitly configured columns.
- [ ] Default to the left-side arrow position and right-facing direction.
- [ ] Preserve explicitly configured arrow properties.

#### Column scoring

- [ ] Resolve missing column scoring to an empty array.
- [ ] Derive required rows when omitted.
- [ ] Preserve explicitly configured rows.
- [ ] Default to the bottom arrow position and upward direction.
- [ ] Preserve explicitly configured arrow properties.

#### Square scoring

- [ ] Resolve missing square scoring to an empty array.
- [ ] Resolve configured keys to actual positioned board cells.
- [ ] Preserve configured points.
- [ ] Calculate the correct starting row and column.
- [ ] Calculate the correct dimensions of a 2×2 square.
- [ ] Calculate the correct dimensions of a 3×3 square.
- [ ] Resolve multiple squares independently.

#### Puzzle scoring

- [ ] Resolve missing puzzle scoring to an empty array.
- [ ] Determine the required number of pieces per color.
- [ ] Exclude other symbols of the same color from the puzzle-piece count.
- [ ] Preserve configured scores.

#### Gem and flag scoring

- [ ] Apply default gem scoring.
- [ ] Apply configured gem scoring overrides.
- [ ] Apply default flag scoring.
- [ ] Apply configured flag scoring overrides.
- [ ] Determine unique gem colors present on the board.
- [ ] Determine unique flag colors present on the board.
- [ ] Return empty color arrays when the relevant symbols are absent.

### game-rules.spec.ts (new)

#### Round calculation

- [ ] One player receives 10 rounds.
- [ ] Two players receive 6 rounds.
- [ ] Three players receive 4 rounds.
- [ ] Four players receive 3 rounds.
- [ ] Return the configured fallback for an unsupported player count, if that fallback behavior is retained. *(deferred)*

### level-registry.spec.ts (new)

#### Level retrieval

- [ ] Retrieve the correct configuration for levels 1–4.
- [ ] Reject unknown level IDs.
- [ ] Reject inherited object property names as level IDs.

### home.spec.ts

#### Component

- [x] Create the Home component.

#### Player setup

- [ ] Display the existing player names.
- [ ] Display the existing player count.
- [ ] Add players when increasing the count.
- [ ] Remove players when decreasing the count.
- [ ] Preserve the remaining player names.
- [ ] Generate default names for newly added players.
- [ ] Save edited player names.
- [ ] Save changes to the player count.

#### Level selection

- [ ] Display a level button for every registered level.
- [ ] Navigate to the selected level.

#### Resume game

- [ ] Hide the resume button when no valid save exists.
- [ ] Display the resume button when a valid save exists.
- [ ] Navigate to the saved level with the resume navigation state.

### player-setup.spec.ts

#### Player management

- [x] Create the service.
- [ ] Initialize with the default player names.
- [ ] Return the correct default player count.
- [ ] Replace player names.
- [ ] Update the derived player count when names change.

### app.spec.ts

#### Application shell

- [x] Create the application.
- [x] Render the application title.
- [ ] Hide the active level title on the home page.
- [ ] Display the active level title on a game page.
- [ ] Update the title when navigating between levels.
- [ ] Display the back-to-levels button on game pages.
- [ ] Hide that button on the home page.
- [ ] Navigate back to the home page.

### Manual testing

#### Gameplay

- [x] Playtest Level 1.
- [x] Playtest Level 3.
- [x] Playtest Level 4.

#### iPad and visual usability

- [ ] Check responsive board and score-panel sizing across levels.
- [ ] Check symbol readability and color distinction.
- [ ] Check visibility of locked and disabled cells.
- [ ] Check clarity of turn and phase transitions.
- [ ] Check offline operation and resume behavior.

### Scope and priorities

- Prioritize flags, rockets and planets, poop, squares and combined Level 4 scoring.
- Test behavior rather than private methods or every SVG coordinate; combine related scenarios where appropriate.
- Resolver tests cover valid configurations and defaults, not separate validation of each manual level coordinate.
- Future UI improvements, the fourth symbol color and lava gameplay are outside the current automated test scope.

### Current Drive review findings (verify against local code)

- `totalPoopScore` used `BOMB_POINTS` instead of `POOP_POINTS`.
- `totalScore` omitted `totalPoopScore` and `totalSquareScore`.
- `scoreItemCount` omitted square scoring.
- Level 4 square key `' 2-5'` contained a leading space.

These findings may already be fixed locally.

