import { RowScoring, ColumnScoring, LevelConfig, ConfigurableSymbol, SymbolColor, PositionedBoardCell } from '../models/board.model';
import { DEFAULT_GEM_SCORING, DEFAULT_FLAG_SCORING } from '../game-rules';

export function resolveLevelConfig(config: LevelConfig) {
  const boardCells: PositionedBoardCell[] = config.boardRows.flatMap((columns, row) =>
    columns
      .map((cell, column) =>
        cell
          ? {
            ...cell,
            row: row + 1,
            column: column + 1,
            key: `${row + 1}-${column + 1}`,
          }
          : null,
      )
      .filter((cell) => cell !== null),
  );

  const rowScoring: Required<RowScoring>[] = (config.rowScoring ?? []).map(scoring => ({
    ...scoring,
    columns: scoring.columns ?? boardCells
      .filter(cell => cell.row === scoring.row)
      .map(cell => cell.column),
    arrowPositionColumn: scoring.arrowPositionColumn ?? 0,
    arrowDirection: scoring.arrowDirection ?? 'right'
  }));

  const columnScoring: Required<ColumnScoring>[] = (config.columnScoring ?? []).map(scoring => ({
    ...scoring,
    rows: scoring.rows ?? boardCells
      .filter(cell => cell.column === scoring.column)
      .map(cell => cell.row),
    arrowPositionRow: scoring.arrowPositionRow ?? config.boardRows.length + 1,
    arrowDirection: scoring.arrowDirection ?? 'up'
  }));

  const squareScoring = (config.squareScoring ?? []).map(square => {
    const cells = boardCells.filter(cell => square.cellkeys.includes(cell.key));
    const startRow = Math.min(...cells.map(cell => cell.row));
    const startColumn = Math.min(...cells.map(cell => cell.column));
    const lastRow = Math.max(...cells.map(cell => cell.row));
    const lastColumn = Math.max(...cells.map(cell => cell.column));
    return {
      points: square.points,
      cells,
      startRow,
      startColumn,
      rowCount: lastRow - startRow +1,
      columnCount: lastColumn - startColumn +1
    };
  });

  const puzzleSetScoring = (config.puzzleSetScoring ?? []).map(set => ({
    ...set,
    amount: boardCells.filter(cell => cell.symbol === 'puzzle' && cell.color === set.color).length
  }));

  return {
    ...config,
    boardCells,
    rowScoring,
    columnScoring,
    squareScoring,
    puzzleSetScoring,
    gemScoring: {
      ...DEFAULT_GEM_SCORING,
      ...config.gemScoring
    },
    flagScoring: {
      ...DEFAULT_FLAG_SCORING,
      ...config.flagScoring
    },
    gemColors: getSymbolColors(config, 'gem'),
    flagColors: getSymbolColors(config, 'flag')
  };
};

function getSymbolColors(
  config: LevelConfig,
  symbol: ConfigurableSymbol
): SymbolColor[] {
  return [...new Set(
    config.boardRows.flat().flatMap(cell =>
      cell?.symbol === symbol ? [cell.color] : []
    )
  )];
}
