import { GRAPH_COLUMNS, GRAPH_ROWS, plotCells, plotLabel } from "@/lib/calc-graph";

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
});
