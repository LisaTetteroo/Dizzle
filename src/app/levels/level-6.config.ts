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
    { dieValue: 1 },
    { symbol: 'planet' },
    { dieValue: 1 },
    null,
    null,
    { dieValue: 2 },
    { dieValue: 3 },
    { dieValue: 4 },
    { dieValue: 5 },
    { dieValue: 6, symbol: 'key', color: 'yellow'}
  ],
  [
    { dieValue: 1 },
    { dieValue: 1 },
    { dieValue: 1 },
    null,
    null,
    { symbol: 'planet' },
    { dieValue: 3 },
    { dieValue: 4 },
    { dieValue: 5 },
    { dieValue: 6, },
  ],
  [
    { dieValue: 1, symbol: 'flag', color: 'green' },
    { dieValue: 1 },
    { dieValue: 1 },
    null,
    null,
    { dieValue: 2 },
    { dieValue: 3 },
    { dieValue: 4 },
    { dieValue: 5 },
    { dieValue: 6, symbol: 'flag', color: 'coral'},
  ],
  [
    null,
  ],
  [
    { dieValue: 1, symbol: 'bomb' },
    { dieValue: 4, symbol: 'bomb' },
    { dieValue: 3, symbol: 'bomb' },
    { dieValue: 2, symbol: 'gem', color: 'coral' },
    null,
    { dieValue: 2, symbol: 'rocket'  },
    { dieValue: 6, symbol: 'gem', color: 'green' },
    { dieValue: 1, symbol: 'gem', color: 'green' },
    { dieValue: 4, symbol: 'gem', color: 'purple' },
    { dieValue: 3, symbol: 'gem', color: 'purple' },
  ],
  [
    { dieValue: 2, symbol: 'bomb' },
    { symbol: 'planet' },
    { dieValue: 5, symbol: 'bomb' },
    { dieValue: 1, symbol: 'bomb' },
    null,
    { dieValue: 2, symbol: 'gem', color: 'green' },
    { dieValue: 4, symbol: 'gem', color: 'green' },
    { dieValue: 3, symbol: 'gem', color: 'green' },
    { dieValue: 2, symbol: 'gem', color: 'purple' },
    { symbol: 'cross' }
  ],
  [
    { dieValue: 4, symbol: 'bomb'  },
    { dieValue: 6},
    { dieValue: 3, symbol: 'bomb'  },
    { dieValue: 2, symbol: 'bomb'  },
    null,
    { dieValue: 6, symbol: 'gem', color: 'green' },
    { dieValue: 6, symbol: 'rocket'  },
    { dieValue: 5, symbol: 'gem', color: 'green' },
    { dieValue: 5, symbol: 'gem', color: 'purple' },
    { dieValue: 4, symbol: 'gem', color: 'purple' },
  ],
  [
    { dieValue: 5, symbol: 'bomb'  },
    { dieValue: 3 },
    { dieValue: 1, symbol: 'bomb'  },
    { dieValue: 4, symbol: 'bomb'  },
    null,
    { dieValue: 5, symbol: 'gem', color: 'green' },
    { dieValue: 4, symbol: 'gem', color: 'green' },
    { dieValue: 1, symbol: 'gem', color: 'green' },
    { dieValue: 6, symbol: 'gem', color: 'purple' },
    { symbol: 'cross' }
  ],
  [
    { dieValue: 6, symbol: 'bomb'  },
    { dieValue: 2, symbol: 'lock', color: 'yellow'},
    { dieValue: 2, symbol: 'flag', color: 'purple'},
    { dieValue: 5, symbol: 'gem', color: 'coral' },
    null,
    { dieValue: 3, symbol: 'rocket' },
    { dieValue: 5, symbol: 'gem', color: 'green' },
    { dieValue: 3, symbol: 'gem', color: 'green' },
    { dieValue: 2, symbol: 'gem', color: 'purple' },
    { dieValue: 5, symbol: 'gem', color: 'purple' },
  ]
];

const rowScoring: RowScoring[] = [
  { row: 1, points: 10, arrowPositionColumn: 5 },
  { row: 2, points: 10, arrowPositionColumn: 5 },
  { row: 3, points: 10, arrowPositionColumn: 5 },
];

const squareScoring: SquareScoring[] = [{
  points: 30, cellkeys: ['1-1', '1-2', '1-3', '2-1', '2-2', '2-3', '3-1', '3-2', '3-3',]
}];



export const level6Config: LevelConfig = {
  boardRows,
  rowScoring,
  squareScoring,
};

