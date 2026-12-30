import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Game } from './game';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { describe, beforeEach, it, expect, vi, afterEach, test, assert } from 'vitest';
import { LEVEL_CONFIGS } from '../../levels/level-registry';
import type { LevelConfig } from '../models/board.model';

describe('Game', () => {
  let component: Game;
  let fixture: ComponentFixture<Game>;

  async function setupGame(levelId: string): Promise<void> {
    await TestBed.configureTestingModule({
      imports: [Game],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: levelId }),
            },
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Game);
    component = fixture.componentInstance;
    await fixture.whenStable();
  }

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('Level 1', () => {
    beforeEach(async () => {
      await setupGame('1');
    });

    it('should create', () => {
      expect(component).toBeTruthy();
    });

    /*==================
        Board interactions
    ==================*/

    it('should select a cell when clicked', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const cell = compiled.querySelector<HTMLElement>('.board-cell');

      // Act
      cell!.click();
      fixture.detectChanges();

      // Assert
      expect(component.selectedCells).toContain('1-3');
      expect(component.selectedCells.size).toBe(1);
    });

    it('should deselect a cell when clicked twice', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const cell = compiled.querySelector<HTMLElement>('.board-cell');

      // Act
      cell!.click();
      cell!.click();
      fixture.detectChanges();
      // Assert

      expect(component.selectedCells.size).toBe(0);
    });

    it('should prevent selection of a crossed cell', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const cell = compiled.querySelector<HTMLElement>('.board-cell');
      component.scoredCrossedCells.add('1-3');

      // Act
      cell!.click();
      fixture.detectChanges();

      // Assert
      expect(component.selectedCells.size).toBe(0);
    });

    it('should prevent selection of a scribbled cell', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const index = component.boardCells.findIndex(cell => cell.key === '3-2');
      component.scoredScribbledBombs.add('3-2');
      const allCells = compiled.querySelectorAll<HTMLElement>('.board-cell');
      const cell = allCells.item(index);

      // Act
      cell!.click();
      fixture.detectChanges();

      // Assert
      expect(component.selectedCells.size).toBe(0);
    });

    /*===============
      Turn management
    =================*/

    it('should cross selected cells and enter the end-of-turn phase', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');
      component.selectedCells.add('1-3');

      // Act
      finishTurnButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component.selectedCells.size).toBe(0);
      expect(component.newlyCrossedCells).toContain('1-3');
      expect(component.isEndOfTurn).toBe(true);
    });

    it('should show a confirmation popup when finishing an empty turn', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');

      // Act
      finishTurnButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component.isEndOfTurn).toBe(false);
      expect(component.showEmptyTurnConfirmation).toBe(true);
    });

    it('should close the popup and remain in the main phase when cancelled', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');

      finishTurnButton!.click();
      fixture.detectChanges();

      const cancelButton = compiled.querySelector<HTMLElement>('.cancel-button');

      // Act
      cancelButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component.isEndOfTurn).toBe(false);
      expect(component.showEmptyTurnConfirmation).toBe(false);
    });

    it('should close the popup and enter the end-of-turn phase when confirmed', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');

      finishTurnButton!.click();
      fixture.detectChanges();

      const confirmButton = compiled.querySelector<HTMLElement>('.confirm-button');

      // Act
      confirmButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component.isEndOfTurn).toBe(true);
      expect(component.showEmptyTurnConfirmation).toBe(false);
      expect(component.newlyCrossedCells.size).toBe(0);
      expect(component.scoredCrossedCells.size).toBe(0);
    });

    it('should scribble a bomb cell when clicked during the end-of-turn phase', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const index = component.boardCells.findIndex(cell => cell.key === '3-2');
      const allCells = compiled.querySelectorAll<HTMLElement>('.board-cell');
      const bombCell = allCells.item(index);
      component.isEndOfTurn = true;

      // Act
      bombCell!.click();
      fixture.detectChanges();

      // Assert
      expect(component.isEndOfTurn).toBe(true);
      expect(component.scoredScribbledBombs.size).toBe(0);
      expect(component.selectedBombScribbles).toContain('3-2');
    });

    it('should unmark an unconfirmed bomb when clicked again', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const index = component.boardCells.findIndex(cell => cell.key === '3-2');
      const allCells = compiled.querySelectorAll<HTMLElement>('.board-cell');
      const bombCell = allCells.item(index);
      component.isEndOfTurn = true;
      component.selectedBombScribbles.add('3-2');

      // Act
      bombCell!.click();
      fixture.detectChanges();

      // Assert
      expect(component.isEndOfTurn).toBe(true);
      expect(component.scoredScribbledBombs.size).toBe(0);
      expect(component.selectedBombScribbles.size).toBe(0);
    });

    it('should prevent unmarking a confirmed bomb when clicked', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const index = component.boardCells.findIndex(cell => cell.key === '3-2');
      const allCells = compiled.querySelectorAll<HTMLElement>('.board-cell');
      const bombCell = allCells.item(index);
      component.isEndOfTurn = true;
      component.scoredScribbledBombs.add('3-2');

      // Act
      bombCell!.click();
      fixture.detectChanges();

      // Assert
      expect(component.isEndOfTurn).toBe(true);
      expect(component.scoredScribbledBombs).toContain('3-2');
      expect(component.selectedBombScribbles.size).toBe(0);
    });

    it('should prevent marking a cell without a bomb when clicked', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const index = component.boardCells.findIndex(cell => cell.key === '1-3');
      const allCells = compiled.querySelectorAll<HTMLElement>('.board-cell');
      const cell = allCells.item(index);
      component.isEndOfTurn = true;

      // Act
      cell!.click();
      fixture.detectChanges();

      // Assert
      expect(component.isEndOfTurn).toBe(true);
      expect(component.selectedBombScribbles.size).toBe(0);
      expect(component.scoredScribbledBombs.size).toBe(0);
      expect(component.selectedCells.size).toBe(0);
    });

    it('should commit scores and advance to the next player after the end-of-turn phase', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');
      component.isEndOfTurn = true;
      component.selectedBombScribbles.add('3-2');
      component.newlyCrossedCells.add('1-3');

      // Act
      finishTurnButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component.isEndOfTurn).toBe(false);

      // Pending state is cleared after committing the score.
      expect(component.selectedBombScribbles.size).toBe(0);
      expect(component.newlyCrossedCells.size).toBe(0);

      expect(component.scoredCrossedCells).toContain('1-3');
      expect(component.scoredScribbledBombs).toContain('3-2');
      expect(component.totalBombScore).toBe(-2);
      expect(component.currentPlayerIndex).toBe(1);
      expect(component.currentRound).toBe(1);
    });

    it('should advance to the next round after the last player finishes their turn', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');
      component.isEndOfTurn = true;
      component.currentPlayerIndex = 1;
      component.currentRound = 1;

      // Act
      finishTurnButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component.isEndOfTurn).toBe(false);
      expect(component.currentPlayerIndex).toBe(0);
      expect(component.currentRound).toBe(2);
    });

    it('should skip the end-of-turn phase when no bombs are available', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');
      const allBombCells = component.boardCells.filter(cell => cell.symbol === 'bomb');

      // All bombs have already been crossed in previous turns.
      allBombCells.forEach(cell => component.scoredCrossedCells.add(cell.key));
      component.selectedCells.add('1-3');

      expect(component.hasAvailableBombs).toBe(false);

      // Act
      finishTurnButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component.selectedCells.size).toBe(0);
      expect(component.newlyCrossedCells.size).toBe(0);
      expect(component.scoredCrossedCells).toContain('1-3');
      expect(component.selectedBombScribbles.size).toBe(0);
      expect(component.scoredScribbledBombs.size).toBe(0);
      expect(component.isEndOfTurn).toBe(false);
      expect(component.currentPlayerIndex).toBe(1);
      expect(component.currentRound).toBe(1);
      expect(component.hasAvailableBombs).toBe(false);
    });

    it('should prevent a second turn action while the action lock is active', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');
      component.selectedCells.add('1-3');

      // Act
      finishTurnButton!.click();
      fixture.detectChanges();
      finishTurnButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component.isEndOfTurn).toBe(true);
      expect(component.currentPlayerIndex).toBe(0);
      expect(component.isButtonLockoutActive()).toBe(true);
    });

    it('should release the turn action lock after 1000 ms', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');
      component.selectedCells.add('1-3');
      vi.useFakeTimers();

      finishTurnButton!.click();
      fixture.detectChanges();

      expect(component.isEndOfTurn).toBe(true);
      expect(component.currentPlayerIndex).toBe(0);
      expect(component.isButtonLockoutActive()).toBe(true);

      vi.advanceTimersByTime(999);

      expect(component.isEndOfTurn).toBe(true);
      expect(component.currentPlayerIndex).toBe(0);
      expect(component.isButtonLockoutActive()).toBe(true);

      // Act
      vi.advanceTimersByTime(1);

      // Assert
      expect(component.isButtonLockoutActive()).toBe(false);
    });


    /*===============
    Scoring logic
    =================*/

    it('should only score confirmed crossed gems', () => {
      // Arrange
      const threeGemCells = component.boardCells
        .filter(cell => cell.symbol === 'gem')
        .slice(0, 3);

      threeGemCells.slice(0, 2).forEach(cell => {
        component.scoredCrossedCells.add(cell.key);
      });

      component.selectedCells.add(threeGemCells[2].key);

      // Assert
      expect(component.scoredGems.length).toBe(2);
      expect(component.totalGemScore).toBe(6);
    });

    it('should correctly score mixed gem colors', () => {
      // Arrange
      const gemCells = component.boardCells
        .filter(cell => cell.symbol === 'gem')
        .slice(0, 4);

      // Configure gems worth 1, 2 and 3 points.
      gemCells[0].color = 'purple';
      gemCells[1].color = 'green';
      gemCells[2].color = 'blue';

      gemCells.slice(0, 3).forEach(cell => {
        component.scoredCrossedCells.add(cell.key);
      });

      component.selectedCells.add(gemCells[3].key);

      // Assert
      expect(component.scoredGems.length).toBe(3);
      expect(component.totalGemScore).toBe(6);
    });

    it('should only score confirmed scribbled bombs', () => {
      // Arrange
      const threeBombCells = component.boardCells
        .filter(cell => cell.symbol === 'bomb')
        .slice(0, 3);

      threeBombCells.slice(0, 2).forEach(cell => {
        component.scoredScribbledBombs.add(cell.key);
      });

      // The third bomb is pending and must not contribute to the score.
      component.selectedBombScribbles.add(threeBombCells[2].key);

      // Assert
      expect(component.scoredScribbledBombs.size).toBe(2);
      expect(component.totalBombScore).toBe(-4);
    });

    it('should only score a completed puzzle set', () => {
      // Arrange
      const allPuzzleCells = component.boardCells
        .filter(cell => cell.symbol === 'puzzle');

      component.scoredCrossedCells.add(allPuzzleCells[0].key);

      // Assert
      expect(component.completedPuzzleSets.length).toBe(0);
      expect(component.totalPuzzleSetScore).toBe(0);

      // Arrange 2
      component.selectedCells.add(allPuzzleCells[1].key);

      // Assert 2
      expect(component.completedPuzzleSets.length).toBe(0);
      expect(component.totalPuzzleSetScore).toBe(0);

      // Arrange 3
      component.scoredCrossedCells.add(allPuzzleCells[1].key);
      component.selectedCells.clear();

      // Assert 3
      expect(component.completedPuzzleSets.length).toBe(1);
      expect(component.totalPuzzleSetScore).toBe(10);
    });

    it('should only award points for completed rows', () => {
      // Arrange
      const row2 = component.boardCells.filter(cell => cell.row === 2);

      row2.slice(0, -1).forEach(cell => {
        component.scoredCrossedCells.add(cell.key);
      });

      // Assert
      expect(component.completedRows).toEqual([]);
      expect(component.totalRowScore).toBe(0);

      // Arrange 2
      const lastCell = row2.at(-1);
      component.scoredCrossedCells.add(lastCell!.key);

      // Assert 2
      expect(component.completedRows.map(row => row.row)).toEqual([2]);
      expect(component.totalRowScore).toBe(10);
      expect(component.rowScoreCalculation).toEqual(['1 × 10']);

      // Arrange 3
      const row4 = component.boardCells
        .filter(cell => cell.row === 4 && cell.symbol !== 'cross');

      row4.forEach(cell => {
        component.scoredCrossedCells.add(cell.key);
      });

      // Assert 3
      expect(component.completedRows.map(row => row.row)).toEqual([2, 4]);
      expect(component.totalRowScore).toBe(20);
      expect(component.rowScoreCalculation).toEqual(['2 × 10']);
    });

    it('should correctly award and combine column scores', () => {
      // Arrange
      const column3 = component.boardCells.filter(cell => cell.column === 3);

      column3.slice(0, -1).forEach(cell => {
        component.scoredCrossedCells.add(cell.key);
      });

      // Assert
      expect(component.completedColumns).toEqual([]);
      expect(component.totalColumnScore).toBe(0);
      expect(component.columnScoreCalculation).toEqual([]);

      // Arrange 2
      const lastCell = column3.at(-1);
      component.scoredCrossedCells.add(lastCell!.key);

      // Assert 2
      expect(component.completedColumns.map(column => column.column)).toEqual([3]);
      expect(component.totalColumnScore).toBe(5);
      expect(component.columnScoreCalculation).toEqual(['1 × 5']);

      // Arrange 3
      const column4 = component.boardCells.filter(cell => cell.column === 4);

      column4.forEach(cell => {
        component.scoredCrossedCells.add(cell.key);
      });

      // Assert 3
      expect(component.completedColumns.map(column => column.column)).toEqual([3, 4]);
      expect(component.totalColumnScore).toBe(15);
      expect(component.columnScoreCalculation).toEqual(['1 × 10', '1 × 5']);

      // Arrange 4
      const column5 = component.boardCells
        .filter(cell => cell.column === 5 && cell.symbol !== 'cross');

      column5.forEach(cell => {
        component.scoredCrossedCells.add(cell.key);
      });

      // Assert 4
      expect(component.completedColumns.map(column => column.column)).toEqual([3, 4, 5]);
      expect(component.totalColumnScore).toBe(20);
      expect(component.columnScoreCalculation).toEqual(['1 × 10', '2 × 5']);
    });

    it('should correctly combine all Level 1 scoring mechanisms', () => {
      // Arrange
      const row4 = component.boardCells
        .filter(cell => cell.row === 4 && cell.symbol !== 'cross');

      row4.forEach(cell => {
        component.scoredCrossedCells.add(cell.key);
      });

      const column5 = component.boardCells
        .filter(cell => cell.column === 5 && cell.symbol !== 'cross');

      column5.forEach(cell => {
        component.scoredCrossedCells.add(cell.key);
      });

      const allGemCells = component.boardCells
        .filter(cell => cell.symbol === 'gem');

      component.scoredCrossedCells.add(allGemCells[0].key);

      const allBombCells = component.boardCells
        .filter(cell => cell.symbol === 'bomb');

      component.scoredScribbledBombs.add(allBombCells[0].key);

      component.boardCells
        .filter(cell => cell.symbol === 'puzzle')
        .forEach(cell => {
          component.scoredCrossedCells.add(cell.key);
        });

      // Assert
      expect(component.totalScore).toBe(29);
    });


    /*====
      Undo
    ======*/
    it('should restore the previous board state when undoing the main phase', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLButtonElement>('.finish-turn-button');
      const undoButton = compiled.querySelector<HTMLButtonElement>('.undo-button');

      component.selectedCells.add('1-3');

      vi.useFakeTimers();

      finishTurnButton!.click();
      fixture.detectChanges();

      vi.advanceTimersByTime(1000);
      fixture.detectChanges();

      expect(undoButton!.disabled).toBe(false);

      // Act
      undoButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component.selectedCells).toEqual(new Set(['1-3']));
      expect(component.newlyCrossedCells.size).toBe(0);
      expect(component.selectedBombScribbles.size).toBe(0);
      expect(component.scoredCrossedCells.size).toBe(0);
      expect(component.scoredScribbledBombs.size).toBe(0);
      expect(component.isEndOfTurn).toBe(false);
      expect(component.gameFinished).toBe(false);
      expect(component.currentPlayerIndex).toBe(0);
      expect(component.currentRound).toBe(1);
      expect(component.isUndoActionBlocked).toBe(true);
    });

    it('should restore the previous game state when undoing the end-of-turn phase', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLButtonElement>('.finish-turn-button');
      const undoButton = compiled.querySelector<HTMLButtonElement>('.undo-button');

      component.newlyCrossedCells.add('1-3');
      component.selectedBombScribbles.add('3-2');
      component.isEndOfTurn = true;

      vi.useFakeTimers();

      finishTurnButton!.click();
      fixture.detectChanges();

      vi.advanceTimersByTime(1000);
      fixture.detectChanges();

      expect(undoButton!.disabled).toBe(false);

      // Act
      undoButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component.selectedCells.size).toBe(0);
      expect(component.newlyCrossedCells).toEqual(new Set(['1-3']));
      expect(component.selectedBombScribbles).toEqual(new Set(['3-2']));
      expect(component.scoredCrossedCells.size).toBe(0);
      expect(component.scoredScribbledBombs.size).toBe(0);
      expect(component.isEndOfTurn).toBe(true);
      expect(component.gameFinished).toBe(false);
      expect(component.currentPlayerIndex).toBe(0);
      expect(component.currentRound).toBe(1);
      expect(component.isUndoActionBlocked).toBe(true);
    });

    /*===============
      Game completion
    =================*/

    it('should finish the game after the last player completes the final round', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');
      component.currentPlayerIndex = 1;
      component.currentRound = component.totalRounds;
      component.gameFinished = false;
      component.isEndOfTurn = true;
      finishTurnButton!.click();
      fixture.detectChanges();


      // Assert
      expect(component.gameFinished).toBe(true);
      expect(component.isEndOfTurn).toBe(false);
      expect(component.currentPlayerIndex).toBe(1);
      expect(component.currentRound).toBe(component.totalRounds);
      expect(compiled.querySelector('.game-over-popup')).not.toBeNull();
    });

    it('should allow undoing the final action after game completion', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');

      component.newlyCrossedCells.add('1-3');
      component.selectedBombScribbles.add('3-2');
      component.currentPlayerIndex = 1;
      component.currentRound = component.totalRounds;
      component.gameFinished = false;
      component.isEndOfTurn = true;

      vi.useFakeTimers();

      finishTurnButton!.click();
      fixture.detectChanges();

      vi.advanceTimersByTime(1000);
      fixture.detectChanges();

      // Act
      const undoButton = compiled.querySelector<HTMLElement>('.game-over-actions .undo-button');
      undoButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component.selectedCells.size).toBe(0);
      expect(component.newlyCrossedCells).toContain('1-3');
      expect(component.selectedBombScribbles).toContain('3-2');
      expect(component.scoredCrossedCells.size).toBe(0);
      expect(component.scoredScribbledBombs.size).toBe(0);
      expect(component.isEndOfTurn).toBe(true);
      expect(component.gameFinished).toBe(false);
      expect(component.currentPlayerIndex).toBe(1);
      expect(component.currentRound).toBe(component.totalRounds);
      expect(compiled.querySelector('.game-over-popup')).toBeNull();
      expect(component.isUndoActionBlocked).toBe(true);
    });

    /*===============
      Restarting Game
    =================*/


    it('should reset the game while preserving the starting player', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');

      component.gameFinished = false;
      component.scoredCrossedCells.add('1-3');
      component.scoredScribbledBombs.add('3-2');
      component.isEndOfTurn = true;
      component.currentPlayerIndex = 1;
      component.currentRound = component.totalRounds;
      component.startingPlayerIndex = 1;

      vi.useFakeTimers();

      finishTurnButton!.click();
      fixture.detectChanges();

      vi.advanceTimersByTime(1000);
      fixture.detectChanges();

      expect(component.isUndoActionBlocked).toBe(false);

      // Act
      const restartButton = compiled.querySelector<HTMLElement>('.restart-button');
      restartButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component.selectedCells.size).toBe(0);
      expect(component.newlyCrossedCells.size).toBe(0);
      expect(component.selectedBombScribbles.size).toBe(0);
      expect(component.scoredCrossedCells.size).toBe(0);
      expect(component.scoredScribbledBombs.size).toBe(0);
      expect(component.isEndOfTurn).toBe(false);
      expect(component.gameFinished).toBe(false);
      expect(component.currentPlayerIndex).toBe(0);
      expect(component.currentRound).toBe(1);
      expect(component.startingPlayerIndex).toBe(1);
      expect(component.restartStartingPlayerIndex).toBe(1);
      expect(compiled.querySelector('.game-over-popup')).toBeNull();
      expect(component.totalScore).toBe(0);
      expect(component.isUndoActionBlocked).toBe(true);
    });

    it('should restart the game with a different starting player', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');

      component.gameFinished = false;
      component.scoredCrossedCells.add('1-3');
      component.scoredScribbledBombs.add('3-2');
      component.isEndOfTurn = true;
      component.currentPlayerIndex = 1;
      component.currentRound = component.totalRounds;
      component.startingPlayerIndex = 0;

      vi.useFakeTimers();

      finishTurnButton!.click();
      fixture.detectChanges();

      vi.advanceTimersByTime(1000);
      fixture.detectChanges();

      expect(component.gameFinished).toBe(true);
      expect(component.isUndoActionBlocked).toBe(false);
      expect(component.restartStartingPlayerIndex).toBe(0);

      // Act
      const select = compiled.querySelector<HTMLSelectElement>('#startingPlayer');
      select!.selectedIndex = 1;
      select!.dispatchEvent(new Event('change'));
      fixture.detectChanges();

      expect(component.restartStartingPlayerIndex).toBe(1);

      const restartButtons = compiled.querySelectorAll<HTMLButtonElement>(
        '.game-over-actions .restart-button'
      );

      const restartButton = restartButtons[1];
      restartButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component.currentPlayerName).toBe(component.playerNames[1]);
      expect(component.selectedCells.size).toBe(0);
      expect(component.newlyCrossedCells.size).toBe(0);
      expect(component.selectedBombScribbles.size).toBe(0);
      expect(component.scoredCrossedCells.size).toBe(0);
      expect(component.scoredScribbledBombs.size).toBe(0);
      expect(component.isEndOfTurn).toBe(false);
      expect(component.gameFinished).toBe(false);
      expect(component.currentPlayerIndex).toBe(0);
      expect(component.currentRound).toBe(1);
      expect(component.startingPlayerIndex).toBe(1);
      expect(component.restartStartingPlayerIndex).toBe(1);
      expect(compiled.querySelector('.game-over-popup')).toBeNull();
      expect(component.totalScore).toBe(0);
      expect(component.isUndoActionBlocked).toBe(true);
    });
  });

  describe('Level 2', () => {
    beforeEach(async () => {
      await setupGame('2');
    });


    it('should load the correct level configuration', () => {
      expect(component.gemColors).toEqual(['blue', 'green']);
      expect(component.puzzleSetScoring.length).toBe(2);

      expect(
        component.columnScoring.map(({ column, points }) => ({ column, points }))
      ).toEqual([
        { column: 3, points: 10 },
        { column: 4, points: 10 },
        { column: 5, points: 10 },
        { column: 6, points: 10 }
      ]);
    });

    it('should award points for partial rows when all required cells are completed', () => {
      // Arrange
      const row1Cells = component.boardCells.filter(cell => cell.row === 1);

      row1Cells.slice(0, 5).forEach(cell => {
        component.scoredCrossedCells.add(cell.key);
      });

      // Assert
      expect(component.completedRows).toEqual([]);
      expect(component.totalRowScore).toBe(0);

      // Arrange 2
      const lastCell = row1Cells.at(5);
      component.scoredCrossedCells.add(lastCell!.key);

      // Assert 2
      expect(component.completedRows.map(row => row.row)).toEqual([1]);
      expect(component.totalRowScore).toBe(5);
      expect(component.rowScoreCalculation).toEqual(['1 × 5']);
    });

    it('should score puzzle sets independently', () => {
      // Arrange
      const allBluePuzzleCells = component.boardCells.filter(
        cell => cell.symbol === 'puzzle' && cell.color === 'blue'
      );

      const allGreenPuzzleCells = component.boardCells.filter(
        cell => cell.symbol === 'puzzle' && cell.color === 'green'
      );

      component.scoredCrossedCells.add(allBluePuzzleCells[0].key);
      component.scoredCrossedCells.add(allGreenPuzzleCells[0].key);

      // Assert
      expect(component.completedPuzzleSets.length).toBe(0);
      expect(component.totalPuzzleSetScore).toBe(0);

      // Arrange 2
      component.scoredCrossedCells.add(allBluePuzzleCells[1].key);

      // Assert 2
      expect(component.completedPuzzleSets.map(set => set.color)).toEqual(['blue']);
      expect(component.totalPuzzleSetScore).toBe(10);

      // Arrange 3
      component.scoredCrossedCells.add(allGreenPuzzleCells[1].key);

      // Assert 3
      expect(component.completedPuzzleSets.map(set => set.color)).toEqual(['blue', 'green']);
      expect(component.totalPuzzleSetScore).toBe(20);
    });

    it('should prevent selection of a locked cell', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const index = component.boardCells.findIndex(cell => cell.symbol === 'lock');

      expect(index).toBeGreaterThanOrEqual(0);

      const allCells = compiled.querySelectorAll<HTMLElement>('.board-cell');
      const lockCell = allCells.item(index);

      // Act
      lockCell.click();

      // Assert
      expect(lockCell.classList.contains('locked')).toBe(true);
      expect(component.selectedCells.size).toBe(0);
    });

    it('should visually unlock a lock when its matching key is committed', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLButtonElement>('.finish-turn-button');

      const index = component.boardCells.findIndex(cell => cell.symbol === 'lock');
      expect(index).toBeGreaterThanOrEqual(0);

      const allCells = compiled.querySelectorAll<HTMLElement>('.board-cell');
      const lockCell = allCells.item(index);

      const keyCell = component.boardCells.find(
        cell => cell.symbol === 'key' &&
          cell.color === component.boardCells[index].color
      );

      expect(keyCell).toBeDefined();
      component.selectedCells.add(keyCell!.key);

      expect(lockCell.classList.contains('locked')).toBe(true);

      vi.useFakeTimers();

      // Finish the main phase.
      finishTurnButton!.click();
      fixture.detectChanges();

      // A newly crossed key must not unlock the lock yet.
      expect(component.newlyCrossedCells).toContain(keyCell!.key);
      expect(lockCell.classList.contains('locked')).toBe(true);

      vi.advanceTimersByTime(1000);
      fixture.detectChanges();

      // Act: finish the end-of-turn phase and commit the key.
      finishTurnButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component.scoredCrossedCells).toContain(keyCell!.key);
      expect(lockCell.classList.contains('locked')).toBe(false);
    });

    it('should allow selection of a lock when its matching key is committed', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const index = component.boardCells.findIndex(cell => cell.symbol === 'lock');

      expect(index).toBeGreaterThanOrEqual(0);

      const allCells = compiled.querySelectorAll<HTMLElement>('.board-cell');
      const lockCell = allCells.item(index);

      const keyCell = component.boardCells.find(
        cell => cell.symbol === 'key' &&
          cell.color === component.boardCells[index].color
      );

      expect(keyCell).toBeDefined();
      component.scoredCrossedCells.add(keyCell!.key);

      // Act
      lockCell.click();
      fixture.detectChanges();

      // Assert
      expect(lockCell.classList.contains('locked')).toBe(false);
      expect(component.selectedCells).toContain(component.boardCells[index].key);
    });

    it('should prevent selection of a lock when its matching key is only selected', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const index = component.boardCells.findIndex(cell => cell.symbol === 'lock');

      expect(index).toBeGreaterThanOrEqual(0);

      const allCells = compiled.querySelectorAll<HTMLElement>('.board-cell');
      const lockCell = allCells.item(index);

      const keyCell = component.boardCells.find(
        cell => cell.symbol === 'key' &&
          cell.color === component.boardCells[index].color
      );

      expect(keyCell).toBeDefined();
      component.selectedCells.add(keyCell!.key);

      // Act
      lockCell.click();
      fixture.detectChanges();

      // Assert
      expect(component.selectedCells).not.toContain(component.boardCells[index].key);
    });

    it('should prevent selection of a lock when a different colored key is committed', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const index = component.boardCells.findIndex(cell => cell.symbol === 'lock');

      expect(index).toBeGreaterThanOrEqual(0);

      const allCells = compiled.querySelectorAll<HTMLElement>('.board-cell');
      const lockCell = allCells.item(index);

      const keyCell = component.boardCells.find(
        cell => cell.symbol === 'key' &&
          cell.color !== component.boardCells[index].color
      );

      expect(keyCell).toBeDefined();
      component.scoredCrossedCells.add(keyCell!.key);

      // Act
      lockCell.click();
      fixture.detectChanges();

      // Assert
      expect(component.selectedCells).not.toContain(component.boardCells[index].key);
    });

    it('should not count crossed keys and locks as puzzle pieces', () => {
      // Arrange
      const lockCell = component.boardCells.find(cell => cell.symbol === 'lock');

      expect(lockCell).toBeDefined();
      component.scoredCrossedCells.add(lockCell!.key);

      const keyCell = component.boardCells.find(
        cell => cell.symbol === 'key' && cell.color === lockCell?.color
      );

      expect(keyCell).toBeDefined();
      component.scoredCrossedCells.add(keyCell!.key);

      const color = keyCell!.color;
      expect(color).toBeDefined();

      // Assert
      expect(component['scoredPuzzleCellCountByColor'](color!)).toBe(0);
      expect(component.totalPuzzleSetScore).toBe(0);
    });

    it('should lock a cell again when committing its matching key is undone', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLButtonElement>('.finish-turn-button');
      const undoButton = compiled.querySelector<HTMLButtonElement>('.undo-button');

      const index = component.boardCells.findIndex(cell => cell.symbol === 'lock');
      expect(index).toBeGreaterThanOrEqual(0);

      const allCells = compiled.querySelectorAll<HTMLElement>('.board-cell');
      const lockCell = allCells.item(index);

      const keyCell = component.boardCells.find(
        cell => cell.symbol === 'key' &&
          cell.color === component.boardCells[index].color
      );

      expect(keyCell).toBeDefined();
      component.selectedCells.add(keyCell!.key);

      vi.useFakeTimers();

      // Finish the main phase.
      finishTurnButton!.click();
      fixture.detectChanges();

      vi.advanceTimersByTime(1000);
      fixture.detectChanges();

      // Finish the end-of-turn phase, committing the key.
      finishTurnButton!.click();
      fixture.detectChanges();

      expect(lockCell.classList.contains('locked')).toBe(false);

      vi.advanceTimersByTime(1000);
      fixture.detectChanges();

      expect(undoButton!.disabled).toBe(false);

      // Act
      undoButton!.click();
      fixture.detectChanges();

      // Assert: Undo restores the uncommitted key crossing.
      expect(component.newlyCrossedCells).toContain(keyCell!.key);
      expect(component.scoredCrossedCells).not.toContain(keyCell!.key);
      expect(component.selectedCells.size).toBe(0);
      expect(component.isEndOfTurn).toBe(true);
      expect(lockCell.classList.contains('locked')).toBe(true);
    });

    it('should lock cells again when restarting the game', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLButtonElement>('.finish-turn-button');

      const lockCell = component.boardCells.find(cell => cell.symbol === 'lock');
      const keyCell = component.boardCells.find(
        cell => cell.symbol === 'key' && cell.color === lockCell?.color
      );

      expect(keyCell).toBeDefined();

      const color = keyCell!.color;
      expect(color).toBeDefined();

      component.scoredCrossedCells.add(keyCell!.key);
      component.gameFinished = false;
      component.isEndOfTurn = true;
      component.currentPlayerIndex = 1;
      component.currentRound = component.totalRounds;
      component.startingPlayerIndex = 1;

      vi.useFakeTimers();

      finishTurnButton!.click();
      fixture.detectChanges();

      vi.advanceTimersByTime(1000);
      fixture.detectChanges();

      expect(component.isUndoActionBlocked).toBe(false);
      expect(component['isLockUnlocked'](color!)).toBe(true);

      // Act
      const restartButton = compiled.querySelector<HTMLButtonElement>('.restart-button');
      restartButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component['isLockUnlocked'](color!)).toBe(false);
    });
  });

  describe('Score panel', () => {
    it.each([
      {
        hiddenSymbol: 'row-arrow',
        visibleSymbol: 'column-arrow',
        modifyConfig: (config: LevelConfig): LevelConfig => ({
          ...config,
          rowScoring: []
        })
      },
      {
        hiddenSymbol: 'column-arrow',
        visibleSymbol: 'row-arrow',
        modifyConfig: (config: LevelConfig): LevelConfig => ({
          ...config,
          columnScoring: []
        })
      },
      {
        hiddenSymbol: 'bomb',
        visibleSymbol: 'row-arrow',
        modifyConfig: (config: LevelConfig): LevelConfig => ({
          ...config,

          // Replace bombs with regular dice cells,
          // preserving their die values and positions.
          boardRows: config.boardRows.map(row =>
            row.map(cell =>
              cell?.symbol === 'bomb'
                ? { dieValue: cell.dieValue }
                : cell
            )
          )
        })
      }
    ])('should hide $hiddenSymbol when unavailable',
      async ({ modifyConfig, hiddenSymbol, visibleSymbol }) => {
        // Arrange
        const originalConfig = LEVEL_CONFIGS['1'];

        LEVEL_CONFIGS['1'] = modifyConfig(originalConfig);

        // Act
        try {
          await setupGame('1');
        } finally {
          // Always restore the original configuration,
          // even if component initialization fails.
          LEVEL_CONFIGS['1'] = originalConfig;
        }

        const compiled = fixture.nativeElement as HTMLElement;

        // Assert
        expect(compiled.querySelector<HTMLElement>(
          `.score-panel app-cell-symbol[type="${hiddenSymbol}"]`
        )).toBeNull();

        expect(compiled.querySelector<HTMLElement>(
          `.score-panel app-cell-symbol[type="${visibleSymbol}"]`
        )).not.toBeNull();
      }
    );
  });
});
