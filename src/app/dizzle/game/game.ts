import { filter } from 'rxjs';
import { TurnPhase } from '../models/game-state.model';
import { SquareScoring } from '../models/board.model';
import { Component, inject, signal } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

import {
  SymbolColor,
  PositionedBoardCell,
  FLAG_POSITIONS,
  FlagPosition,
} from '../models/board.model';
import { GameSnapshot, SavedGame } from '../models/game-state.model';

import { getLevelConfig } from '../levels/level-registry';
import { resolveLevelConfig } from '../levels/level-config-resolver';
import { BOMB_POINTS, getTotalRounds, POOP_POINTS } from '../game-rules';

import { PlayerSetupService } from '../../shared/player-setup';
import { GameStorage } from '../game-storage';
import { CellSymbol as CellSymbolComponent } from '../cell-symbol/cell-symbol';

@Component({
  selector: 'app-game',
  imports: [
    NgTemplateOutlet,
    RouterLink,
    FormsModule,
    CellSymbolComponent
  ],
  templateUrl: './game.html',
  styleUrl: './game.css'
})

export class Game {
  /* =========================
     Dependencies
     ========================= */

  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly playerSetup = inject(PlayerSetupService);
  private readonly gameStorage = inject(GameStorage);

  private readonly shouldResume =
    this.router.currentNavigation()?.extras.state?.['resume'] === true;

  /* ===========================
     Level and board configuration
     ============================= */
  readonly gameId = this.getGameId();
  private readonly levelConfig = resolveLevelConfig(getLevelConfig(this.gameId));

  readonly boardRows = this.levelConfig.boardRows;
  readonly boardCells = this.levelConfig.boardCells;

  readonly rowScoring = this.levelConfig.rowScoring;
  readonly columnScoring = this.levelConfig.columnScoring;
  readonly squareScoring = this.levelConfig.squareScoring;
  readonly puzzleSetScoring = this.levelConfig.puzzleSetScoring;
  readonly gemScoring = this.levelConfig.gemScoring;
  readonly flagScoring = this.levelConfig.flagScoring;

  readonly gemColors = this.levelConfig.gemColors;
  readonly flagColors = this.levelConfig.flagColors;
  readonly bombPoints = BOMB_POINTS;
  readonly poopPoints = POOP_POINTS;
  readonly flagPositions = FLAG_POSITIONS;

  readonly flagPositionLabels: Record<FlagPosition, string> = {
    1: '1st',
    2: '2nd',
    3: '3rd',
    4: '4th'
  };

  /* =========================
     Game state
     ========================= */
  // Board state
  selectedCells = new Set<string>();
  newlyCrossedCells = new Set<string>();
  selectedBombScribbles = new Set<string>();
  selectedLavaScribble: string | null = null;

  // Scored state //
  scoredCrossedCells = new Set<string>();
  scoredScribbledBombs = new Set<string>();
  commitedLavaScribbles = new Set<string>();
  pendingFlagPositionsByColor: Partial<Record<SymbolColor, FlagPosition>> = {};
  flagPositionsByColor: Partial<Record<SymbolColor, FlagPosition>> = {};

  // Turn and game progression //
  turnPhase: TurnPhase = 'main';
  gameFinished = false;
  readonly isButtonLockoutActive = signal(false);


  // Popup state //
  showEmptyTurnConfirmation = false;
  showEndOfTurnPopup = false;

  // Player and round state //
  currentPlayerIndex = 0;
  currentRound = 1;
  startingPlayerIndex = 0;
  restartStartingPlayerIndex = 0;

  // Undo state //
  private undoSnapshot: GameSnapshot | null = null;

  constructor() {
    if (this.shouldResume) {
      this.resumeGame();
    } else {
      this.initializeGame(this.startingPlayerIndex);
    }
  }

  /* =========================
     Player & round getters
     ========================= */
  get playerNames() {
    return this.playerSetup.playerNames;
  }

  get totalRounds(): number {
    return getTotalRounds(this.playerNames.length);
  }

  get currentPlayerName(): string {
    const index = (this.startingPlayerIndex + this.currentPlayerIndex) % this.playerNames.length;

    return this.playerNames[index];
  }

  get roundMarkers() {
    return Array.from({ length: this.totalRounds }, (_, index) => {
      if (index < this.currentRound - 1) return 'X';
      if (index === this.currentRound - 1) return '/';
      return '';
    });
  }

