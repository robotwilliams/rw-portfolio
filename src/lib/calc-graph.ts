// A small plot for the scientific screen. Drawn at this size and shown twice as wide.
// Odd sizes give the axes a true center line.

import { scienceValue, type Science } from "./calculator";
import { line } from "./paint";

export const GRAPH_COLUMNS = 97;
export const GRAPH_ROWS = 49;

export type PlotKind = Exclude<Science, "pi">;

type PlotWindow = {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
};

const windows: Record<PlotKind, PlotWindow> = {
  sin: { xMin: -180, xMax: 180, yMin: -1.2, yMax: 1.2 },
  cos: { xMin: -180, xMax: 180, yMin: -1.2, yMax: 1.2 },
  tan: { xMin: -180, xMax: 180, yMin: -4, yMax: 4 },
  sqrt: { xMin: -1, xMax: 15, yMin: -0.5, yMax: 4.5 },
  square: { xMin: -4, xMax: 4, yMin: -1, yMax: 16 },
  recip: { xMin: -4, xMax: 4, yMin: -4, yMax: 4 },
  log: { xMin: -1, xMax: 11, yMin: -1.5, yMax: 1.5 },
};

export function plotLabel(kind: PlotKind): string {
  if (kind === "sin") return "Y=sin X";
  if (kind === "cos") return "Y=cos X";
  if (kind === "tan") return "Y=tan X";
  if (kind === "sqrt") return "Y=sqrt X";
  if (kind === "square") return "Y=X^2";
  if (kind === "recip") return "Y=1/X";

  return "Y=log X";
}

// One cell per art pixel. True means the curve or an axis is on.
export function plotCells(kind: PlotKind): boolean[] {
  const { xMin, xMax, yMin, yMax } = windows[kind];
  const cells: boolean[] = Array.from({ length: GRAPH_COLUMNS * GRAPH_ROWS }, () => false);
  const mark = (column: number, row: number) => {
    if (column < 0 || column >= GRAPH_COLUMNS || row < 0 || row >= GRAPH_ROWS) return;

    cells[row * GRAPH_COLUMNS + column] = true;
  };

  const toColumn = (x: number) => Math.round(((x - xMin) / (xMax - xMin)) * (GRAPH_COLUMNS - 1));
  const toRow = (y: number) => Math.round(((yMax - y) / (yMax - yMin)) * (GRAPH_ROWS - 1));

  const axisX = toRow(0);
  const axisY = toColumn(0);

  for (let column = 0; column < GRAPH_COLUMNS; column += 1) mark(column, axisX);
  for (let row = 0; row < GRAPH_ROWS; row += 1) mark(axisY, row);

  const inView = (y: number) => y >= yMin && y <= yMax;
  let last = NaN;

  for (let column = 0; column < GRAPH_COLUMNS; column += 1) {
    const value = scienceValue(kind, xMin + ((xMax - xMin) * column) / (GRAPH_COLUMNS - 1));
    // Log drops forever at 0, so it leaves through the bottom edge
    const y = value === -Infinity ? yMin : value;

    if (inView(y)) mark(column, toRow(y));

    // Joins the points and runs off the edge, but never across a break like tan 90
    if (Number.isFinite(y) && Number.isFinite(last) && (inView(y) || inView(last))) {
      for (const [x, row] of line(column - 1, toRow(last), column, toRow(y))) mark(x, row);
    }

    last = y;
  }

  return cells;
}
