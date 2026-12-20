import { TestBed } from '@angular/core/testing';
import { vi, describe, beforeEach, it, expect, afterEach } from 'vitest';

import { GameStorage } from './game-storage';
import { SavedGame } from './models/game-state.model';

describe('GameStorage', () => {
  let service: GameStorage;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GameStorage);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return null when no saved game exists', () => {
    // Arrange
    service.clearSavedGame();

    // Assert
    expect(service.loadGame()).toBeNull();
  });

  it.each([
    { scenario: 'during the first turn', createGame: createFirstTurnGame },
    { scenario: 'mid-game', createGame: createMidGame }
  ])('should restore a saved game $scenario', ({ createGame }) => {
    // Arrange
    const game = createGame();

    // Act
    const saved = service.saveGame(game);
    const loadedGame = service.loadGame();

    // Assert
    expect(saved).toBe(true);
    expect(loadedGame).toEqual(game);
  });

  it('should remove a previously saved game', () => {
    // Arrange
    const game = createMidGame();
    const saved = service.saveGame(game);
    expect(saved).toBe(true);

    // Act
    const isCleared = service.clearSavedGame();

    // Assert
    expect(isCleared).toBe(true);
    expect(service.loadGame()).toBeNull();
  });

  it('should return null when the saved game has an unknown level ID', () => {
    // Arange
    const game = {
      ...createMidGame(),
      gameId: '999'
    };

    // Act
    const saved = service.saveGame(game);
    expect(saved).toBe(true);
    const loadedGame = service.loadGame();

    // Assert
    expect(loadedGame).toBeNull();
  });

  it.each([
    { playerCount: 0, playerNames: [] },
    { playerCount: 5, playerNames: ['player 1', 'player 2', 'player 3', 'player 4', 'player 5'] }
  ])('should return null when the saved game has $playerCount players', ({ playerNames }) => {
    // Arrange
    const game = {
      ...createMidGame(),
      playerNames
    };

    // Act
    const saved = service.saveGame(game);
    expect(saved).toBe(true);
    const loadedGame = service.loadGame();

    // Assert
    expect(loadedGame).toBeNull();
  });

  it.each([
    { scenario: 'below the minimum', startingPlayerIndex: -1 },
    { scenario: 'above the maximum', startingPlayerIndex: 2 },
    { scenario: 'that is not an integer', startingPlayerIndex: 0.5 }
  ])('should return null when the saved game has a startingPlayerIndex $scenario', ({ startingPlayerIndex }) => {
    // Arrange
    const game = {
      ...createMidGame(),
      startingPlayerIndex
    };

    // Act
    const saved = service.saveGame(game);
    expect(saved).toBe(true);
    const loadedGame = service.loadGame();

    // Assert
    expect(loadedGame).toBeNull();
  });

  it.each([
    { scenario: 'below the minimum', currentPlayerIndex: -1 },
    { scenario: 'above the maximum', currentPlayerIndex: 2 },
    { scenario: 'that is not an integer', currentPlayerIndex: 0.5 }
  ])('should return null when the saved game has a currentPlayerIndex $scenario', ({ currentPlayerIndex }) => {
    // Arrange
    const game = createMidGame();

    game.gameState = {
      ...game.gameState,
      currentPlayerIndex
    };

    // Act
    const saved = service.saveGame(game);
    expect(saved).toBe(true);
    const loadedGame = service.loadGame();

    // Assert
    expect(loadedGame).toBeNull();
  });

  it.each([
    { scenario: 'below the minimum', currentRound: 0 },
    { scenario: 'above the maximum', currentRound: 7 },
    { scenario: 'that is not an integer', currentRound: 0.5 }
  ])('should return null when the saved game has a currentRound $scenario', ({ currentRound }) => {
    // Arrange
    const game = createMidGame();

    game.gameState = {
      ...game.gameState,
      currentRound
    };

    // Act
    const saved = service.saveGame(game);
    expect(saved).toBe(true);
    const loadedGame = service.loadGame();

    // Assert
    expect(loadedGame).toBeNull();
  });

  it('should return null when the undo snapshot is invalid', () => {
    // Arrange
    const game = createMidGame();

    game.undoSnapshot = {
      ...game.undoSnapshot!,
      currentRound: 0
    };

    // Act
    const saved = service.saveGame(game);
    expect(saved).toBe(true);
    const loadedGame = service.loadGame();

    // Assert
    expect(loadedGame).toBeNull();
  });

  it('should return null when the JSON is corrupted', () => {
    // Arrange
    localStorage.setItem(service['storageKey'], '{"gameId": "1",');
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => { });

    // Act
    const loadedGame = service.loadGame();

    // Assert
    expect(loadedGame).toBeNull();
    expect(errorSpy).toHaveBeenCalledOnce();
  });

  it('should return false when saving to local storage fails', () => {
    // Arrange
    const game = createMidGame();

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });

    const errorSpy = vi.spyOn(console, 'error')
      .mockImplementation(() => { });

    // Act
    const saved = service.saveGame(game);

    // Assert
    expect(saved).toBe(false);
    expect(errorSpy).toHaveBeenCalledOnce();
  });

  it('should return null when loading from local storage fails', () => {
    // Arrange
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });

    const errorSpy = vi.spyOn(console, 'error')
      .mockImplementation(() => { });

    // Act
    const loadedGame = service.loadGame();

    // Assert
    expect(loadedGame).toBeNull();
    expect(errorSpy).toHaveBeenCalledOnce();
  });

  it('should return false when clearing local storage fails', () => {
    // Arrange
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });

    const errorSpy = vi.spyOn(console, 'error')
      .mockImplementation(() => { });

    // Act
    const cleared = service.clearSavedGame();

    // Assert
    expect(cleared).toBe(false);
    expect(errorSpy).toHaveBeenCalledOnce();
  });

  function createMidGame(): SavedGame {
    return {
      gameId: '1',
      playerNames: ['player 1', 'player 2'],
      startingPlayerIndex: 1,
      gameState: {
        selectedCells: new Set(['1-3', '1-4']),
        crossedCells: new Set(['2-1', '2-2']),
        scribbledBombs: new Set(['3-2', '3-8']),
        scoredCrossedCells: new Set(['2-1', '2-2']),
        scoredScribbledBombs: new Set(['3-2', '3-8']),
        isEndOfTurn: false,
        gameFinished: false,
        currentPlayerIndex: 1,
        currentRound: 3
      },
      undoSnapshot: {
        selectedCells: new Set(),
        crossedCells: new Set(['2-1', '2-2']),
        scribbledBombs: new Set(['3-2', '3-8']),
        scoredCrossedCells: new Set(['2-1', '2-2']),
        scoredScribbledBombs: new Set(['3-2']),
        isEndOfTurn: true,
        gameFinished: false,
        currentPlayerIndex: 0,
        currentRound: 2
      }
    };
  }

  function createFirstTurnGame(): SavedGame {
    return {
      gameId: '1',
      playerNames: ['player 1', 'player 2'],
      startingPlayerIndex: 1,
      gameState: {
        selectedCells: new Set(['1-3', '1-4']),
        crossedCells: new Set(),
        scribbledBombs: new Set(),
        scoredCrossedCells: new Set(),
        scoredScribbledBombs: new Set(),
        isEndOfTurn: false,
        gameFinished: false,
        currentPlayerIndex: 1,
        currentRound: 1
      },
      undoSnapshot: null
    };
  }
});