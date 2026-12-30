import { SquareScoring } from './../models/board.model';
import {
  BoardCell,
  RowScoring,
  ColumnScoring,
  PuzzleSetScoring,
  LevelConfig
} from '../models/board.model';

const boardRows: (BoardCell | null)[][] = [
  [
    { dieValue: 5, symbol: 'rocket' },
    { dieValue: 2, symbol: 'flag', color: 'purple' },
    null,
    { dieValue: 3, symbol: 'gem', color: 'blue' },
    { dieValue: 4 },
    null,
    null,
    { dieValue: 6, symbol: 'gem', color: 'blue' },
    { dieValue: 1 },
    { dieValue: 1, symbol: 'puzzle', color: 'blue' },
  ],
  [
    { dieValue: 3, symbol: 'poop' },
    { dieValue: 1 },
    null,
    { symbol: 'planet' },
    { dieValue: 1 },
    null,
    null,
    { dieValue: 3 },
    { dieValue: 5 },
    { dieValue: 2, symbol: 'poop' }
  ],
  [
    { dieValue: 1, symbol: 'gem', color: 'purple' },
    { dieValue: 4, symbol: 'puzzle', color: 'blue' },
    null,
    null,
    null,
    { dieValue: 6 },
    null,
    { dieValue: 2, symbol: 'gem', color: 'purple' },
    { dieValue: 5 },
    { dieValue: 2, symbol: 'gem', color: 'purple' }
  ],
  [
    { dieValue: 6, symbol: 'gem', color: 'blue' },
    { dieValue: 5 },
    { dieValue: 4 },
    { dieValue: 5, symbol: 'rocket' },
    null,
    { symbol: 'planet' },
    null,
    null,
    { symbol: 'planet' },
    null,
  ],
  [
    { dieValue: 2 },
    { dieValue: 5 },
    { dieValue: 1 },
    { dieValue: 2 },
    null,
    { dieValue: 4, symbol: 'gem', color: 'blue' },
    null,
    { dieValue: 3, symbol: 'gem', color: 'purple' },
    { dieValue: 5 },
    { dieValue: 2, symbol: 'gem', color: 'purple' }
  ],
  [
    { dieValue: 6, symbol: 'gem', color: 'blue' },
    { symbol: 'cross' },
    { symbol: 'cross' },
    { dieValue: 1, symbol: 'gem', color: 'purple' },
    null,
    { dieValue: 3 },
    null,
    { dieValue: 4, symbol: 'poop' },
    { dieValue: 1 },
    { dieValue: 3 }
  ],
  [
    { dieValue: 4 },
    { dieValue: 3 },
    { dieValue: 4 },
    { dieValue: 3 },
    null,
    { dieValue: 2, symbol: 'gem', color: 'blue' },
    null,
    { dieValue: 4, symbol: 'flag', color: 'blue' },
    { dieValue: 4 },
    { dieValue: 6, symbol: 'gem', color: 'blue' }
  ],
  [
    { dieValue: 6, symbol: 'rocket' },
    { dieValue: 2, symbol: 'gem', color: 'purple' },
    { dieValue: 6 },
    { dieValue: 5, symbol: 'gem', color: 'blue' },
    null,
    { dieValue: 4, symbol: 'puzzle', color: 'blue' },
    null,
    null,
    null,
    null
  ]
];

const rowScoring: RowScoring[] = [
  { row: 5, points: 5, columns: [1, 2, 3, 4], arrowPositionColumn: 5, arrowDirection: 'left' },
  { row: 7, points: 5, columns: [1, 2, 3, 4], arrowPositionColumn: 5, arrowDirection: 'left' }
];

const columnScoring: ColumnScoring[] = [
  { column: 3, points: 5, arrowPositionRow: 3, arrowDirection: 'down' },
  { column: 6, points: 10, arrowPositionRow: 2, arrowDirection: 'down' },
  { column: 9, points: 10, arrowPositionRow: 8 }
];

const squareScoring: SquareScoring[] = [{
    points: 10, cellkeys: ['1-4', '1-5', '2-4', ' 2-5']
  }];

const puzzleSetScoring: PuzzleSetScoring[] = [
  { color: 'blue', points: 15 }
];

export const level4Config: LevelConfig = {
  boardRows,
  rowScoring,
  columnScoring,
  squareScoring,
  puzzleSetScoring
};

