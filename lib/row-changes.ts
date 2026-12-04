type TRowCountResult = { rowCount: number };

const NO_ROWS = 0;

export const hasChangedRows = (results: TRowCountResult[]): boolean =>
  results.some(({ rowCount }) => rowCount > NO_ROWS);
