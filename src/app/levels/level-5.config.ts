import {
  BoardCell,
  RowScoring,
  ColumnScoring,
  PuzzleSetScoring,
  LevelConfig
} from '../models/board.model';

const boardRows: (BoardCell | null)[][] = [
  [
    { dieValue: 3, symbol: 'flag', color: 'green' },
    { dieValue: 6 },
    { dieValue: 3 },
    { dieValue: 1 },
    { dieValue: 5, symbol: 'puzzle', color: 'blue' },
    { dieValue: 3 },
    { dieValue: 5 },
    { dieValue: 6 },
    null,
  ],
  [
    { dieValue: 1, symbol: 'poop' },
    { dieValue: 3 },
    { dieValue: 2, symbol: 'bomb' },
    { dieValue: 4, symbol: 'gem', color: 'purple' },
    { dieValue: 4, symbol: 'bomb' },
    { dieValue: 1, symbol: 'gem', color: 'purple' },
    { dieValue: 2, symbol: 'bomb' },
    { dieValue: 5 },
    { dieValue: 1, symbol: 'gem', color: 'purple' },
  ],
  [
    { dieValue: 4, symbol: 'flag', color: 'coral' },
    { dieValue: 6 },
    { dieValue: 5, symbol: 'gem', color: 'purple' },
    { dieValue: 1, symbol: 'gem', color: 'purple' },
    { dieValue: 5, symbol: 'gem', color: 'purple' },
    { dieValue: 3, symbol: 'gem', color: 'purple' },
    { dieValue: 2, symbol: 'gem', color: 'purple' },
    { dieValue: 4 },
    { symbol: 'cross'}
  ],
  [
    { dieValue: 6, symbol: 'poop' },
    { dieValue: 5 },
    { dieValue: 3, symbol: 'bomb' },
    { dieValue: 5, symbol: 'gem', color: 'purple' },
    { dieValue: 4, symbol: 'bomb' },
    { dieValue: 5, symbol: 'gem', color: 'purple' },
    { dieValue: 1, symbol: 'bomb' },
    { dieValue: 3 },
    { dieValue: 2, symbol: 'gem', color: 'purple' },
  ],
  [
    { dieValue: 2, symbol: 'flag', color: 'purple' },
    { dieValue: 3 },
    { dieValue: 4, symbol: 'gem', color: 'purple' },
    { dieValue: 1, symbol: 'gem', color: 'purple' },
    { dieValue: 6, symbol: 'gem', color: 'purple' },
    { dieValue: 1, symbol: 'gem', color: 'purple' },
    { dieValue: 4, symbol: 'gem', color: 'purple' },
    { dieValue: 6 },
    { symbol: 'cross'}
  ],
  [
    { dieValue: 4, symbol: 'poop' },
    { dieValue: 5 },
    { dieValue: 6, symbol: 'bomb' },
    { dieValue: 3, symbol: 'gem', color: 'purple' },
    { dieValue: 2, symbol: 'bomb' },
    { dieValue: 2, symbol: 'gem', color: 'purple' },
    { dieValue: 6, symbol: 'bomb' },
    { dieValue: 2 },
    { dieValue: 5, symbol: 'gem', color: 'purple' },
  ],
  [
    { dieValue: 6, symbol: 'flag', color: 'blue' },
    { dieValue: 2 },
    { dieValue: 1 },
    { dieValue: 2 },
    { dieValue: 6 },
    { dieValue: 4 },
    { dieValue: 1 },
    { dieValue: 6 },
    null,
  ],
  [
    { dieValue: 3, symbol: 'gem', color: 'purple' },
    null,
    { dieValue: 4, symbol: 'puzzle', color: 'blue' },
    null,
    { dieValue: 1, symbol: 'gem', color: 'purple' },
    null,
    { dieValue: 3, symbol: 'puzzle', color: 'blue' },
    null,
    null,
  ]
];

const rowScoring: RowScoring[] = [
  { row: 1, points: 10, arrowPositionColumn: 9, arrowDirection: 'left' },
  { row: 7, points: 10, arrowPositionColumn: 9, arrowDirection: 'left' }
];

const columnScoring: ColumnScoring[] = [
  { column: 2, points: 10, arrowPositionRow: 8 },
  { column: 4, points: 5, arrowPositionRow: 8 },
  { column: 6, points: 5, arrowPositionRow: 8 },
  { column: 8, points: 10, arrowPositionRow: 8 }
];

const puzzleSetScoring: PuzzleSetScoring[] = [
  { color: 'blue', points: 20 }
];

export const level5Config: LevelConfig = {
  boardRows,
  rowScoring,
  columnScoring,
  puzzleSetScoring
};

