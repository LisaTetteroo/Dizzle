import { FlagPosition, SYMBOL_COLORS } from './models/board.model';
import { Service } from '@angular/core';
import { GameSnapshot, StoredGameSnapshot, SavedGame, StoredGame, TURN_PHASE } from './models/game-state.model';
import { LEVEL_CONFIGS } from './levels/level-registry';
import { getTotalRounds } from './game-rules';

@Service()
export class GameStorage {
  private readonly storageKey = 'dizzle-saved-game';

  private serializeSnapshot(snapshot: GameSnapshot): StoredGameSnapshot {
    return {
      selectedCells: [...snapshot.selectedCells],
      newlyCrossedCells: [...snapshot.newlyCrossedCells],
      selectedBombScribbles: [...snapshot.selectedBombScribbles],
      scoredCrossedCells: [...snapshot.scoredCrossedCells],
      scoredScribbledBombs: [...snapshot.scoredScribbledBombs],
      flagPositionsByColor: { ...snapshot.flagPositionsByColor },
      turnPhase: snapshot.turnPhase,
      showEndOfTurnPopup: snapshot.showEndOfTurnPopup,
      gameFinished: snapshot.gameFinished,
      currentPlayerIndex: snapshot.currentPlayerIndex,
      currentRound: snapshot.currentRound
    };
  }

  private deserializeSnapshot(snapshot: StoredGameSnapshot): GameSnapshot {
    return {
      selectedCells: new Set(snapshot.selectedCells),
      newlyCrossedCells: new Set(snapshot.newlyCrossedCells),
      selectedBombScribbles: new Set(snapshot.selectedBombScribbles),
      scoredCrossedCells: new Set(snapshot.scoredCrossedCells),
      scoredScribbledBombs: new Set(snapshot.scoredScribbledBombs),
      flagPositionsByColor: { ...snapshot.flagPositionsByColor },
      turnPhase: snapshot.turnPhase,
      showEndOfTurnPopup: snapshot.showEndOfTurnPopup,
      gameFinished: snapshot.gameFinished,
      currentPlayerIndex: snapshot.currentPlayerIndex,
      currentRound: snapshot.currentRound
    };
  }

  public saveGame(game: SavedGame): boolean {
    try {
      const storedGame: StoredGame = {
        gameId: game.gameId,
        playerNames: game.playerNames,
        startingPlayerIndex: game.startingPlayerIndex,
        gameState: this.serializeSnapshot(game.gameState),
        undoSnapshot: game.undoSnapshot
          ? this.serializeSnapshot(game.undoSnapshot)
          : null
      };

      localStorage.setItem(this.storageKey, JSON.stringify(storedGame));
      return true;
    } catch (error) {
      console.error('Failed to save game:', error);
      return false;
    }
  }

  public loadGame(): SavedGame | null {
    try {
      const json = localStorage.getItem(this.storageKey);
      if (json === null) {
        return null;
      }

      const storedGame: unknown = JSON.parse(json);
      if (!this.isValidStoredGame(storedGame)) {
        return null;
      }

      return {
        gameId: storedGame.gameId,
        playerNames: storedGame.playerNames,
        startingPlayerIndex: storedGame.startingPlayerIndex,
        gameState: this.deserializeSnapshot(storedGame.gameState),
        undoSnapshot: storedGame.undoSnapshot
          ? this.deserializeSnapshot(storedGame.undoSnapshot)
          : null
      };
    } catch (error) {
      console.error('Failed to load saved game:', error);
      return null;
    }
  }

  public clearSavedGame(): boolean {
    try {
      localStorage.removeItem(this.storageKey);
      return true;
    } catch (error) {
      console.error('Failed to clear saved game:', error);
      return false;
    }
  }

  private isValidStoredGame(data: unknown): data is StoredGame {
    if (!this.isObject(data)) {
      return false;
    }

    if (
      !('gameId' in data) ||
      typeof data[`gameId`] !== 'string' ||
      !Object.hasOwn(LEVEL_CONFIGS, data[`gameId`])
    ) {
      return false;
    }

    if (
      !this.isStringArray(data['playerNames']) ||
      data['playerNames'].length < 1 ||
      data['playerNames'].length > 4
    ) {
      return false;
    }

    const playerCount = data['playerNames'].length;

    if (!this.isValidInteger(data[`startingPlayerIndex`], 0, playerCount - 1)) {
      return false;
    }

    if (!this.isValidStoredSnapshot(data[`gameState`], playerCount)) {
      return false;
    }

    if (
      data[`undoSnapshot`] !== null &&
      !this.isValidStoredSnapshot(data[`undoSnapshot`], playerCount)
    ) {
      return false;
    }

    return true;
  }

  private isValidStoredSnapshot(data: unknown, playerCount: number): data is StoredGameSnapshot {
    if (!this.isObject(data)) {
      return false;
    }

    if (!this.isStringArray(data[`selectedCells`]) ||
      !this.isStringArray(data[`newlyCrossedCells`]) ||
      !this.isStringArray(data[`selectedBombScribbles`]) ||
      !this.isStringArray(data[`scoredCrossedCells`]) ||
      !this.isStringArray(data[`scoredScribbledBombs`])
    ) {
      return false;
    }

    if (typeof data[`gameFinished`] !== 'boolean' ||
      typeof data['showEndOfTurnPopup'] !== 'boolean'
    ) {
      return false;
    }

    if (!TURN_PHASE.some(validPhase => validPhase === data['turnPhase'])) {
      return false;
    }

    if (!this.isObject(data['flagPositionsByColor'])) {
      return false;
    }

    if (!Object.entries(data['flagPositionsByColor'])
      .every(([color, position]) =>
        SYMBOL_COLORS.some(validColor => validColor === color) &&
        this.isValidInteger(position, 1, 4)
      )
    ) {
      return false;
    }

    if (!this.isValidInteger(data[`currentPlayerIndex`], 0, playerCount - 1)) {
      return false;
    }

    if (!this.isValidInteger(data[`currentRound`], 1, getTotalRounds(playerCount))) {
      return false;
    }

    return true;

  }

  private isObject(data: unknown): data is Record<string, unknown> {
    return typeof data === 'object' &&
      data !== null &&
      !Array.isArray(data);
  }

  private isStringArray(data: unknown): data is string[] {
    return Array.isArray(data) &&
      data.every(item => typeof item === 'string');
  }

  private isValidInteger(value: unknown, min: number, max?: number
  ): value is number {
    return typeof value === 'number' &&
      Number.isInteger(value) &&
      value >= min &&
      (max === undefined || value <= max);
  }
}
