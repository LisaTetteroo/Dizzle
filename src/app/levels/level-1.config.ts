import { BoardCell, RowBonus, GemType, PuzzleSet } from '../models/board.model';

 // export const puzzleSets: PuzzleSet[] = [{color: 'blue', amount: 2, points: 10}];

 export const puzzleSets: PuzzleSet[] = [
  { color: 'blue', amount: 2, points: 10 },
];

export const boardRows: (BoardCell | null)[][] = [
    [
      null, null,
      { value: 2 }, { value: 1 },
      null,
      { value: 3 }, { value: 5 },
      null, null
    ],
    [
      { value: 5, symbol: 'gem', gem: 3 },
      { value: 6 },
      { value: 4 },
      { value: 5 },
      { value: 6 },
      { value: 4 },
      { value: 3, symbol: 'puzzle', puzzle: 'blue' },
      { value: 2 },
      { value: 3, symbol: 'gem', gem: 3}
    ],
    [
      null,
      { value: 3, symbol: 'bomb' },
      { value: 1, symbol: 'gem', gem: 3 },
      { value: 3 },
      { value: 4 },
      { value: 5 },
      { value: 1 },
      { value: 5, symbol: 'bomb' },
      null
    ],
    [
      { value: 6, symbol: 'gem', gem: 3 },
      { value: 5 },
      { value: 3 },
      { value: 6 },
      { value: 0, symbol: 'cross' },
      { value: 1 },
      { value: 2 },
      { value: 4 },
      { value: 3 }
    ],
    [
      { value: 2 },
      { value: 1 },
      { value: 5 },
      { value: 5 },
      { value: 0, symbol: 'cross' },
      { value: 2 },
      { value: 4 },
      { value: 6 },
      { value: 1, symbol: 'gem', gem: 3 }
    ],
    [
      null,
      { value: 4, symbol: 'bomb' },
      { value: 6 },
      { value: 2 },
      { value: 3 },
      { value: 6 },
      { value: 3, symbol: 'gem', gem: 3 },
      { value: 2, symbol: 'bomb' },
      null
    ],
    [
      { value: 4, symbol: 'gem', gem: 3 },
      { value: 6 },
      { value: 1, symbol: 'puzzle', puzzle: 'blue' },
      { value: 2 },
      { value: 5 },
      { value: 4 },
      { value: 1 },
      { value: 6 },
      { value: 2, symbol: 'gem', gem: 3 }
    ]
  ];

  export const rowBonuses: RowBonus[] = [
    {row: 2, points: 10, columns: [1, 2, 3, 4, 5, 6, 7, 8, 9]},
    {row: 4, points: 10, columns: [1, 2, 3, 4, 5, 6, 7, 8, 9]},
    {row: 5, points: 10, columns: [1, 2, 3, 4, 5, 6, 7, 8, 9]},
    {row: 7, points: 10, columns: [1, 2, 3, 4, 5, 6, 7, 8, 9]}
  ];

  export const columnBonuses: Record<number, number> = {
    3: 5,
    4: 10,
    5: 5,
    6: 10,
    7: 5
  };

  export const gemTypes: GemType[] = [3];

 