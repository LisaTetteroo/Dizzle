import {
    BoardCell,
    RowScoring,
    ColumnScoring,
    PuzzleSetScoring,
    LevelConfig
} from '../models/board.model';

const boardRows: (BoardCell | null)[][] = [
  [
    { dieValue: 1, symbol: 'puzzle', color: 'green' },
    { dieValue: 2 },
    { dieValue: 3, symbol: 'gem', color: 'blue' },
    { dieValue: 4 },
    { dieValue: 5 },
    { dieValue: 6 },
    null,
    { dieValue: 2, symbol: 'gem', color: 'blue' },
    { dieValue: 3, symbol: 'puzzle', color: 'blue' }
  ],
  [
    { dieValue: 4, symbol: 'bomb' },
    null,
    { dieValue: 6 },
    { dieValue: 1 },
    { dieValue: 2 },
    { dieValue: 3 },
    { dieValue: 5, symbol: 'gem', color: 'green' },
    { dieValue: 4, symbol: 'lock', color: 'green' },
    { dieValue: 6, symbol: 'bomb' }
  ],
  [
    { dieValue: 2, symbol: 'key', color: 'blue' },
    { dieValue: 3 },
    { dieValue: 4 },
    { dieValue: 5 },
    { symbol: 'cross' },
    { dieValue: 1 },
    { dieValue: 2 },
    { dieValue: 3 },
    { dieValue: 4 }
  ],
  [
    { dieValue: 4, symbol: 'gem', color: 'green' },
    null,
    { dieValue: 5 },
    { dieValue: 1 },
    { symbol: 'cross' },
    { dieValue: 3 },
    { dieValue: 6, symbol: 'gem', color: 'green' },
    null,
    null
  ],
  [
    { dieValue: 6, symbol: 'key', color: 'green' },
    { dieValue: 5 },
    { dieValue: 1 },
    { dieValue: 2 },
    { symbol: 'cross' },
    { dieValue: 4 },
    { dieValue: 5 },
    { dieValue: 6 },
    { dieValue: 1 }
  ],
  [
    { dieValue: 2, symbol: 'bomb' },
    null,
    { dieValue: 4 },
    { dieValue: 5 },
    { dieValue: 6 },
    { dieValue: 3 },
    { dieValue: 1, symbol: 'gem', color: 'green' },
    { dieValue: 2, symbol: 'lock', color: 'blue' },
    { dieValue: 3, symbol: 'bomb' }
  ],
  [
    { dieValue: 6, symbol: 'puzzle', color: 'blue' },
    { dieValue: 5 },
    { dieValue: 4, symbol: 'gem', color: 'blue' },
    { dieValue: 3 },
    { dieValue: 1 },
    { dieValue: 2 },
    null,
    { dieValue: 5, symbol: 'gem', color: 'blue' },
    { dieValue: 6, symbol: 'puzzle', color: 'green' }
  ]
];

const rowScoring: RowScoring[] = [
  { row: 1, points: 5, columns: [1, 2, 3, 4, 5, 6] },
  { row: 3, points: 15 },
  { row: 5, points: 15 },
  { row: 7, points: 5, columns: [1, 2, 3, 4, 5, 6] }
];

const columnScoring: ColumnScoring[] = [
  { column: 3, points: 10 },
  { column: 4, points: 10 },
  { column: 5, points: 10 },
  { column: 6, points: 10 },
];

const puzzleSetScoring: PuzzleSetScoring[] = [
  { color: 'blue', points: 10 },
  { color: 'green', points: 10 },
];

export const level2Config: LevelConfig = {
    boardRows,
    rowScoring,
    columnScoring,
    puzzleSetScoring,
};