  get isLastPlayerOfRound(): boolean {
    return this.currentPlayerIndex === this.playerNames.length - 1;
  }

  get isLastTurnOfGame(): boolean {
    const isLastRound = this.currentRound === this.totalRounds;
    return this.isLastPlayerOfRound && isLastRound;
  }

  /* =========================
     Board layout getters
     ========================= */
  get gridColumnCount(): number {
    return Math.max(...this.boardRows.map((row) => row.length)) + 2;
  }

  get leftColumnScale(): number {
    return this.rowScoring.some((row) => row.arrowPositionColumn === 0) ? 1 : 0.2;
  }

  get rightColumnScale(): number {
    return this.rowScoring.some((row) => row.arrowPositionColumn === this.gridColumnCount - 1) ? 1 : 0.2;
  }

  get hasBottomArrows(): boolean {
    return this.columnScoring.some(
      scoring => scoring.arrowPositionRow === this.boardRows.length + 1
    );
  }

  get gridRowCount(): number {
    return this.boardRows.length + (this.hasBottomArrows ? 1 : 0);
  }

  get bottomRowScale(): number {
    return this.hasBottomArrows ? 0.8 : 1;
  }

  /* =========================
     Row getters
     ======================= */
  get completedRows() {
    return this.rowScoring.filter(row => {
      const cells = this.boardCells.filter(cell =>
        cell.row === row.row &&
        row.columns.includes(cell.column)
      );
      return this.isCellGroupCompleted(cells);
    });
  }

  get totalRowScore(): number {
    return this.completedRows.reduce((total, row) => total + row.points, 0);
  }

  get rowScoreCalculation(): string[] {
    const points = this.completedRows.map((row) => row.points);
    return this.formatCompletionScoreCalculation(points);
  }

  /* =========================
     Column getters
     ======================= */

  get completedColumns() {
    return this.columnScoring.filter(column => {
      const cells = this.boardCells.filter(cell =>
        cell.column === column.column &&
        column.rows.includes(cell.row)
      );
      return this.isCellGroupCompleted(cells);
    });
  }

  get totalColumnScore(): number {
    return this.completedColumns.reduce((total, column) => total + column.points, 0);
  }

  get columnScoreCalculation(): string[] {
    const points = this.completedColumns.map((column) => column.points);
    return this.formatCompletionScoreCalculation(points);
  }

  /* =========================
     Square getters
     ======================= */

  get completedSquares() {
    return this.squareScoring.filter(square => {
      return this.isCellGroupCompleted(square.cells);
    });
  }

  get squareScoreCalculation(): string[] {
    const points = this.completedSquares.map((square) => square.points);
    return this.formatCompletionScoreCalculation(points);
  }

  get totalSquareScore(): number {
    return this.completedSquares.reduce((total, square) => total + square.points, 0);
  }

  /* =========================
     Puzzleset getters
     ======================= */
  get completedPuzzleSets() {
    return this.puzzleSetScoring.filter(set => {
      const cells = this.boardCells.filter(cell =>
        cell.symbol === 'puzzle' &&
        cell.color === set.color
      );
      return this.isCellGroupCompleted(cells);
    });
  }

  get totalPuzzleSetScore(): number {
    return this.completedPuzzleSets.reduce((total, set) => total + set.points, 0);
  }

  /* =========================
     Gem getters
     ======================= */
  get scoredGems() {
    return this.boardCells.flatMap((cell) =>
      cell.symbol === 'gem' &&
        this.isCellCompleted(cell)
        ? [cell]
        : []
    );
  }

  get totalGemScore(): number {
    return this.scoredGems.reduce((total, gem) => total + this.gemScoring[gem.color], 0);
  }

  /* =========================
     Flag getters
     ======================= */

  get availableFlagPositions() {
    return FLAG_POSITIONS.slice(0, this.playerNames.length)
  }

  get newlyCrossedFlags() {
    return this.boardCells.flatMap(cell =>
      cell.symbol === 'flag' && this.newlyCrossedCells.has(cell.key) ? [cell] : []
    );
  }
  get scoredFlags() {
    return this.boardCells.flatMap(cell =>
      cell.symbol === 'flag' &&
        this.scoredCrossedCells.has(cell.key)
        ? [cell]
        : []
    )
  }

