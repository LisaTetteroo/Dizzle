import { FlagPosition, SymbolColor } from './board.model';

export const TURN_PHASE = ['start', 'main', 'end'] as const;

export type TurnPhase = typeof TURN_PHASE[number];


export interface GameSnapshot {
  // Board state
  selectedCells: Set<string>;
  newlyCrossedCells: Set<string>;
  selectedBombScribbles: Set<string>;
  scoredCrossedCells: Set<string>;
  scoredScribbledBombs: Set<string>;
  flagPositionsByColor: Partial<Record<SymbolColor, FlagPosition>>;

  // Game state
  turnPhase: TurnPhase;
  showEndOfTurnPopup: boolean;
  gameFinished: boolean;

  // Player and round state
  currentPlayerIndex: number;
  currentRound: number;
}

// Derive the storage snapshot from GameSnapshot so both stay in sync.
// Convert Set<string> properties to arrays for JSON storage.
// Preserve all other property types.
export type StoredGameSnapshot = {
  [K in keyof GameSnapshot]:
  GameSnapshot[K] extends Set<string>
  ? string[]
  : GameSnapshot[K];
};

export interface SavedGame<TSnapshot = GameSnapshot> {
  gameId: string;
  playerNames: string[];
  startingPlayerIndex: number;
  gameState: TSnapshot;
  undoSnapshot: TSnapshot | null;
}

export type StoredGame = SavedGame<StoredGameSnapshot>;


