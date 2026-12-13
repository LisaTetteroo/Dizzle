
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PlayerSetupService } from '../player-setup';
import { FormsModule } from '@angular/forms';
import { CellSymbol as CellSymbolComponent } from '../cell-symbol/cell-symbol';

type CellSymbol = 'gem' | 'bomb' | 'puzzle' | 'cross';

interface BoardCell {
  value: number;
  symbol?: CellSymbol;
}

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
  imports: [RouterLink, FormsModule, CellSymbolComponent],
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

  readonly columnBonuses: Record<number, number> = {
    3: 5,
    4: 10,
    5: 5,
    6: 10,
    7: 5
  };

  readonly boardRows: (BoardCell | null)[][] = [
    [
      null, null,
      { value: 2 }, { value: 1 },
      null,
      { value: 3 }, { value: 5 },
      null, null
    ],
    [
      { value: 5, symbol: 'gem' },
      { value: 6 },
      { value: 4 },
      { value: 5 },
      { value: 6 },
      { value: 4 },
      { value: 3, symbol: 'puzzle' },
      { value: 2 },
      { value: 3, symbol: 'gem' }
    ],
    [
      null,
      { value: 3, symbol: 'bomb' },
      { value: 1, symbol: 'gem' },
      { value: 3 },
      { value: 4 },
      { value: 5 },
      { value: 1 },
      { value: 5, symbol: 'bomb' },
      null
    ],
    [
      { value: 6, symbol: 'gem' },
      { value: 5 },
      { value: 3 },
      { value: 6 },
      { value: 0, symbol: 'cross' },
      { value: 1 },
      { value: 2 },
      { value: 4 },
      { value: 3 }
    ],
    [
      { value: 2 },
      { value: 1 },
      { value: 5 },
      { value: 5 },
      { value: 0, symbol: 'cross' },
      { value: 2 },
      { value: 4 },
      { value: 6 },
      { value: 1, symbol: 'gem' }
    ],
    [
      null,
      { value: 4, symbol: 'bomb' },
      { value: 6 },
      { value: 2 },
      { value: 3 },
      { value: 6 },
      { value: 3, symbol: 'gem' },
      { value: 2, symbol: 'bomb' },
      null
    ],
    [
      { value: 4, symbol: 'gem' },
      { value: 6 },
      { value: 1, symbol: 'puzzle' },
      { value: 2 },
      { value: 5 },
      { value: 4 },
      { value: 1 },
      { value: 6 },
      { value: 2, symbol: 'gem' }
    ]
  ];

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
  get completedRows(): number[] {
    const bonusRows = [2, 4, 5, 7];

    return bonusRows.filter(row => {
      const cells = this.boardCells.filter(cell => cell.row === row);
      return cells.length > 0 && cells.every(cell => this.isCellCompleted(cell));
    });
  }

  get completedColumns(): number[] {
    return Object.keys(this.columnBonuses)
      .map(Number)
      .filter(column => {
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

  // Scoring getters //
  get gemCount(): number {
    return this.boardCells.filter(cell =>
      cell.symbol === 'gem' &&
      this.scoredCrossedCells.has(cell.key)
    ).length;
  }

  get gemScore(): number {
    return this.gemCount * 3;
  }

  get scribbledBombCount(): number {
    return this.scoredScribbledBombs.size;
  }

  get scribbledBombScore(): number {
    return this.scribbledBombCount * -2;
  }
  get puzzlePairComplete(): boolean {
    const puzzleCells = this.boardCells.filter(cell =>
      cell.symbol === 'puzzle'
    );

    return puzzleCells.length === 2 &&
      puzzleCells.every(cell =>
        this.scoredCrossedCells.has(cell.key)
      );
  }

  get puzzleScore(): number {
    return this.puzzlePairComplete ? 10 : 0;
  }

  get rowBonus(): number {
    return this.completedRows.length * 10;
  }

  get rowBonusCalculation(): string {
    return `${this.completedRows.length} × 10`;
  }

  get columnBonus(): number {
    return this.completedColumns.reduce(
      (total, column) => total + this.columnBonuses[column],
      0
    );
  }

  get columnBonusCalculation(): string {
    const counts = new Map<number, number>();

    for (const column of this.completedColumns) {
      const points = this.columnBonuses[column];
      counts.set(points, (counts.get(points) ?? 0) + 1);
    }

    return [...counts.entries()]
      .sort(([a], [b]) => b - a)
      .map(([points, count]) => `${count} × ${points}`)
      .join(' + ') || '0';
  }

  get currentTotal(): number {
    return this.gemScore +
      this.scribbledBombScore +
      this.puzzleScore +
      this.rowBonus +
      this.columnBonus;
  }

  get finalTotal(): number {
    return this.currentTotal;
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

  /*============
   Methods
   ============*/

  // Board methods //
  protected handleBoardTap(key: string): void {
    if (this.isBombCheckMode) {
      this.scribbleBomb(key);
    } else {
      this.toggleCell(key);
    }
  }

  private toggleCell(key: string): void {
    // A crossed-off cell or scribbled bomb cannot be selected again
    if (
      this.crossedCells.has(key) ||
      this.scribbledBombs.has(key) ||
      this.boardCells.some(cell => cell.key === key && cell.symbol === 'cross')
    ) {
      return;
    }

    const updated = new Set(this.selectedCells);

    if (updated.has(key)) {
      updated.delete(key);
    } else {
      updated.add(key);
    }

    this.selectedCells = updated;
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

    const updated = new Set(this.scribbledBombs);

    if (updated.has(key)) {
      updated.delete(key);
    } else {
      updated.add(key);
    }

    this.scribbledBombs = updated;
  }

  private isCellCompleted(cell: (typeof this.boardCells)[number]): boolean {
    return cell.symbol === 'cross' ||
      this.scoredCrossedCells.has(cell.key);
  }

  // Turn methods //
  protected handleTurnAction(): void {
    if (
      this.isTurnActionLocked() ||
      this.gameFinished ||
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
    if (this.isTurnActionLocked() || this.gameFinished) {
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