  get totalFlagScore(): number {
    return this.scoredFlags.reduce((total, flag) => total + this.flagScoreByColor(flag.color), 0);
  }

  /* =============================
     Bomb getters
     ============================= */

  get hasAvailableBombs(): boolean {
    return this.boardCells.some(
      (cell) =>
        cell.symbol === 'bomb' &&
        !this.isCellCrossed(cell) &&
        !this.scoredScribbledBombs.has(cell.key),
    );
  }

  get newlyCrossedBombsCount(): number {
   return this.boardCells.filter(cell => this.newlyCrossedCells.has(cell.key) && this.isNewlyCrossedBomb(cell)).length
  }

  get totalBombScore(): number {
    return this.scoredScribbledBombs.size * BOMB_POINTS;
  }

  /* =============================
     Poop getters
     ============================= */

  get scoredPoop() {
    return this.boardCells.filter(cell =>
      cell.symbol === 'poop' &&
      this.scoredCrossedCells.has(cell.key)
    )
  }

  get totalPoopScore(): number {
    return this.scoredPoop.length * BOMB_POINTS;
  }

  /* =============================
       Rocket & planet getters
       ============================= */
  get newlyCrossedRockets() {
    return this.boardCells.filter(
      (cell) =>
        cell.symbol === 'rocket' &&
        this.newlyCrossedCells.has(cell.key)
    )
  }

  get hasPendingPlanetSelections(): boolean {
    const fulfilledPlanetSelections = this.boardCells.filter(cell =>
      cell.symbol === 'planet' &&
      (this.selectedCells.has(cell.key) || this.newlyCrossedCells.has(cell.key))
    ).length;

    return fulfilledPlanetSelections < this.newlyCrossedRockets.length;
  }

  /* =========================
     Scoring getters
     ======================= */

  get hasBombs(): boolean {
    return this.boardCells.some(cell => cell.symbol === 'bomb');
  }

  get hasPoop(): boolean {
    return this.boardCells.some(cell => cell.symbol === 'poop');
  }

  get totalScore(): number {
    return (
      this.totalGemScore +
      this.totalBombScore +
      this.totalPuzzleSetScore +
      this.totalRowScore +
      this.totalColumnScore +
      this.totalFlagScore
    );
  }

  get scoreItemCount(): number {
    return (
      this.puzzleSetScoring.length +
      this.gemColors.length +
      this.flagColors.length +
      (this.hasBombs ? 1 : 0) +
      (this.hasPoop ? 1 : 0) +
      (this.rowScoring.length > 0 ? 1 : 0) +
      (this.columnScoring.length > 0 ? 1 : 0)
    )
  }

  /* =========================
     Turn management getters
     ======================= */
  get isEndOfTurn(): boolean {
    return this.turnPhase === 'end';
  }

  get isStartOfTurn(): boolean {
    return this.turnPhase === 'start';
  }

  get isPopupOpen(): boolean {
    return this.gameFinished ||
      this.showEmptyTurnConfirmation ||
      this.showEndOfTurnPopup;
  }

  get hasEndOfTurnBoardActions(): boolean {
    return this.hasAvailableBombs || this.newlyCrossedRockets.length > 0;
  }

  get hasEndOfTurnNonBoardActions(): boolean {
    return this.newlyCrossedFlags.length > 0;
  }

  get isTurnActionBlocked(): boolean {
    return this.isButtonLockoutActive() || this.hasPendingPlanetSelections || this.isPopupOpen;
  }

  get isUndoActionBlocked(): boolean {
    return this.showEmptyTurnConfirmation ||
      this.showEndOfTurnPopup ||
      this.isButtonLockoutActive() ||
      this.undoSnapshot === null ||
      this.selectedCells.size > 0 ||
      this.selectedBombScribbles.size > 0;
  }

  /* =========================
     Game setup methods
     ========================= */

  private getGameId(): string {
    const gameId = this.route.snapshot.paramMap.get('id');

    if (gameId === null) {
      throw new Error('Missing level ID');
    }

    return gameId;
  }

