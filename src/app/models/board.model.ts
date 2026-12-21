export type CellSymbol = 'gem' | 'bomb' | 'puzzle' | 'cross' | 'key' | 'lock' | 'rocket' | 'planet' | 'flag';

export type GemType = 1 | 2 | 3;

export type SymbolColor = 'blue' | 'green';

export interface BoardCell {
  value: number;
  symbol?: CellSymbol;
  gem?: GemType;
  color?: SymbolColor;
}

export interface RowBonus {
  row: number;
  points: number;
  columns: Array<number>;
  arrowColumn?: number;
  arrowDirection?: 'left' | 'right';
}

export interface PuzzleSet {
  color: SymbolColor;
  amount: number;
  points: number;
}

export interface LevelConfig {
  boardRows: (BoardCell | null)[][];
  columnBonuses: Record<number, number>;
  rowBonuses: RowBonus[];
  puzzleSets: PuzzleSet[];
  gemTypes: GemType[];
} 