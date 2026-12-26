import {
    BoardCell,
    RowScoring,
    ColumnScoring,
    PuzzleSetScoring,
    LevelConfig
} from '../models/board.model';

const boardRows: (BoardCell | null)[][] = [
  [
    null, null,
    { dieValue: 2 }, { dieValue: 1 },
    null,
    { dieValue: 3 }, { dieValue: 5 },
    null, null
  ],
  [
    { dieValue: 5, symbol: 'gem', color: 'blue' },
    { dieValue: 6 },
    { dieValue: 4 },
    { dieValue: 5 },
    { dieValue: 6 },
    { dieValue: 4 },
    { dieValue: 3, symbol: 'puzzle', color: 'blue' },
    { dieValue: 2 },
    { dieValue: 3, symbol: 'gem', color: 'blue' }
  ],
  [
    null,
    { dieValue: 3, symbol: 'bomb' },
    { dieValue: 1, symbol: 'gem', color: 'blue' },
    { dieValue: 3 },
    { dieValue: 4 },
    { dieValue: 5 },
    { dieValue: 1 },
    { dieValue: 5, symbol: 'bomb' },
    null
  ],
  [
    { dieValue: 6, symbol: 'gem', color: 'blue' },
    { dieValue: 5 },
    { dieValue: 3 },
    { dieValue: 6 },
    { symbol: 'cross' },
    { dieValue: 1 },
    { dieValue: 2 },
    { dieValue: 4 },
    { dieValue: 3 }
  ],
  [
    { dieValue: 2 },
    { dieValue: 1 },
    { dieValue: 5 },
    { dieValue: 5 },
    { symbol: 'cross' },
    { dieValue: 2 },
    { dieValue: 4 },
    { dieValue: 6 },
    { dieValue: 1, symbol: 'gem', color: 'blue' }
  ],
  [
    null,
    { dieValue: 4, symbol: 'bomb' },
    { dieValue: 6 },
    { dieValue: 2 },
    { dieValue: 3 },
    { dieValue: 6 },
    { dieValue: 3, symbol: 'gem', color: 'blue' },
    { dieValue: 2, symbol: 'bomb' },
    null
  ],
  [
    { dieValue: 4, symbol: 'gem', color: 'blue' },
    { dieValue: 6 },
    { dieValue: 1, symbol: 'puzzle', color: 'blue' },
    { dieValue: 2 },
    { dieValue: 5 },
    { dieValue: 4 },
    { dieValue: 1 },
    { dieValue: 6 },
    { dieValue: 2, symbol: 'gem', color: 'blue' }
  ]
];

const rowScoring: RowScoring[] = [
  { row: 2, points: 10 },
  { row: 4, points: 10 },
  { row: 5, points: 10 },
  { row: 7, points: 10 }
];

const columnScoring: ColumnScoring[] = [
{column: 3, points: 5 },
{column: 4, points: 10 },
{column: 5, points: 5 },
{column: 6, points: 10 },
{column: 7, points: 5 },
];

const puzzleSetScoring: PuzzleSetScoring[] = [
  { color: 'blue', points: 10 },
];

export const level1Config: LevelConfig = {
    boardRows,
    rowScoring,
    columnScoring,
    puzzleSetScoring,
};

