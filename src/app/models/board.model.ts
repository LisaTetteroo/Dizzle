/* =========================
   Symbol and die types
   ========================= */

export type ConfigurableSymbol = 'gem'
  | 'puzzle'
  | 'key'
  | 'lock'
  | 'flag';

export type FixedSymbol = 'bomb'
  | 'rocket'
  | 'poop'
  | 'planet'
  | 'cross'
  | 'volcano';

export type CellSymbol = ConfigurableSymbol | FixedSymbol;

export const SYMBOL_COLORS = ['blue', 'green', 'purple', 'yellow', 'coral', 'pink'] as const;

export type SymbolColor = typeof SYMBOL_COLORS[number];

export type DieValue = 1 | 2 | 3 | 4 | 5 | 6;

/* =========================
   Board cell types
   ========================= */

export interface RegularDieCell {
  symbol?: never;
  dieValue: DieValue;
  color?: never;
}

export interface ConfigurableSymbolDieCell {
  symbol: ConfigurableSymbol;
  dieValue: DieValue;
  color: SymbolColor
}

export interface FixedSymbolDieCell {
  symbol: Exclude<FixedSymbol, FixedSymbolCell['symbol']>;
  dieValue: DieValue;
  color?: never;
}

export interface FixedSymbolCell {
  symbol: 'planet' | 'cross' | 'volcano';
  dieValue?: never;
  color?: never;
}

// For future expansion
export interface ConfigurableSymbolCell {
  symbol: never;
  dieValue?: never;
  color: SymbolColor;
}

export type BoardCell = RegularDieCell
  | ConfigurableSymbolCell
  | ConfigurableSymbolDieCell
  | FixedSymbolCell
  | FixedSymbolDieCell;

export type PositionedBoardCell = BoardCell & {
  row: number;
  column: number;
  key: string;
};

/* =========================
   Scoring types
   ========================= */

export type GemScoring = Record<SymbolColor, number>;

export const FLAG_POSITIONS = [1, 2, 3, 4] as const;

export type FlagPosition = typeof FLAG_POSITIONS[number];

export type FlagScoring = Record<FlagPosition, number>;

export interface RowScoring {
  row: number;
  points: number;
  columns?: number[];
  arrowPositionColumn?: number;
  arrowDirection?: 'left' | 'right';
}

export interface ColumnScoring {
  column: number;
  points: number;
  rows?: number[];
  arrowPositionRow?: number;
  arrowDirection?: 'up' | 'down';
}

export interface SquareScoring {
  cellkeys: string[];
  points: number;
}

export interface PuzzleSetScoring {
  color: SymbolColor;
  points: number;
}

/* =========================
   Level configuration
   ========================= */

export interface LevelConfig {
  boardRows: (BoardCell | null)[][];
  columnScoring?: ColumnScoring[];
  rowScoring?: RowScoring[];
  squareScoring?: SquareScoring[];
  puzzleSetScoring?: PuzzleSetScoring[];
  gemScoring?: GemScoring;
  flagScoring?: FlagScoring;
}
