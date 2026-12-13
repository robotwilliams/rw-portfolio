// A small plot for the scientific screen. Drawn at this size and shown twice as wide.

export const GRAPH_COLUMNS = 96;
export const GRAPH_ROWS = 48;

export type PlotKind = "sin" | "cos" | "tan" | "sqrt" | "square" | "recip" | "log";

export type PlotWindow = {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
};

const windows: Record<PlotKind, PlotWindow> = {
  sin: { xMin: -180, xMax: 180, yMin: -1.2, yMax: 1.2 },
  cos: { xMin: -180, xMax: 180, yMin: -1.2, yMax: 1.2 },
  tan: { xMin: -180, xMax: 180, yMin: -4, yMax: 4 },
  sqrt: { xMin: 0, xMax: 16, yMin: -0.5, yMax: 4.5 },
  square: { xMin: -4, xMax: 4, yMin: -1, yMax: 16 },
  recip: { xMin: -4, xMax: 4, yMin: -4, yMax: 4 },
  log: { xMin: 0.1, xMax: 10, yMin: -1.5, yMax: 1.5 },
};

export function plotWindow(kind: PlotKind): PlotWindow {
  return windows[kind];
}

export function plotLabel(kind: PlotKind): string {
  if (kind === "sin") return "Y=sin X";
  if (kind === "cos") return "Y=cos X";
  if (kind === "tan") return "Y=tan X";
  if (kind === "sqrt") return "Y=sqrt X";
  if (kind === "square") return "Y=X^2";
  if (kind === "recip") return "Y=1/X";

  return "Y=log X";
}

function valueAt(kind: PlotKind, x: number): number | null {
  if (kind === "sin") return Math.sin((x * Math.PI) / 180);
  if (kind === "cos") return Math.cos((x * Math.PI) / 180);
  if (kind === "tan") {
    const turn = ((x % 180) + 180) % 180;

    if (Math.abs(turn - 90) < 0.5) return null;

    return Math.tan((x * Math.PI) / 180);
  }
  if (kind === "sqrt") return x < 0 ? null : Math.sqrt(x);
  if (kind === "square") return x * x;
  if (kind === "recip") return Math.abs(x) < 0.05 ? null : 1 / x;
  if (x <= 0) return null;

  return Math.log10(x);
}

// One cell per art pixel. True means the curve or an axis is on.
export function plotCells(kind: PlotKind): boolean[] {
  const { xMin, xMax, yMin, yMax } = windows[kind];
  const cells = new Array(GRAPH_COLUMNS * GRAPH_ROWS).fill(false) as boolean[];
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

  let lastRow: number | null = null;

  for (let column = 0; column < GRAPH_COLUMNS; column += 1) {
    const x = xMin + ((xMax - xMin) * column) / (GRAPH_COLUMNS - 1);
    const y = valueAt(kind, x);

    if (y === null || !Number.isFinite(y) || y < yMin || y > yMax) {
      lastRow = null;
      continue;
    }

    const row = toRow(y);

    mark(column, row);

    if (lastRow !== null) {
      const step = row > lastRow ? 1 : -1;

      for (let between: number = lastRow; between !== row; between += step) mark(column, between);
    }

    lastRow = row;
  }

  return cells;
}
