import { BoardCell, RowBonus, GemType, PuzzleSet, LevelConfig } from '../models/board.model';

const puzzleSets: PuzzleSet[] = [
    { color: 'blue', amount: 3, points: 15 }
];

const boardRows: (BoardCell | null)[][] = [
    [
        { value: 5, symbol: 'bomb' },
        { value: 3, symbol: 'gem', gem: 1 },
        { value: 6, symbol: 'bomb' },
        { value: 2, symbol: 'gem', gem: 1 },
        { value: 3, symbol: 'bomb' },
        null,
        { value: 4, symbol: 'gem', gem: 2 },
        { value: 2, symbol: 'gem', gem: 2 },
        { value: 6, symbol: 'flag' }
    ],
    [
        { value: 1, symbol: 'gem', gem: 1 },
        { value: 2, symbol: 'gem', gem: 1 },
        { value: 5, symbol: 'gem', gem: 1 },
        { value: 2, symbol: 'gem', gem: 1 },
        { value: 4, symbol: 'lock', color: 'blue'},
        { value: 3 },
        { value: 5 },
        { value: 5 },
        { value: 1 }
    ],
    [
        { value: 6 },
        { value: 4 },
        { value: 3 },
        { value: 1 },
        { value: 5 },
        null,
        { value: 6, symbol: 'gem', gem: 2 },
        { value: 3, symbol: 'gem', gem: 2  },
        { value: 4, symbol: 'puzzle', color: 'blue' }
    ],
    [
        { value: 5 },
        { value: 0, symbol: 'cross' },
        { value: 0, symbol: 'cross' },
        { value: 2 },
        { value: 3 },
        null,
        null,
        null,
        { value: 6, symbol: 'lock', color: 'blue' }
    ],
    [
        { value: 4 },
        { value: 1 },
        { value: 6 },
        { value: 3 },
        { value: 4 },
        null,
        { value: 4, symbol: 'puzzle', color: 'blue' },
        { value: 5, symbol: 'gem', gem: 3 },
        { value: 5, symbol: 'gem', gem: 3 }
    ],
    [
        { value: 6, symbol: 'gem', gem: 1 },
        { value: 3, symbol: 'gem', gem: 1 },
        { value: 2, symbol: 'gem', gem: 1 },
        { value: 1, symbol: 'gem', gem: 1 },
        { value: 4, symbol: 'puzzle', color: 'blue' },
        null,
        { value: 1 },
        { value: 2 },
        { value: 3 }
    ],
    [
        { value: 2, symbol: 'rocket', color: 'green' },
        { value: 1, symbol: 'gem', gem: 1 },
        { value: 5, symbol: 'gem', gem: 1 },
        { value: 6, symbol: 'gem', gem: 1 },
        { value: 2, symbol: 'key', color: 'blue' },
        null,
        { value: 0, symbol: 'planet', color: 'green' },
        { value: 6, symbol: 'gem', gem: 3 },
        { value: 1, symbol: 'gem', gem: 3 }
    ]
];

const rowBonuses: RowBonus[] = [
    { row: 2, points: 15, columns: [1, 2, 3, 4, 5, 6, 7, 8, 9] },
    { row: 3, points: 5, columns: [1, 2, 3, 4, 5] },
    { row: 4, points: 5, columns: [1, 2, 3, 4, 5] },
    { row: 5, points: 5, columns: [1, 2, 3, 4, 5] },
    { row: 6, points: 5, columns: [1, 2, 3, 4, 5] },
    { row: 6, points: 5, columns: [7, 8, 9], arrowColumn: 10, arrowDirection: 'left' },
    { row: 7, points: 5, columns: [1, 2, 3, 4, 5] }
];

const columnBonuses: Record<number, number> = {
    2: 10,
    4: 10,
};

const gemTypes: GemType[] = [1, 2, 3];

export const level3Config: LevelConfig = {
    boardRows,
    columnBonuses,
    rowBonuses,
    puzzleSets,
    gemTypes,
};