  private initializeGame(startingPlayerIndex: number): void {
    this.startingPlayerIndex = startingPlayerIndex;
    this.restartStartingPlayerIndex = startingPlayerIndex;
    this.undoSnapshot = null;

    this.currentPlayerIndex = 0;
    this.currentRound = 1;

    // Board state
    this.selectedCells = new Set<string>();
    this.newlyCrossedCells = new Set<string>();
    this.selectedBombScribbles = new Set<string>();
    this.selectedLavaScribble = null;
    this.scoredCrossedCells = new Set<string>();
    this.scoredScribbledBombs = new Set<string>();
    this.commitedLavaScribbles = new Set<string>();
    this.flagPositionsByColor = {};
    this.pendingFlagPositionsByColor = {};

    // Game state
    this.turnPhase = 'main';
    this.gameFinished = false;

    // Popup state
    this.showEmptyTurnConfirmation = false;
    this.showEndOfTurnPopup = false;

    this.startTurn();
    this.saveCurrentGame();
  }

  /* ==================================
     Board interaction and cell methods
     ================================== */

  protected onBoardCellTap(cell: PositionedBoardCell): void {
    if (
      this.isPopupOpen ||
      cell.symbol === 'cross' ||
      this.isCellCrossed(cell) ||
      this.scoredScribbledBombs.has(cell.key)
    ) {
      return;
    };

    if (this.isEndOfTurn) {
      switch (cell.symbol) {
        case 'bomb':
          this.scribbleBomb(cell);
          break;
        case 'planet':
          this.togglePlanet(cell);
          break;
        default:
          break;
      }
    } else if (cell.dieValue && this.turnPhase === 'start') {
      this.scribbleLaveCell(cell);
    } else if (cell.dieValue && !this.commitedLavaScribbles.has(cell.key)) {
      this.toggleCell(cell);
    }

    this.saveCurrentGame();
  }

  private toggleCell(cell: PositionedBoardCell): void {
    // A locked cell cannot be selected
    if (cell.symbol === 'lock' && !this.isLockUnlocked(cell.color)) {
      return;
    }

    this.selectedCells = this.toggleSetEntry(this.selectedCells, cell.key);
  }

  private scribbleBomb(cell: PositionedBoardCell): void {
    this.selectedBombScribbles = this.toggleSetEntry(this.selectedBombScribbles, cell.key);
  }

  private scribbleLaveCell(cell: PositionedBoardCell): void {
    if (this.selectedLavaScribble !== null
      && this.selectedLavaScribble !== cell.key) {
      return;
    }

    this.selectedLavaScribble = this.selectedLavaScribble === cell.key
      ? null
      : cell.key;
  }

  private togglePlanet(cell: PositionedBoardCell): void {
    // Only select as many planets as new rockets, you may deselect
    if (!this.hasPendingPlanetSelections && !this.selectedCells.has(cell.key)) {
      return;
    }

    this.selectedCells = this.toggleSetEntry(this.selectedCells, cell.key);
  }

  protected isLockUnlocked(color: SymbolColor): boolean {
    return this.boardCells.some(
      (cell) => cell.symbol === 'key' && cell.color === color && this.scoredCrossedCells.has(cell.key),
    );
  }

