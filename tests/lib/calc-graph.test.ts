import { GRAPH_COLUMNS, GRAPH_ROWS, plotCells, plotLabel, type PlotKind } from "@/lib/calc-graph";

describe("calc graph", () => {
  it("names the curve the way a graphing pad would", () => {
    expect(plotLabel("sin")).toBe("Y=sin X");
    expect(plotLabel("square")).toBe("Y=X^2");
  });

  it("fills a cell grid for the LCD plot", () => {
    const cells = plotCells("sin");

    expect(cells).toHaveLength(GRAPH_COLUMNS * GRAPH_ROWS);
    expect(cells.some(Boolean)).toBe(true);
  });

  it("keeps the axes on the sine plot", () => {
    const cells = plotCells("sin");
    const axisRow = Math.round((1.2 / 2.4) * (GRAPH_ROWS - 1));
    const axisColumn = Math.round((180 / 360) * (GRAPH_COLUMNS - 1));

    expect(cells[axisRow * GRAPH_COLUMNS + 10]).toBe(true);
    expect(cells[10 * GRAPH_COLUMNS + axisColumn]).toBe(true);
  });

  const curve = (kind: PlotKind, column: number, row: number) =>
    plotCells(kind)[row * GRAPH_COLUMNS + column];

  it("plots known points", () => {
    // sin 90 = 1, sin -90 = -1, cos 0 = 1, 2 squared = 4, sqrt 9 = 3, 1/2 = 0.5, log 10 = 1
    expect(curve("sin", 72, 4)).toBe(true);
    expect(curve("sin", 24, 44)).toBe(true);
    expect(curve("cos", 48, 4)).toBe(true);
    expect(curve("square", 72, 34)).toBe(true);
    expect(curve("sqrt", 60, 14)).toBe(true);
    expect(curve("recip", 72, 21)).toBe(true);
    expect(curve("log", 88, 8)).toBe(true);
  });

  it("drops the log curve into the axis at zero", () => {
    // log 0.0625 = -1.2, the last point before the curve shares the axis column
    expect(curve("log", 9, 42)).toBe(true);
    expect(curve("log", 9, 47)).toBe(false);
  });

  it("runs steep curves to the edge without joining across a break", () => {
    const rowsInColumn = (column: number) =>
      Array.from({ length: GRAPH_ROWS }, (_, row) => curve("tan", column, row)).filter(Boolean).length;

    expect(curve("tan", 68, 0)).toBe(true);
    // Only the axis is left at 90 degrees
    expect(rowsInColumn(72)).toBe(1);
  });
});
