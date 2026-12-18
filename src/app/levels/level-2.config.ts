import { BoardCell, RowBonus, GemType, PuzzleSet, LevelConfig } from '../models/board.model';

const puzzleSets: PuzzleSet[] = [
    { color: 'blue', amount: 2, points: 10 },
    { color: 'green', amount: 2, points: 10 },
];

const boardRows: (BoardCell | null)[][] = [
    [
        { value: 1, symbol: 'puzzle', color: 'green' },
        { value: 2 },
        { value: 3, symbol: 'gem', gem: 3 },
        { value: 4 },
        { value: 5 },
        { value: 6 },
        null,
        { value: 3, symbol: 'gem', gem: 3 },
        { value: 3, symbol: 'puzzle', color: 'blue' }
    ],
    [
        { value: 4, symbol: 'bomb' },
        null,
        { value: 6 },
        { value: 1 },
        { value: 2 },
        { value: 3 },
        { value: 5, symbol: 'gem', gem: 2 },
        { value: 4, symbol: 'lock', color: 'green' },
        { value: 6, symbol: 'bomb' }
    ],
    [
        { value: 2, symbol: 'key', color: 'blue' },
        { value: 3 },
        { value: 4 },
        { value: 5 },
        { value: 0, symbol: 'cross' },
        { value: 1 },
        { value: 2 },
        { value: 3 },
        { value: 4 }
    ],
    [
        { value: 4, symbol: 'gem', gem: 2 },
        null,
        { value: 5 },
        { value: 1 },
        { value: 0, symbol: 'cross' },
        { value: 3 },
        { value: 6, symbol: 'gem', gem: 2 },
        null,
        null
    ],
    [
        { value: 6, symbol: 'key', color: 'green'},
        { value: 5 },
        { value: 1 },
        { value: 2 },
        { value: 0, symbol: 'cross' },
        { value: 4 },
        { value: 5 },
        { value: 6 },
        { value: 1 }
    ],
   [
        { value: 2, symbol: 'bomb' },
        null,
        { value: 4 },
        { value: 5 },
        { value: 6 },
        { value: 3 },
        { value: 1, symbol: 'gem', gem: 2 },
        { value: 2, symbol: 'lock', color: 'blue'},
        { value: 3, symbol: 'bomb' }
    ],
    [
        { value: 6, symbol: 'puzzle', color: 'blue' },
        { value: 5 },
        { value: 4, symbol: 'gem', gem: 3 },
        { value: 3 },
        { value: 2 },
        { value: 1 },
        null,
        { value: 5, symbol: 'gem', gem: 3 },
        { value: 6, symbol: 'puzzle', color: 'green' }
    ]
];

const rowBonuses: RowBonus[] = [
    { row: 1, points: 5, columns: [1, 2, 3, 4, 5, 6] },
    { row: 3, points: 15, columns: [1, 2, 3, 4, 5, 6, 7, 8, 9] },
    { row: 5, points: 15, columns: [1, 2, 3, 4, 5, 6, 7, 8, 9] },
    { row: 7, points: 5, columns: [1, 2, 3, 4, 5, 6] }
];

const columnBonuses: Record<number, number> = {
    3: 10,
    4: 10,
    5: 10,
    6: 10,
};

const gemTypes: GemType[] = [2, 3];

export const level2Config: LevelConfig = {
    boardRows,
    columnBonuses,
    rowBonuses,
    puzzleSets,
    gemTypes,
};
