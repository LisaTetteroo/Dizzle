import {
  BoardCell,
  RowScoring,
  ColumnScoring,
  PuzzleSetScoring,
  LevelConfig
} from '../models/board.model';

const boardRows: (BoardCell | null)[][] = [
  [
    { dieValue: 5, symbol: 'bomb' },
    { dieValue: 3, symbol: 'gem', color: 'purple' },
    { dieValue: 6, symbol: 'bomb' },
    { dieValue: 2, symbol: 'gem', color: 'purple' },
    { dieValue: 3, symbol: 'bomb' },
    null,
    { dieValue: 4, symbol: 'gem', color: 'green' },
    { dieValue: 2, symbol: 'gem', color: 'green' },
    { dieValue: 6, symbol: 'flag', color: "blue" }
  ],
  [
    { dieValue: 1, symbol: 'gem', color: 'purple' },
    { dieValue: 2, symbol: 'gem', color: 'purple' },
    { dieValue: 5, symbol: 'gem', color: 'purple' },
    { dieValue: 2, symbol: 'gem', color: 'purple' },
    { dieValue: 4, symbol: 'lock', color: 'blue' },
    { dieValue: 3 },
    { dieValue: 5 },
    { dieValue: 5 },
    { dieValue: 1 }
  ],
  [
    { dieValue: 6 },
    { dieValue: 4 },
    { dieValue: 3 },
    { dieValue: 1 },
    { dieValue: 5 },
    null,
    { dieValue: 6, symbol: 'gem', color: 'green' },
    { dieValue: 3, symbol: 'gem', color: 'green' },
    { dieValue: 4, symbol: 'puzzle', color: 'blue' }
  ],
  [
    { dieValue: 5 },
    { symbol: 'cross' },
    { symbol: 'cross' },
    { dieValue: 2 },
    { dieValue: 3 },
    null,
    null,
    null,
    { dieValue: 6, symbol: 'lock', color: 'blue' }
  ],
  [
    { dieValue: 4 },
    { dieValue: 1 },
    { dieValue: 6 },
    { dieValue: 3 },
    { dieValue: 4 },
    null,
    { dieValue: 4, symbol: 'puzzle', color: 'blue' },
    { dieValue: 5, symbol: 'gem', color: 'blue' },
    { dieValue: 5, symbol: 'gem', color: 'blue' }
  ],
  [
    { dieValue: 6, symbol: 'gem', color: 'purple' },
    { dieValue: 3, symbol: 'gem', color: 'purple' },
    { dieValue: 2, symbol: 'gem', color: 'purple' },
    { dieValue: 1, symbol: 'gem', color: 'purple' },
    { dieValue: 4, symbol: 'puzzle', color: 'blue' },
    null,
    { dieValue: 1 },
    { dieValue: 2 },
    { dieValue: 3 }
  ],
  [
    { dieValue: 2, symbol: 'rocket' },
    { dieValue: 1, symbol: 'gem', color: 'purple' },
    { dieValue: 5, symbol: 'gem', color: 'purple' },
    { dieValue: 6, symbol: 'gem', color: 'purple' },
    { dieValue: 2, symbol: 'key', color: 'blue' },
    null,
    { symbol: 'planet' },
    { dieValue: 6, symbol: 'gem', color: 'blue' },
    { dieValue: 1, symbol: 'gem', color: 'blue' }
  ]
];

const rowScoring: RowScoring[] = [
  { row: 2, points: 15 },
  { row: 3, points: 5, columns: [1, 2, 3, 4, 5] },
  { row: 4, points: 5, columns: [1, 2, 3, 4, 5] },
  { row: 5, points: 5, columns: [1, 2, 3, 4, 5] },
  { row: 6, points: 5, columns: [1, 2, 3, 4, 5] },
  { row: 6, points: 5, columns: [7, 8, 9], arrowPositionColumn: 10, arrowDirection: 'left' },
  { row: 7, points: 5, columns: [1, 2, 3, 4, 5] }
];

const columnScoring: ColumnScoring[] = [
  { column: 2, points: 10 },
  { column: 4, points: 10 }
];

const puzzleSetScoring: PuzzleSetScoring[] = [
  { color: 'blue', points: 15 }
];

export const level3Config: LevelConfig = {
  boardRows,
  rowScoring,
  columnScoring,
  puzzleSetScoring
};

