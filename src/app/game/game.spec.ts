import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Game } from './game';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { describe, beforeEach, it, expect, vi, afterEach, test, assert } from 'vitest';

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
      component.crossedCells.add('1-3');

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
      component.scribbledBombs.add('3-2');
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
    it('should cross selected cells and enter bomb check mode when finishing a turn', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');
      component.selectedCells.add('1-3');

      // Act
      finishTurnButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component.selectedCells.size).toBe(0);
      expect(component.crossedCells).toContain('1-3');
      expect(component.isBombCheckMode).toBe(true);
    });

    it('should show a confirmation popup when finishing an empty turn', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');

      // Act
      finishTurnButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component.isBombCheckMode).toBe(false);
      expect(component.showEmptyTurnConfirmation).toBe(true);
    });

    it('should close popup and not enter bombcheckingmode when cancel is clicked', () => {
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
      expect(component.isBombCheckMode).toBe(false);
      expect(component.showEmptyTurnConfirmation).toBe(false);
    });

    it('should close popup and enter bombcheckingmode when confirmed', () => {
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
      expect(component.isBombCheckMode).toBe(true);
      expect(component.showEmptyTurnConfirmation).toBe(false);
      expect(component.crossedCells.size).toBe(0);
    });


    it('should scribble bomb cell when clicked in bomb checking mode', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const index = component.boardCells.findIndex(cell => cell.key === '3-2');
      const allCells = compiled.querySelectorAll<HTMLElement>('.board-cell');
      const bombCell = allCells.item(index);
      component.isBombCheckMode = true;

      // Act
      bombCell!.click();
      fixture.detectChanges();

      // Assert
      expect(component.isBombCheckMode).toBe(true);
      expect(component.scoredScribbledBombs.size).toBe(0);
      expect(component.scribbledBombs).toContain('3-2');
    });

    it('should unmark an unconfirmed bomb when clicked again', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const index = component.boardCells.findIndex(cell => cell.key === '3-2');
      const allCells = compiled.querySelectorAll<HTMLElement>('.board-cell');
      const bombCell = allCells.item(index);
      component.isBombCheckMode = true;
      component.scribbledBombs.add('3-2');

      // Act
      bombCell!.click();
      fixture.detectChanges();

      // Assert
      expect(component.isBombCheckMode).toBe(true);
      expect(component.scoredScribbledBombs.size).toBe(0);
      expect(component.scribbledBombs.size).toBe(0);
    });

    it('should prevent unmarking a confirmed bomb when clicked', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const index = component.boardCells.findIndex(cell => cell.key === '3-2');
      const allCells = compiled.querySelectorAll<HTMLElement>('.board-cell');
      const bombCell = allCells.item(index);
      component.isBombCheckMode = true;
      component.scoredScribbledBombs.add('3-2');
      component.scribbledBombs.add('3-2');

      // Act
      bombCell!.click();
      fixture.detectChanges();

      // Assert
      expect(component.isBombCheckMode).toBe(true);
      expect(component.scoredScribbledBombs).toContain('3-2');
      expect(component.scribbledBombs).toContain('3-2');
    });

    it('should prevent marking a cell without a bomb when clicked', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const index = component.boardCells.findIndex(cell => cell.key === '1-3');
      const allCells = compiled.querySelectorAll<HTMLElement>('.board-cell');
      const cell = allCells.item(index);
      component.isBombCheckMode = true;

      // Act
      cell!.click();
      fixture.detectChanges();

      // Assert
      expect(component.isBombCheckMode).toBe(true);
      expect(component.scribbledBombs.size).toBe(0);
      expect(component.scoredScribbledBombs.size).toBe(0);
      expect(component.selectedCells.size).toBe(0);
    });

    it('should confirm scores and advance to the next player after bomb check', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');
      component.isBombCheckMode = true;
      component.scribbledBombs.add('3-2');
      component.crossedCells.add('1-3');

      // Act
      finishTurnButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component.isBombCheckMode).toBe(false);
      expect(component.scribbledBombs).toContain('3-2');
      expect(component.crossedCells).toContain('1-3');
      expect(component.scoredCrossedCells).toContain('1-3');
      expect(component.scoredScribbledBombs).toContain('3-2');
      expect(component.scribbledBombScore).toBe(-2);
      expect(component.currentPlayerIndex).toBe(1);
      expect(component.currentRound).toBe(1);
    });

    it('should advance to the next round after the last player finishes their turn', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');
      component.isBombCheckMode = true;
      component.currentPlayerIndex = 1;
      component.currentRound = 1;

      // Act
      finishTurnButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component.isBombCheckMode).toBe(false);
      expect(component.currentPlayerIndex).toBe(0);
      expect(component.currentRound).toBe(2);
    });


    it('should skip bomb check when no bombs are available', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');
      const allBombCells = component.boardCells.filter(cell => cell.symbol === 'bomb');

      allBombCells.forEach(cell => component.crossedCells.add(cell.key));
      component.selectedCells.add('1-3');
      expect(component.hasAvailableBombs).toBe(false);

      // Act
      finishTurnButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component.selectedCells.size).toBe(0);
      expect(component.crossedCells).toContain('1-3');
      expect(component.scoredCrossedCells).toContain('1-3');
      expect(component.scribbledBombs.size).toBe(0);
      expect(component.scoredScribbledBombs.size).toBe(0);
      expect(component.isBombCheckMode).toBe(false);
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
      expect(component.isBombCheckMode).toBe(true);
      expect(component.currentPlayerIndex).toBe(0);
      expect(component.isTurnActionLocked()).toBe(true)
    });

    it('should release the turn action lock after 500 ms', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');
      component.selectedCells.add('1-3');
      vi.useFakeTimers()
      finishTurnButton!.click();
      fixture.detectChanges();

      expect(component.isBombCheckMode).toBe(true);
      expect(component.currentPlayerIndex).toBe(0);
      expect(component.isTurnActionLocked()).toBe(true)

      vi.advanceTimersByTime(499)

      expect(component.isBombCheckMode).toBe(true);
      expect(component.currentPlayerIndex).toBe(0);
      expect(component.isTurnActionLocked()).toBe(true)

      // Act
      vi.advanceTimersByTime(1);

      // Assert
      expect(component.isTurnActionLocked()).toBe(false);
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
        component.crossedCells.add(cell.key);
        component.scoredCrossedCells.add(cell.key);
      });

      component.selectedCells.add(threeGemCells[2].key);

      //Assert
      expect(component.gemCount).toBe(2);
      expect(component.gemScore).toBe(6);
    })

    it('should correctly score mixed gem types', () => {
      // Arrange
      const gemCells = component.boardCells
        .filter(cell => cell.symbol === 'gem')
        .slice(0, 4);

      gemCells[0].gem = 1;
      gemCells[1].gem = 2;
      gemCells[2].gem = 3;
      gemCells[3].gem = 3;

      gemCells.slice(0, 3).forEach(cell => {
        component.crossedCells.add(cell.key);
        component.scoredCrossedCells.add(cell.key);
      });

      component.selectedCells.add(gemCells[3].key);

      // Assert
      expect(component.gemCount).toBe(3);
      expect(component.gemScore).toBe(6);
    });

    it('should only score confirmed scribbled bombs', () => {
      // Arrange
      const threeBombCells = component.boardCells.filter(cell => cell.symbol === 'bomb').slice(0, 3);
      threeBombCells.slice(0, 2).forEach(cell => component.scoredScribbledBombs.add(cell.key));

      threeBombCells.forEach(cell => component.scribbledBombs.add(cell.key));

      // Assert
      expect(component.scribbledBombCount).toBe(2);
      expect(component.scribbledBombScore).toBe(-4);
    });

    it('should only score a completed puzzle pair', () => {
      // Arrange
      const allPuzzleCells = component.boardCells.filter(cell => cell.symbol === 'puzzle')
      component.crossedCells.add(allPuzzleCells[0].key);
      component.scoredCrossedCells.add(allPuzzleCells[0].key);

      // Assert
      expect(component.completedPuzzleSets.length).toBe(0);
      expect(component.puzzleScore).toBe(0);

      // Arrange 2
      component.selectedCells.add(allPuzzleCells[1].key);

      // Assert 2
      expect(component.completedPuzzleSets.length).toBe(0);
      expect(component.puzzleScore).toBe(0);

      // Arrange 3
      component.crossedCells.add(allPuzzleCells[1].key);
      component.scoredCrossedCells.add(allPuzzleCells[1].key);
      component.selectedCells.clear();

      // Assert 3
      expect(component.completedPuzzleSets.length).toBe(1);
      expect(component.puzzleScore).toBe(10);
    });

    it('should only award bonuses for completed rows', () => {
      // Arrange
      const row2 = component.boardCells.filter(cell => cell.row === 2);
      row2.slice(0, -1).forEach(cell => {
        component.scoredCrossedCells.add(cell.key);
        component.crossedCells.add(cell.key);
      });

      // Assert
      expect(component.completedRows).toEqual([]);
      expect(component.rowBonus).toBe(0);

      // Arrange 1
      const lastCell = row2.at(-1);
      component.scoredCrossedCells.add(lastCell!.key);
      component.crossedCells.add(lastCell!.key);

      // Assert 2
      expect(component.completedRows.map(bonus => bonus.row)).toEqual([2]);
      expect(component.rowBonus).toBe(10);
      expect(component.rowBonusCalculation).toBe('1 × 10');

      // Arrange 3
      const row4 = component.boardCells.filter(cell => cell.row === 4 && cell.symbol !== 'cross');
      row4.forEach(cell => {
        component.scoredCrossedCells.add(cell.key);
        component.crossedCells.add(cell.key);
      });

      // Assert 3
      expect(component.completedRows.map(bonus => bonus.row)).toEqual([2, 4]);
      expect(component.rowBonus).toBe(20);
      expect(component.rowBonusCalculation).toBe('2 × 10');
    });

    it('should correctly award and combine column bonuses', () => {
      //  Arrange
      const column3 = component.boardCells.filter(cell => cell.column === 3);
      column3.slice(0, -1).forEach(cell => {
        component.scoredCrossedCells.add(cell.key);
        component.crossedCells.add(cell.key);
      });

      // Assert
      expect(component.completedColumns).toEqual([]);
      expect(component.columnBonus).toBe(0);
      expect(component.columnBonusCalculation).toBe('0');

      // Arrange 2
      const lastCell = column3.at(-1);
      component.scoredCrossedCells.add(lastCell!.key);
      component.crossedCells.add(lastCell!.key);

      // Assert 2
      expect(component.completedColumns).toEqual([3]);
      expect(component.columnBonus).toBe(5);
      expect(component.columnBonusCalculation).toBe('1 × 5');

      // Arrange 3
      const column4 = component.boardCells.filter(cell => cell.column === 4);
      column4.forEach(cell => {
        component.scoredCrossedCells.add(cell.key);
        component.crossedCells.add(cell.key);
      });

      // Assert 3
      expect(component.completedColumns).toEqual([3, 4]);
      expect(component.columnBonus).toBe(15);
      expect(component.columnBonusCalculation).toBe('1 × 10 + 1 × 5');

      // Arrange 4
      const column5 = component.boardCells.filter(cell => cell.column === 5 && cell.symbol !== 'cross');
      column5.forEach(cell => {
        component.scoredCrossedCells.add(cell.key);
        component.crossedCells.add(cell.key);
      });

      //Assert 4
      expect(component.completedColumns).toEqual([3, 4, 5]);
      expect(component.columnBonus).toBe(20);
      expect(component.columnBonusCalculation).toBe('1 × 10 + 2 × 5');
    });

    it('should correctly combine all scoring mechanisms', () => {
      // Arrange
      const row4 = component.boardCells.filter(cell => cell.row === 4 && cell.symbol !== 'cross');
      row4.forEach(cell => {
        component.scoredCrossedCells.add(cell.key);
        component.crossedCells.add(cell.key);
      });

      const column5 = component.boardCells.filter(cell => cell.column === 5 && cell.symbol !== 'cross');
      column5.forEach(cell => {
        component.scoredCrossedCells.add(cell.key);
        component.crossedCells.add(cell.key);
      });

      const allGemCells = component.boardCells
        .filter(cell => cell.symbol === 'gem')
      component.scoredCrossedCells.add(allGemCells[0].key);
      component.crossedCells.add(allGemCells[0].key);

      const allBombCells = component.boardCells.filter(cell => cell.symbol === 'bomb');
      component.scribbledBombs.add(allBombCells[0].key);
      component.scoredScribbledBombs.add(allBombCells[0].key);

      component.boardCells.filter(cell => cell.symbol === 'puzzle').forEach(cell => {
        component.crossedCells.add(cell.key);
        component.scoredCrossedCells.add(cell.key);
      });

      // Assert
      expect(component.totalScore).toBe(29);
    });

    /*====
      Undo 
    ======*/
    it('should restore the previous board state when undoing a finished turn', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');
      const undoButton = compiled.querySelector<HTMLElement>('.undo-button');
      component.selectedCells.add('1-3');
      vi.useFakeTimers()
      finishTurnButton!.click();
      fixture.detectChanges();
      vi.advanceTimersByTime(500);
      fixture.detectChanges();
      undoButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component.selectedCells).toContain('1-3');
      expect(component.selectedCells.size).toBe(1);
      expect(component.crossedCells.size).toBe(0);
      expect(component.scribbledBombs.size).toBe(0);
      expect(component.scoredCrossedCells.size).toBe(0);
      expect(component.scoredScribbledBombs.size).toBe(0);
      expect(component.isBombCheckMode).toBe(false);
      expect(component.gameFinished).toBe(false);
      expect(component.currentPlayerIndex).toBe(0);
      expect(component.currentRound).toBe(1);
      expect(component.canUndo).toBe(false);
    });

    it('should restore the previous game state when undoing a bomb check', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');
      const undoButton = compiled.querySelector<HTMLElement>('.undo-button');
      component.crossedCells.add('1-3');
      component.scribbledBombs.add('3-2');
      component.isBombCheckMode = true;
      vi.useFakeTimers()
      finishTurnButton!.click();
      fixture.detectChanges();
      vi.advanceTimersByTime(500);
      fixture.detectChanges();
      undoButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component.selectedCells.size).toBe(0);
      expect(component.crossedCells).toContain('1-3')
      expect(component.scribbledBombs).toContain('3-2');
      expect(component.scoredCrossedCells.size).toBe(0);
      expect(component.scoredScribbledBombs.size).toBe(0);
      expect(component.isBombCheckMode).toBe(true);
      expect(component.gameFinished).toBe(false);
      expect(component.currentPlayerIndex).toBe(0);
      expect(component.currentRound).toBe(1);
      expect(component.canUndo).toBe(false);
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
      component.isBombCheckMode = true;
      finishTurnButton!.click();
      fixture.detectChanges();


      // Assert
      expect(component.gameFinished).toBe(true);
      expect(component.isBombCheckMode).toBe(false);
      expect(component.currentPlayerIndex).toBe(1);
      expect(component.currentRound).toBe(component.totalRounds);
      expect(compiled.querySelector('.game-over-popup')).not.toBeNull();
    });

    it('should allow undoing the final action after game completion', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');

      component.crossedCells.add('1-3');
      component.scribbledBombs.add('3-2');
      component.currentPlayerIndex = 1;
      component.currentRound = component.totalRounds;
      component.gameFinished = false;
      component.isBombCheckMode = true;
      vi.useFakeTimers();
      finishTurnButton!.click();
      fixture.detectChanges();
      vi.advanceTimersByTime(500);
      fixture.detectChanges();

      // Act 
      const undoButton = compiled.querySelector<HTMLElement>('.game-over-actions .undo-button');
      undoButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component.selectedCells.size).toBe(0);
      expect(component.crossedCells).toContain('1-3');
      expect(component.scribbledBombs).toContain('3-2');
      expect(component.scoredCrossedCells.size).toBe(0);
      expect(component.scoredScribbledBombs.size).toBe(0);
      expect(component.isBombCheckMode).toBe(true);
      expect(component.gameFinished).toBe(false);
      expect(component.currentPlayerIndex).toBe(1);
      expect(component.currentRound).toBe(component.totalRounds);
      expect(compiled.querySelector('.game-over-popup')).toBeNull();
      expect(component.canUndo).toBe(false);
    });

    /*===============
      Restarting Game
    =================*/
    it('should reset the game while preserving the starting player', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');
      component.gameFinished = false;
      component.crossedCells.add('1-3');
      component.scoredCrossedCells.add('1-3');
      component.scribbledBombs.add('3-2');
      component.scoredScribbledBombs.add('3-2');
      component.isBombCheckMode = true;
      component.currentPlayerIndex = 1;
      component.currentRound = component.totalRounds;
      component.startingPlayerIndex = 1;

      vi.useFakeTimers();
      finishTurnButton!.click();
      fixture.detectChanges();
      vi.advanceTimersByTime(500);
      fixture.detectChanges();

      expect(component.canUndo).toBe(true);

      // Act
      const restartButton = compiled.querySelector<HTMLElement>('.restart-button');
      restartButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component.selectedCells.size).toBe(0);
      expect(component.crossedCells.size).toBe(0);
      expect(component.scribbledBombs.size).toBe(0);
      expect(component.scoredCrossedCells.size).toBe(0);
      expect(component.scoredScribbledBombs.size).toBe(0);
      expect(component.isBombCheckMode).toBe(false);
      expect(component.gameFinished).toBe(false);
      expect(component.currentPlayerIndex).toBe(0);
      expect(component.currentRound).toBe(1);
      expect(component.startingPlayerIndex).toBe(1);
      expect(component.restartStartingPlayerIndex).toBe(1);
      expect(compiled.querySelector('.game-over-popup')).toBeNull();
      expect(component.totalScore).toBe(0);
      expect(component.canUndo).toBe(false);
    });

    it('should restart the game with a different starting player', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');
      component.gameFinished = false;
      component.crossedCells.add('1-3');
      component.scoredCrossedCells.add('1-3');
      component.scribbledBombs.add('3-2');
      component.scoredScribbledBombs.add('3-2');
      component.isBombCheckMode = true;
      component.currentPlayerIndex = 1;
      component.currentRound = component.totalRounds;
      component.startingPlayerIndex = 0;

      vi.useFakeTimers();
      finishTurnButton!.click();
      fixture.detectChanges();
      vi.advanceTimersByTime(500);
      fixture.detectChanges();

      expect(component.gameFinished).toBe(true);
      expect(component.canUndo).toBe(true);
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
      expect(component.crossedCells.size).toBe(0);
      expect(component.scribbledBombs.size).toBe(0);
      expect(component.scoredCrossedCells.size).toBe(0);
      expect(component.scoredScribbledBombs.size).toBe(0);
      expect(component.isBombCheckMode).toBe(false);
      expect(component.gameFinished).toBe(false);
      expect(component.currentPlayerIndex).toBe(0);
      expect(component.currentRound).toBe(1);
      expect(component.startingPlayerIndex).toBe(1);
      expect(component.restartStartingPlayerIndex).toBe(1);
      expect(compiled.querySelector('.game-over-popup')).toBeNull();
      expect(component.totalScore).toBe(0);
      expect(component.canUndo).toBe(false);
    });
  });

  describe('Level 2', () => {
    beforeEach(async () => {
      await setupGame('2');
    });

    it('should load the correct level configuration', () => {
      expect(component.gemTypes).toEqual([2, 3]);
      expect(component.puzzleSets.length).toBe(2);
      expect(component.columnBonuses).toEqual({
        3: 10,
        4: 10,
        5: 10,
        6: 10,
      });
    });

    it('should award a row bonus vor partial rows, when all required cells are completed', () => {
      // Arrange
      const row1Cells = component.boardCells.filter(cell => cell.row === 1);
      row1Cells.slice(0, 5).forEach(cell => {
        component.scoredCrossedCells.add(cell.key);
        component.crossedCells.add(cell.key);
      });

      // Assert
      expect(component.completedRows).toEqual([]);
      expect(component.rowBonus).toBe(0);

      // Arrange 1
      const lastCell = row1Cells.at(5);
      component.scoredCrossedCells.add(lastCell!.key);
      component.crossedCells.add(lastCell!.key);

      // Assert 2
      expect(component.completedRows.map(bonus => bonus.row)).toEqual([1]);
      expect(component.rowBonus).toBe(5);
      expect(component.rowBonusCalculation).toBe('1 × 5');
    });

    it('should score puzzle sets independently', () => {
      // Arrange
      const allBluePuzzleCells = component.boardCells.filter(cell => cell.symbol === 'puzzle' && cell.color === 'blue')
      const allGreenPuzzleCells = component.boardCells.filter(cell => cell.symbol === 'puzzle' && cell.color === 'green')
      component.crossedCells.add(allBluePuzzleCells[0].key);
      component.scoredCrossedCells.add(allBluePuzzleCells[0].key);
      component.crossedCells.add(allGreenPuzzleCells[0].key);
      component.scoredCrossedCells.add(allGreenPuzzleCells[0].key);


      // Assert
      expect(component.completedPuzzleSets.length).toBe(0);
      expect(component.puzzleScore).toBe(0);

      // Arrange 2
      component.crossedCells.add(allBluePuzzleCells[1].key);
      component.scoredCrossedCells.add(allBluePuzzleCells[1].key);

      // Assert 2
      expect(component.completedPuzzleSets.map(set => set.color)).toEqual(['blue']);
      expect(component.puzzleScore).toBe(10);

      // Arrange 3
      component.crossedCells.add(allGreenPuzzleCells[1].key);
      component.scoredCrossedCells.add(allGreenPuzzleCells[1].key);

      // Assert 3
      expect(component.completedPuzzleSets.map(set => set.color)).toEqual(['blue', 'green']);
      expect(component.puzzleScore).toBe(20);
    });

    it('should prevent selection of a locked cell', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const index = component.boardCells.findIndex(cell => cell.symbol === 'lock');
      expect(index).toBeGreaterThanOrEqual(0);
      const allCells = compiled.querySelectorAll<HTMLElement>('.board-cell');
      const lockCell = allCells.item(index);


      // Act      
      lockCell!.click();

      // Assert
      expect(lockCell.classList.contains('locked')).toBe(true);
      expect(component.selectedCells.size).toBe(0);
    });

    it('should visually unlock a lock when its matching key is crossed', () => {
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');

      const index = component.boardCells.findIndex(cell => cell.symbol === 'lock');
      expect(index).toBeGreaterThanOrEqual(0);
      const allCells = compiled.querySelectorAll<HTMLElement>('.board-cell');
      const lockCell = allCells.item(index);

      const keyCell = component.boardCells.find(cell => cell.symbol === 'key' && cell.color === component.boardCells[index].color);
      expect(keyCell).toBeDefined();
      component.selectedCells.add(keyCell!.key);

      expect(lockCell.classList.contains('locked')).toBe(true);

      // Act
      finishTurnButton!.click();
      fixture.detectChanges();

      // Assert
      expect(lockCell.classList.contains('locked')).toBe(false);
    });

    it('should allow selection of a lock when its matching key is crossed', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const index = component.boardCells.findIndex(cell => cell.symbol === 'lock');
      expect(index).toBeGreaterThanOrEqual(0);
      const allCells = compiled.querySelectorAll<HTMLElement>('.board-cell');
      const lockCell = allCells.item(index);
      const keyCell = component.boardCells.find(cell => cell.symbol === 'key' && cell.color === component.boardCells[index].color);
      expect(keyCell).toBeDefined();
      component.crossedCells.add(keyCell!.key);

      // Act
      lockCell!.click();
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
      const keyCell = component.boardCells.find(cell => cell.symbol === 'key' && cell.color === component.boardCells[index].color);
      expect(keyCell).toBeDefined();
      component.selectedCells.add(keyCell!.key);

      // Act      
      lockCell!.click();
      fixture.detectChanges();

      // Assert
      expect(component.selectedCells).not.toContain(component.boardCells[index].key);
    });


    it('should prevent selection of a lock when a different colored key is crossed', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const index = component.boardCells.findIndex(cell => cell.symbol === 'lock');
      expect(index).toBeGreaterThanOrEqual(0);
      const allCells = compiled.querySelectorAll<HTMLElement>('.board-cell');
      const lockCell = allCells.item(index);
      const keyCell = component.boardCells.find(cell => cell.symbol === 'key' && cell.color !== component.boardCells[index].color);
      expect(keyCell).toBeDefined();
      component.crossedCells.add(keyCell!.key);

      // Act      
      lockCell!.click();
      fixture.detectChanges();

      // Assert
      expect(component.selectedCells).not.toContain(component.boardCells[index].key);
    });

    it('should not count crossed keys and locks as puzzle pieces', () => {
      // Arrange
      const lockCell = component.boardCells.find(cell => cell.symbol === 'lock');
      expect(lockCell).toBeDefined();
      component.crossedCells.add(lockCell!.key);
      component.scoredCrossedCells.add(lockCell!.key);
      const keyCell = component.boardCells.find(cell => cell.symbol === 'key' && cell.color === lockCell?.color);
      expect(keyCell).toBeDefined();
      component.crossedCells.add(keyCell!.key);
      component.scoredCrossedCells.add(keyCell!.key);
      const color = keyCell!.color;
      expect(color).toBeDefined();

      // Assert
      expect(component['puzzleCountByColor'](color!)).toBe(0);
      expect(component.puzzleScore).toBe(0);
    });

    it('should lock a cell again when crossing its matching key is undone', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');
      const undoButton = compiled.querySelector<HTMLElement>('.undo-button');
      const index = component.boardCells.findIndex(cell => cell.symbol === 'lock');
      expect(index).toBeGreaterThanOrEqual(0);
      const allCells = compiled.querySelectorAll<HTMLElement>('.board-cell');
      const lockCell = allCells.item(index);
      const keyCell = component.boardCells.find(cell => cell.symbol === 'key' && cell.color === component.boardCells[index].color);
      expect(keyCell).toBeDefined();
      component.selectedCells.add(keyCell!.key);

      // Act
      vi.useFakeTimers()
      finishTurnButton!.click();
      fixture.detectChanges();
      vi.advanceTimersByTime(500);
      fixture.detectChanges();
      undoButton!.click();
      fixture.detectChanges();
      lockCell.click();


      // Assert
      expect(component.selectedCells).not.toContain(component.boardCells[index].key);
      expect(component.selectedCells).toContain(keyCell!.key);
      expect(component.crossedCells).not.toContain(keyCell!.key);
      expect(component.isBombCheckMode).toBe(false);
    });

    it('should lock cells again when restarting the game', () => {
      // Arrange
      const compiled = fixture.nativeElement as HTMLElement;
      const finishTurnButton = compiled.querySelector<HTMLElement>('.finish-turn-button');
      const lockCell = component.boardCells.find(cell => cell.symbol === 'lock');
      const keyCell = component.boardCells.find(cell => cell.symbol === 'key' && cell.color === lockCell?.color);
      expect(keyCell).toBeDefined();
      const color = keyCell!.color;
      expect(color).toBeDefined();

      component.crossedCells.add(keyCell!.key);
      component.scoredCrossedCells.add(keyCell!.key);
      component.gameFinished = false;
      component.isBombCheckMode = true;
      component.currentPlayerIndex = 1;
      component.currentRound = component.totalRounds;
      component.startingPlayerIndex = 1;

      vi.useFakeTimers();
      finishTurnButton!.click();
      fixture.detectChanges();
      vi.advanceTimersByTime(500);
      fixture.detectChanges();
      expect(component.canUndo).toBe(true);
      expect(component['isLockUnlocked'](color!)).toBe(true);


      // Act
      const restartButton = compiled.querySelector<HTMLElement>('.restart-button');
      restartButton!.click();
      fixture.detectChanges();

      // Assert
      expect(component['isLockUnlocked'](color!)).toBe(false);
    });
  });

  describe('Score panel', () => {
    afterEach(() => {
      vi.restoreAllMocks();
    });

    it.each([
      {
        getter: 'hasRowBonuses',
        hiddenSymbol: 'row-arrow',
        visibleSymbol: 'column-arrow'
      },
      {
        getter: 'hasColumnBonuses',
        hiddenSymbol: 'column-arrow',
        visibleSymbol: 'row-arrow'
      },
      {
        getter: 'hasBombs',
        hiddenSymbol: 'bomb',
        visibleSymbol: 'row-arrow'
      }
    ] as const)
      ('should hide $hiddenSymbol when unavailable',
        async ({ getter, hiddenSymbol, visibleSymbol }) => {
          // Arrange
          vi.spyOn(Game.prototype, getter, 'get')
            .mockReturnValue(false);
          // Act
          await setupGame('1');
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