import { FlagScoring } from './../models/board.model';
import {
  BoardCell,
  RowScoring,
  ColumnScoring,
  PuzzleSetScoring,
  LevelConfig,
  SquareScoring
} from '../models/board.model';

const boardRows: (BoardCell | null)[][] = [
  [
    { dieValue: 1, symbol: 'flag', color: 'purple' },
    { dieValue: 3 },
    { dieValue: 2 },
    { dieValue: 1 },
    { dieValue: 3 },
    { dieValue: 5 },
    { dieValue: 3 },
    { dieValue: 2 },
    { dieValue: 6, symbol: 'puzzle', color: 'blue' },
  ],
  [
    null,
    { symbol: 'volcano' },
    { dieValue: 4 },
    { dieValue: 5, symbol: 'gem', color: 'coral' },
    { dieValue: 2, symbol: 'gem', color: 'coral' },
    { dieValue: 6, symbol: 'gem', color: 'coral' },
    { dieValue: 5 },
    { symbol: 'volcano' },
    { dieValue: 1 },
  ],
  [
    { dieValue: 4 },
    { dieValue: 6, symbol: 'gem', color: 'coral' },
    { dieValue: 2 },
    { dieValue: 3 },
    { dieValue: 6 },
    { dieValue: 5 },
    { dieValue: 1 },
    { dieValue: 3, symbol: 'gem', color: 'coral' },
    { dieValue: 5 },

  ],
  [
    { dieValue: 6 },
    { dieValue: 3, symbol: 'gem', color: 'coral' },
    { dieValue: 1 },
    { symbol: 'cross' },
    { dieValue: 2 },
    { dieValue: 4 },
    { dieValue: 5 },
    { dieValue: 2, symbol: 'gem', color: 'coral' },
    { dieValue: 2 },
  ],
  [
    { dieValue: 4 },
    { dieValue: 1, symbol: 'gem', color: 'coral' },
    { dieValue: 3 },
    { dieValue: 4 },
    { dieValue: 5 },
    { symbol: 'cross' },
    { dieValue: 6 },
    { dieValue: 3, symbol: 'gem', color: 'coral' },
    { dieValue: 1 }
  ],
  [
    { dieValue: 5 },
    { dieValue: 6, symbol: 'gem', color: 'coral' },
    { dieValue: 2 },
    { dieValue: 6 },
    { dieValue: 1 },
    { dieValue: 3 },
    { dieValue: 4 },
    { dieValue: 1, symbol: 'gem', color: 'coral' },
    { dieValue: 5 },
  ],
  [
    { dieValue: 2 },
    { symbol: 'volcano' },
    { dieValue: 1 },
    { dieValue: 3, symbol: 'gem', color: 'coral' },
    { dieValue: 4, symbol: 'gem', color: 'coral' },
    { dieValue: 5, symbol: 'gem', color: 'coral' },
    { dieValue: 6 },
    { symbol: 'volcano' },
    null
  ],
  [
    { dieValue: 4, symbol: 'puzzle', color: 'blue' },
    { dieValue: 3 },
    { dieValue: 4 },
    { dieValue: 2 },
    { dieValue: 6 },
    { dieValue: 1 },
    { dieValue: 2 },
    { dieValue: 4 },
    { dieValue: 5, symbol: 'flag', color: 'green' },
  ]
];

const rowScoring: RowScoring[] = [
  { row: 3, points: 15 },
  { row: 4, points: 15 },
  { row: 5, points: 15 },
  { row: 6, points: 15 },
];

const columnScoring: ColumnScoring[] = [
  { column: 1, points: 10, arrowPositionRow: 2, rows: [3, 4, 5, 6, 7, 8], arrowDirection: 'down' },
  { column: 3, points: 15 },
  { column: 4, points: 10 },
  { column: 5, points: 10 },
  { column: 6, points: 10 },
  { column: 7, points: 15 },
  { column: 9, points: 10, arrowPositionRow: 7, rows: [1, 2, 3, 4, 5, 6] },

];

const puzzleSetScoring: PuzzleSetScoring[] = [
  { color: 'blue', points: 20 }
];

export const flagScoring: FlagScoring = {
  1: 15,
  2: 12,
  3: 9,
  4: 6
};

export const level7Config: LevelConfig = {
  boardRows,
  rowScoring,
  columnScoring,
  puzzleSetScoring,
  flagScoring
};

