export interface GameSnapshot {
    selectedCells: Set<string>;
    crossedCells: Set<string>;
    scribbledBombs: Set<string>;
    scoredCrossedCells: Set<string>;
    scoredScribbledBombs: Set<string>;
    isEndOfTurn: boolean;
    gameFinished: boolean;
    currentPlayerIndex: number;
    currentRound: number;
}

export interface SavedGame {
    gameId: string;
    playerNames: string[];
    startingPlayerIndex: number;
    gameState: GameSnapshot;
    undoSnapshot: GameSnapshot | null;
}

export interface StoredGameSnapshot {
    selectedCells: string[];
    crossedCells: string[];
    scribbledBombs: string[];
    scoredCrossedCells: string[];
    scoredScribbledBombs: string[];
    isEndOfTurn: boolean;
    gameFinished: boolean;
    currentPlayerIndex: number;
    currentRound: number;
}

export interface StoredGame {
    gameId: string;
    playerNames: string[];
    startingPlayerIndex: number;
    gameState: StoredGameSnapshot;
    undoSnapshot: StoredGameSnapshot | null;
}