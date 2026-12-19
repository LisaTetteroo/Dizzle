
import { Component, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { PlayerSetupService } from '../player-setup';
import { CellSymbol as CellSymbolComponent } from '../cell-symbol/cell-symbol';
import { RowBonus, GemType, PuzzleSet, SymbolColor, LevelConfig } from '../models/board.model';
import { LEVEL_CONFIGS } from '../levels/level-registry';

interface GameSnapshot {
  selectedCells: Set<string>;
  crossedCells: Set<string>;
  scribbledBombs: Set<string>;
  scoredCrossedCells: Set<string>;
  scoredScribbledBombs: Set<string>;
  isBombCheckMode: boolean;
  gameFinished: boolean;
  currentPlayerIndex: number;
  currentRound: number;
}

@Component({
  selector: 'app-game',
  imports: [RouterLink, FormsModule, CellSymbolComponent, NgTemplateOutlet],
  templateUrl: './game.html',
  styleUrl: './game.css'
})

export class Game {

  /*======
    Inject
    ======*/
  private route = inject(ActivatedRoute);
  private playerSetup = inject(PlayerSetupService);

  /*======
    Level config
    ======*/
  gameId: string | null = this.route.snapshot.paramMap.get('id');
  private readonly levelConfig = this.getLevelConfig();
  readonly boardRows = this.levelConfig.boardRows;

  readonly boardCells = this.boardRows.flatMap((columns, row) =>
    columns
      .map((cell, column) => cell ? ({
        ...cell,
        row: row + 1,
        column: column + 1,
        key: `${row + 1}-${column + 1}`
      }) : null)
      .filter(cell => cell !== null)
  );

  readonly rowBonuses = this.levelConfig.rowBonuses;
  readonly columnBonuses = this.levelConfig.columnBonuses;
  readonly bonusColumns = Object.keys(this.columnBonuses).map(Number);
  readonly gemTypes = this.levelConfig.gemTypes;
  readonly puzzleSets = this.levelConfig.puzzleSets;

  /*===========
    States
    ===========*/

  // Board state //
  selectedCells = new Set<string>();
  crossedCells = new Set<string>();
  scribbledBombs = new Set<string>();
  scoredCrossedCells = new Set<string>();
  scoredScribbledBombs = new Set<string>();

  // Game state //
  isBombCheckMode = false;
  gameFinished = false;
  showEmptyTurnConfirmation = false;
  isTurnActionLocked = signal(false);

  // Player and round state //
  currentPlayerIndex = 0;
  currentRound = 1;
  startingPlayerIndex = 0;
  restartStartingPlayerIndex = 0;

  // Undo state //
  private undoSnapshot: GameSnapshot | null = null;

  /*=======
    Getters
    =======*/
  // Player and round getters //
  get roundMarkers(): string[] {
    return Array.from({ length: this.totalRounds }, (_, index) => {
      if (index < this.currentRound - 1) return 'X';
      if (index === this.currentRound - 1) return '/';
      return '';
    });
  }

  get currentPlayerName(): string {
    const index =
      (this.startingPlayerIndex + this.currentPlayerIndex) %
      this.playerNames.length;

    return this.playerNames[index];
  }

  get playerNames(): string[] {
    return this.playerSetup.playerNames;
  }

  get totalRounds(): number {
    const roundsPerPlayerCount: Record<number, number> = {
      1: 10,
      2: 6,
      3: 4,
      4: 3
    };

    return roundsPerPlayerCount[this.playerNames.length] ?? 10;
  }

  // Board getters //
  get scoreItemCount(): number {
    const countGemPuzzle = this.gemTypes.length + this.puzzleSets.length;
    const bombCount = this.hasBombs ? 1 : 0;
    const rowBonusCount = this.hasRowBonuses ? 1 : 0;
    const columnBonusCount = this.hasColumnBonuses ? 1 : 0;

    return countGemPuzzle + bombCount + rowBonusCount + columnBonusCount;
  }

  get hasBombs(): boolean {
    return this.boardCells.some(cell => cell.symbol === 'bomb');
  }

  get hasRowBonuses(): boolean {
    return this.rowBonuses.length > 0;
  }

  get hasColumnBonuses(): boolean {
    return this.bonusColumns.length > 0;
  }

  get completedRows(): RowBonus[] {
    return this.rowBonuses.filter(bonusRow => {
      const cells = this.boardCells.filter(cell =>
        cell.row === bonusRow.row &&
        bonusRow.columns.includes(cell.column)
      );

      return cells.length > 0 &&
        cells.every(cell => this.isCellCompleted(cell));
    });
  }

  get completedColumns(): number[] {
    return this.bonusColumns.filter(column => {
      const cells = this.boardCells.filter(
        cell => cell.column === column
      );

      return cells.length > 0 &&
        cells.every(cell => this.isCellCompleted(cell));
    });
  }

  get hasAvailableBombs(): boolean {
    return this.boardCells.some(cell =>
      cell.symbol === 'bomb' &&
      !this.crossedCells.has(cell.key) &&
      !this.scribbledBombs.has(cell.key)
    );
  }

  get completedGems() {
    return this.boardCells.filter(cell =>
      cell.symbol === 'gem' && this.isCellCompleted(cell));
  }

  get completedPuzzleSets(): PuzzleSet[] {
    return this.puzzleSets.filter(set =>
      this.puzzleCountByColor(set.color) === set.amount
    );
  }

  // Scoring getters //
  get gemCount(): number {
    return this.completedGems.length;
  }

  get gemScore(): number {
    return this.completedGems.reduce(
      (total, gem) => total + (gem.gem ?? 0),
      0
    );
  }

  get scribbledBombCount(): number {
    return this.scoredScribbledBombs.size;
  }

  get scribbledBombScore(): number {
    return this.scribbledBombCount * -2;
  }

  get puzzleScore(): number {
    return this.completedPuzzleSets.reduce(
      (total, set) => total + set.points,
      0
    );
  }

  get rowBonus(): number {
    return this.completedRows.reduce(
      (total, row) => total + row.points,
      0
    );
  }

  get columnBonus(): number {
    return this.completedColumns.reduce(
      (total, column) => total + this.columnBonuses[column],
      0
    );
  }

  get rowBonusCalculation(): string {
    const points = this.completedRows.map(row => row.points);
    return this.completionBonusCalculation(points);
  }

  get columnBonusCalculation(): string {
    const points = this.completedColumns.map(column => this.columnBonuses[column]);
    return this.completionBonusCalculation(points);
  }


  get totalScore(): number {
    return this.gemScore +
      this.scribbledBombScore +
      this.puzzleScore +
      this.rowBonus +
      this.columnBonus;
  }

  // Undo getters //
  get canUndo(): boolean {
    const hasPendingBombs = [...this.scribbledBombs].some(
      key => !this.scoredScribbledBombs.has(key)
    );

    return this.undoSnapshot !== null &&
      this.selectedCells.size === 0 &&
      !hasPendingBombs &&
      !this.isTurnActionLocked();
  }

  // Turn Getters//
  protected get isTurnActionBlocked(): boolean {
    return this.isTurnActionLocked() || this.gameFinished;
  }


  /*============
   Methods
   ============*/
  // Board methods //
  private getLevelConfig(): LevelConfig {
    if (this.gameId === null) {
      throw new Error('Missing level ID');
    }

    if (!Object.hasOwn(LEVEL_CONFIGS, this.gameId)) {
      throw new Error(`Unknown level ID: ${this.gameId}`);
    }

    return LEVEL_CONFIGS[this.gameId];
  }

  protected handleBoardTap(key: string): void {
    if (this.isBombCheckMode) {
      this.scribbleBomb(key);
    } else {
      this.toggleCell(key);
    }
  }

  private toggleCell(key: string): void {
    const cell = this.boardCells.find(cell => cell.key === key);
    if (!cell) {
      return;
    }

    // A crossed-off cell or scribbled bomb cannot be selected again
    if (
      this.crossedCells.has(key) ||
      this.scribbledBombs.has(key) ||
      cell.symbol === 'cross'
    ) {
      return;
    }

    // A locked cell cannot be selected 
    if (
      cell.symbol === 'lock' &&
      (!cell.color || !this.isLockUnlocked(cell.color))
    ) {
      return;
    }

    this.selectedCells = this.toggleSetEntry(this.selectedCells, key);
  }

  private scribbleBomb(key: string): void {
    // A bomb cannot be scribbled if you already crossed it
    if (
      this.crossedCells.has(key) ||
      this.scoredScribbledBombs.has(key)
    ) {
      return;
    }

    // Only allow actual bomb cells
    const cell = this.boardCells.find(cell => cell.key === key);

    if (!cell || cell.symbol !== 'bomb') {
      return;
    }

    this.scribbledBombs = this.toggleSetEntry(this.scribbledBombs, key);
  }

  private toggleSetEntry(set: Set<string>, key: string): Set<string> {
    const updated = new Set(set);

    if (updated.has(key)) {
      updated.delete(key);
    } else {
      updated.add(key);
    }

    return updated;
  }

  private isCellCompleted(cell: (typeof this.boardCells)[number]): boolean {
    return cell.symbol === 'cross' ||
      this.scoredCrossedCells.has(cell.key);
  }

  protected gemCountByType(type: GemType): number {
    return this.completedGems.filter(
      gemCell => gemCell.gem === type
    ).length;
  }

  protected puzzleCountByColor(color: SymbolColor): number {
    return this.boardCells.filter(cell =>
      cell.color === color && cell.symbol === 'puzzle' && this.isCellCompleted(cell)
    ).length;
  }

  protected isLockUnlocked(color: SymbolColor): boolean {
    return this.boardCells.some(cell => (
      cell.symbol === 'key' &&
      cell.color === color &&
      this.crossedCells.has(cell.key)
    ));
  }

  // Scoring methods //
  private completionBonusCalculation(points: number[]): string {
    const counts = new Map<number, number>();

    for (const point of points) {
      counts.set(point, (counts.get(point) ?? 0) + 1);
    }

    return [...counts.entries()]
      .sort(([a], [b]) => b - a)
      .map(([points, count]) => `${count} × ${points}`)
      .join(' + ') || '0';
  }

  protected gemScoreByType(type: GemType): number {
    return this.gemCountByType(type) * type;
  }

  protected puzzleScoreBySet(set: PuzzleSet): number {
    if (this.completedPuzzleSets.includes(set)) {
      return set.points;
    } else {
      return 0
    }
  }

  // Turn methods //
  protected handleTurnAction(): void {
    if (
      this.isTurnActionBlocked ||
      this.showEmptyTurnConfirmation
    ) {
      return;
    }

    if (!this.isBombCheckMode && this.selectedCells.size === 0) {
      this.showEmptyTurnConfirmation = true;
      return;
    }

    this.executeTurnAction();
  }

  protected confirmEmptyTurn(): void {
    if (!this.showEmptyTurnConfirmation) return;

    this.showEmptyTurnConfirmation = false;
    this.executeTurnAction();
  }

  protected cancelEmptyTurn(): void {
    this.showEmptyTurnConfirmation = false;
  }

  private executeTurnAction(): void {
    if (this.isTurnActionBlocked) {
      return;
    }

    this.isTurnActionLocked.set(true);
    this.saveUndoSnapshot();

    if (this.isBombCheckMode) {
      this.confirmBombCheck();
    } else {
      this.finishTurn();
    }

    setTimeout(() => {
      this.isTurnActionLocked.set(false);
    }, 500);
  }

  private finishTurn(): void {
    // Cross off selected cells
    const updatedCrossed = new Set(this.crossedCells);
    this.selectedCells.forEach(key => updatedCrossed.add(key));
    this.crossedCells = updatedCrossed;
    this.selectedCells = new Set<string>();

    // Start bomb check
    this.isBombCheckMode = true;

    // Automatically confirm if no bombs remain
    if (!this.hasAvailableBombs) {
      this.confirmBombCheck();
    }
  }

  private confirmBombCheck(): void {
    if (!this.isBombCheckMode) return;

    this.scoredCrossedCells = new Set(this.crossedCells);
    this.scoredScribbledBombs = new Set(this.scribbledBombs);

    this.isBombCheckMode = false;

    // Check whether the game has ended
    const isLastPlayer =
      this.currentPlayerIndex === this.playerNames.length - 1;

    const isLastRound = this.currentRound === this.totalRounds;

    if (isLastPlayer && isLastRound) {
      this.gameFinished = true;
      return;
    }

    // Move to the next player or round
    if (isLastPlayer) {
      this.currentPlayerIndex = 0;
      this.currentRound++;
    } else {
      this.currentPlayerIndex++;
    }
  }

  // Undo methods //

  protected undoLastAction(): void {
    if (!this.canUndo || !this.undoSnapshot) return;

    const snapshot = this.undoSnapshot;

    this.selectedCells = new Set(snapshot.selectedCells);
    this.crossedCells = new Set(snapshot.crossedCells);
    this.scribbledBombs = new Set(snapshot.scribbledBombs);
    this.scoredCrossedCells = new Set(snapshot.scoredCrossedCells);
    this.scoredScribbledBombs = new Set(snapshot.scoredScribbledBombs);

    this.isBombCheckMode = snapshot.isBombCheckMode;
    this.gameFinished = snapshot.gameFinished;
    this.currentPlayerIndex = snapshot.currentPlayerIndex;
    this.currentRound = snapshot.currentRound;

    this.undoSnapshot = null;
  }

  private saveUndoSnapshot(): void {
    this.undoSnapshot = {
      selectedCells: new Set(this.selectedCells),
      crossedCells: new Set(this.crossedCells),
      scribbledBombs: new Set(this.scribbledBombs),
      scoredCrossedCells: new Set(this.scoredCrossedCells),
      scoredScribbledBombs: new Set(this.scoredScribbledBombs),
      isBombCheckMode: this.isBombCheckMode,
      gameFinished: this.gameFinished,
      currentPlayerIndex: this.currentPlayerIndex,
      currentRound: this.currentRound
    };
  }

  // Restart methods //
  protected restartLevel(startingPlayerIndex: number = this.startingPlayerIndex): void {
    this.startingPlayerIndex = startingPlayerIndex;
    this.restartStartingPlayerIndex = startingPlayerIndex;
    this.undoSnapshot = null;

    this.currentPlayerIndex = 0;
    this.currentRound = 1;

    this.selectedCells = new Set<string>();
    this.crossedCells = new Set<string>();
    this.scribbledBombs = new Set<string>();

    this.scoredCrossedCells = new Set<string>();
    this.scoredScribbledBombs = new Set<string>();

    this.isBombCheckMode = false;
    this.gameFinished = false;
  }
}


