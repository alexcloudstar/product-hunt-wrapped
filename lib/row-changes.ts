export type RowCountResult = { rowCount: number };

const NO_ROWS = 0;

export const hasChangedRows = (results: RowCountResult[]): boolean =>
  results.some(({ rowCount }) => rowCount > NO_ROWS);