  protected isNewlyCrossedBomb(cell: PositionedBoardCell): boolean {
    return this.newlyCrossedCells.has(cell.key) && cell.symbol === 'bomb';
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

  /* ==========================
     Button interaction methods
     ========================== */
  protected onRestartLevelClick(
    startingPlayerIndex: number = this.startingPlayerIndex
  ): void {
    this.initializeGame(startingPlayerIndex);
  }

  protected onTurnButtonClick(): void {
    if (this.isTurnActionBlocked) {
      return;
    }

    // when in main phase and no cells are selected, show popup
    if (this.turnPhase === 'main' && this.selectedCells.size === 0) {
      this.showEmptyTurnConfirmation = true;
      return;
    }
    this.activateButtonLockout();
    this.executeTurnAction();
  }

  protected onConfirmEmptyTurn(): void {
    if (this.isButtonLockoutActive()) return;
    this.showEmptyTurnConfirmation = false;
    this.activateButtonLockout();
    this.executeTurnAction();
  }

  protected onCancelEmptyTurn(): void {
    this.showEmptyTurnConfirmation = false;
  }

  protected onConfirmEndOfTurnPopup(): void {
    if (this.isButtonLockoutActive()) return;
    if (!this.areAllNewFlagsAssigned()) return;

    this.activateButtonLockout();
    this.assignFlagPositions();
    this.showEndOfTurnPopup = false;
    this.finalizeTurn();
  }

  protected onCancelEndOfTurnPopup(): void {
    this.undoLastAction();
  }

  protected onUndoButtonClick(): void {
    if (this.isUndoActionBlocked) return;

    this.activateButtonLockout();
    this.undoLastAction()
  }

  private activateButtonLockout(): void {
    this.isButtonLockoutActive.set(true);

    setTimeout(() => {
      this.isButtonLockoutActive.set(false);
    }, 1000);
  }

  /* =========================
     Turn progression methods
     ========================= */

  private startTurn(): void {
    this.turnPhase = this.boardCells.some(cell => cell.symbol === 'volcano')
      ? 'start'
      : 'main';
  }

  private executeTurnAction(): void {
    // Save the state before executing the action so it can be undone.
    this.saveUndoSnapshot();

    switch (this.turnPhase) {
      case 'start':
        this.finishStartPhase();
        break;
      case 'main':
        this.finishMainPhase();
        break;
      case 'end':
        this.finishEndOfTurnPhase();
        break;
    }
  }

  private finishStartPhase(): void {
    if (this.selectedLavaScribble !== null) {
      this.commitedLavaScribbles = new Set([...this.commitedLavaScribbles, this.selectedLavaScribble]);
      this.selectedLavaScribble = null;
    }
    this.turnPhase = 'main';
    this.saveCurrentGame();
  }

  private finishMainPhase(): void {
    this.crossSelectedCells();

    // if  end of turn board actions, HTML wil reflect end of turn phase
    if (this.hasEndOfTurnBoardActions) {
      this.turnPhase = 'end';
      this.saveCurrentGame();
      return;
    }

    this.finishEndOfTurnPhase();
  }

  private finishEndOfTurnPhase(): void {
    this.crossSelectedCells();

    // if further end of turn actions needed, show PoPup
    if (this.hasEndOfTurnNonBoardActions) {
      this.showEndOfTurnPopup = true;
      this.saveCurrentGame();
      return;
    }

    this.finalizeTurn();
  }

  private finalizeTurn(): void {
    this.commitTurnScore();
    this.advanceGame();
    this.saveCurrentGame();
  }

  private advanceGame(): void {
    // If it was the last turn of the game, show end of game pop-up
    if (this.isLastTurnOfGame) {
      this.gameFinished = true;
      return;
    }

    // Move to the next player and/or round
    if (this.isLastPlayerOfRound) {
      this.currentPlayerIndex = 0;
      this.currentRound++;
    } else {
      this.currentPlayerIndex++;
    }
    this.startTurn();
  }

  /* =========================
   Cell state methods
   ========================= */

  private crossSelectedCells(): void {
    this.newlyCrossedCells = new Set([...this.newlyCrossedCells, ...this.selectedCells]);
    this.selectedCells = new Set<string>();
  }

  private commitTurnScore(): void {
    this.scoredCrossedCells = new Set([...this.scoredCrossedCells, ...this.newlyCrossedCells]);
    this.scoredScribbledBombs = new Set([...this.scoredScribbledBombs, ...this.selectedBombScribbles])

    this.newlyCrossedCells = new Set<string>();
    this.selectedBombScribbles = new Set<string>();
  }

  protected isCellCrossed(cell: PositionedBoardCell): boolean {
    return this.newlyCrossedCells.has(cell.key) ||
      this.isCellCompleted(cell);
  }

  private isCellCompleted(cell: PositionedBoardCell): boolean {
    return cell.symbol === 'cross' || this.scoredCrossedCells.has(cell.key);
  }

  private isCellGroupCompleted(cells: PositionedBoardCell[]): boolean {
    return cells.every(cell => this.isCellCompleted(cell));
  }

  /* =========================
     Flag position methods
     ========================= */

  protected areAllNewFlagsAssigned(): boolean {
    return this.newlyCrossedFlags.every(flag => this.pendingFlagPositionsByColor[flag.color] !== undefined);
  }

  private assignFlagPositions(): void {
    this.flagPositionsByColor = { ...this.flagPositionsByColor, ...this.pendingFlagPositionsByColor };
    this.pendingFlagPositionsByColor = {};
  }

  /* =========================
   Score (panel) methods
   ========================= */

  private formatCompletionScoreCalculation(points: number[]): string[] {
    // Count how often each point value occurs.
    const counts = new Map<number, number>();

    for (const point of points) {
      counts.set(point, (counts.get(point) ?? 0) + 1);
    }

    // Sort point values from highest to lowest.
    const sortedCounts = [...counts.entries()]
      .sort(([a], [b]) => b - a);

    // Format each group as "amount × points".
    const formattedGroups = sortedCounts.map(
      ([points, count]) => `${count} × ${points}`
    );

    // Combine the groups or display 0 if none are completed.
    return formattedGroups;
  }

  protected scoredPuzzleCellCountByColor(color: SymbolColor): number {
    return this.boardCells.filter(
      (cell) => cell.color === color && cell.symbol === 'puzzle' && this.isCellCompleted(cell),
    ).length;
  }

  protected puzzleSetScoreByColor(color: SymbolColor): number {
    const puzzleSet = this.completedPuzzleSets.find(set => set.color === color);
    if (!puzzleSet) return 0;

    return puzzleSet.points;
  }

  protected gemCountByColor(color: SymbolColor): number {
    return this.scoredGems.filter((cell) => cell.color === color).length;
  }

  protected gemScoreByColor(color: SymbolColor): number {
    return this.gemCountByColor(color) * this.gemScoring[color];
  }

  protected flagScoreByColor(color: SymbolColor): number {
    const position = this.flagPositionsByColor[color];
    if (!position) return 0;

    return this.flagScoring[position];
  }

  /* =========================
     Game state management
     ========================= */
  private createGameSnapshot(): GameSnapshot {
    return {
      // Board state — copy collections to keep the snapshot independent.
      selectedCells: new Set(this.selectedCells),
      newlyCrossedCells: new Set(this.newlyCrossedCells),
      selectedBombScribbles: new Set(this.selectedBombScribbles),
      scoredCrossedCells: new Set(this.scoredCrossedCells),
      scoredScribbledBombs: new Set(this.scoredScribbledBombs),
      flagPositionsByColor: { ...this.flagPositionsByColor },

      // Game state
      turnPhase: this.turnPhase,
      showEndOfTurnPopup: this.showEndOfTurnPopup,
      gameFinished: this.gameFinished,

      // Player and round state
      currentPlayerIndex: this.currentPlayerIndex,
      currentRound: this.currentRound,
    };
  }

  private restoreGameSnapshot(snapshot: GameSnapshot): void {
    // Board state — copy collections to keep the snapshot independent.
    this.selectedCells = new Set(snapshot.selectedCells);
    this.newlyCrossedCells = new Set(snapshot.newlyCrossedCells);
    this.selectedBombScribbles = new Set(snapshot.selectedBombScribbles);
    this.scoredCrossedCells = new Set(snapshot.scoredCrossedCells);
    this.scoredScribbledBombs = new Set(snapshot.scoredScribbledBombs);
    this.flagPositionsByColor = { ...snapshot.flagPositionsByColor };
    this.pendingFlagPositionsByColor = {};

    // Game state
    this.turnPhase = snapshot.turnPhase;
    this.showEndOfTurnPopup = snapshot.showEndOfTurnPopup;
    this.gameFinished = snapshot.gameFinished;

    // Player and round state
    this.currentPlayerIndex = snapshot.currentPlayerIndex;
    this.currentRound = snapshot.currentRound;
  }

  private saveUndoSnapshot(): void {
    this.undoSnapshot = this.createGameSnapshot();
  }

  private undoLastAction(): void {
    // The snapshot is nullable, so verify it exists before restoring.
    if (!this.undoSnapshot) return;

    this.restoreGameSnapshot(this.undoSnapshot);
    this.undoSnapshot = null;
    this.saveCurrentGame();
  }

  private saveCurrentGame(): void {
    const gameSave: SavedGame = {
      gameId: this.gameId,
      playerNames: this.playerNames,
      startingPlayerIndex: this.startingPlayerIndex,
      gameState: this.createGameSnapshot(),
      undoSnapshot: this.undoSnapshot,
    };

    this.gameStorage.saveGame(gameSave);
  }

  private resumeGame(): void {
    const savedGame = this.gameStorage.loadGame();
    if (!savedGame || savedGame.gameId !== this.gameId) {
      return;
    }

    this.playerSetup.setPlayers(savedGame.playerNames);

    this.restoreGameSnapshot(savedGame.gameState);
    this.undoSnapshot = savedGame.undoSnapshot;
    this.startingPlayerIndex = savedGame.startingPlayerIndex;
  }
}
