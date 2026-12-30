import { TestBed } from '@angular/core/testing';
import { vi, describe, beforeEach, it, expect, afterEach } from 'vitest';

import { GameStorage } from '../game-storage';
import { SavedGame } from './models/game-state.model';


describe('GameStorage', () => {
  let service: GameStorage;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(GameStorage);

    // Keep tests independent of previously saved games.
    service.clearSavedGame();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return null when no saved game exists', () => {
    expect(service.loadGame()).toBeNull();
  });

  /* =========================
     Save and restore
     ========================= */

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

  it('should restore assigned flag positions', () => {
    // Arrange
    const game = createFirstTurnGame();

    game.gameId = '3';
    game.gameState = {
      ...game.gameState,
      selectedCells: new Set(),
      scoredCrossedCells: new Set(['1-9']),
      flagPositionsByColor: { blue: 2 },
      currentPlayerIndex: 1
    };

    // Act
    const saved = service.saveGame(game);
    const loadedGame = service.loadGame();

    // Assert
    expect(saved).toBe(true);
    expect(loadedGame).toEqual(game);
  });

  it('should restore an open end-of-turn popup', () => {
    // Arrange
    const game = createFirstTurnGame();

    game.gameId = '3';

    // The flag has been crossed, but its position
    // has not yet been assigned or committed.
    game.gameState = {
      ...game.gameState,
      selectedCells: new Set(),
      newlyCrossedCells: new Set(['1-9']),
      isEndOfTurn: true,
      showEndOfTurnPopup: true
    };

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

  /* =========================
     Saved game validation
     ========================= */

  it('should return null when the saved game has an unknown level ID', () => {
    // Arrange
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
    {
      playerCount: 5,
      playerNames: [
        'player 1',
        'player 2',
        'player 3',
        'player 4',
        'player 5'
      ]
    }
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

  /* =========================
     Snapshot validation
     ========================= */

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

  /* =========================
     Flag validation
     ========================= */

  it.each([
    { scenario: 'an unknown color', value: { red: 1 } },
    { scenario: 'a position below the minimum', value: { blue: 0 } },
    { scenario: 'a position above the maximum', value: { blue: 5 } },
    { scenario: 'a non-integer position', value: { blue: 1.5 } },
    { scenario: 'a string position', value: { blue: '1' } },
    { scenario: 'a null position', value: { blue: null } },
    { scenario: 'a null record', value: null },
    { scenario: 'an array instead of a record', value: [] },
    { scenario: 'a string instead of a record', value: 'blue' },
    { scenario: 'a missing record', value: undefined }
  ])('should return null when flagPositionsByColor contains $scenario', ({ value }) => {
    // Arrange
    const game = createMidGame();
    game.gameId = '3';

    expect(service.saveGame(game)).toBe(true);

    // Modify the stored JSON directly to simulate corrupted
    // data that does not conform to the TypeScript model.
    const storedGame = JSON.parse(
      localStorage.getItem(service['storageKey'])!
    );

    storedGame.gameState.flagPositionsByColor = value;

    // JSON.stringify omits undefined object properties,
    // allowing us to test a missing property as well.
    localStorage.setItem(
      service['storageKey'],
      JSON.stringify(storedGame)
    );

    // Act
    const loadedGame = service.loadGame();

    // Assert
    expect(loadedGame).toBeNull();
  });

  /* =========================
     Popup state validation
     ========================= */

  it.each([
    { scenario: 'a string', value: 'true' },
    { scenario: 'a number', value: 1 },
    { scenario: 'null', value: null },
    { scenario: 'missing', value: undefined }
  ])('should return null when showEndOfTurnPopup is $scenario', ({ value }) => {
    // Arrange
    const game = createMidGame();
    expect(service.saveGame(game)).toBe(true);

    // Bypass serialization to test the runtime validation
    // of invalid or missing popup state.
    const storedGame = JSON.parse(
      localStorage.getItem(service['storageKey'])!
    );

    storedGame.gameState.showEndOfTurnPopup = value;

    localStorage.setItem(
      service['storageKey'],
      JSON.stringify(storedGame)
    );

    // Act
    const loadedGame = service.loadGame();

    // Assert
    expect(loadedGame).toBeNull();
  });

  /* =========================
     Storage error handling
     ========================= */

  it('should return null when the JSON is corrupted', () => {
    // Arrange
    localStorage.setItem(service['storageKey'], '{"gameId": "1",');
    const errorSpy = vi.spyOn(console, 'error')
      .mockImplementation(() => { });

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
      newlyCrossedCells: new Set(),
      selectedBombScribbles: new Set(),
      scoredCrossedCells: new Set(['2-1', '2-2']),
      scoredScribbledBombs: new Set(['3-2', '3-8']),
      flagPositionsByColor: {},
      isEndOfTurn: false,
      showEndOfTurnPopup: false,
      gameFinished: false,
      currentPlayerIndex: 1,
      currentRound: 3
    },
    undoSnapshot: {
      selectedCells: new Set(),
      newlyCrossedCells: new Set(),
      selectedBombScribbles: new Set(['3-8']),
      scoredCrossedCells: new Set(['2-1', '2-2']),
      scoredScribbledBombs: new Set(['3-2']),
      flagPositionsByColor: {},
      isEndOfTurn: true,
      showEndOfTurnPopup: false,
      gameFinished: false,
      currentPlayerIndex: 0,
      currentRound: 3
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
      newlyCrossedCells: new Set(),
      selectedBombScribbles: new Set(),
      scoredCrossedCells: new Set(),
      scoredScribbledBombs: new Set(),
      flagPositionsByColor: {},
      isEndOfTurn: false,
      showEndOfTurnPopup: false,
      gameFinished: false,
      currentPlayerIndex: 0,
      currentRound: 1
    },
    undoSnapshot: null
  };
}
});
