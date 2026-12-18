export type CellSymbol = 'gem' | 'bomb' | 'puzzle' | 'cross';

export type GemType = 1 | 2 | 3;

export type PuzzleColor = 'blue' | 'green';

export interface BoardCell {
  value: number;
  symbol?: CellSymbol;
  gem?: GemType;
  puzzle?: PuzzleColor;
}

export interface RowBonus {
  row: number;
  points: number;
  columns: Array<number>;
}

export interface PuzzleSet {
  color: PuzzleColor;
  amount: number;
  points: number;
}