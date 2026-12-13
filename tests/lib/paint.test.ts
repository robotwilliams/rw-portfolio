import { floodFill, hexToRgba, line, paintCell } from "@/lib/paint";

function blank(width: number, height: number, color: [number, number, number, number]) {
  const data = new Uint8ClampedArray(width * height * 4);

  for (let index = 0; index < data.length; index += 4) {
    data[index] = color[0];
    data[index + 1] = color[1];
    data[index + 2] = color[2];
    data[index + 3] = color[3];
  }

  return data;
}

describe("paint", () => {
  it("draws a straight step between two cells", () => {
    expect(line(0, 0, 2, 0)).toEqual([
      [0, 0],
      [1, 0],
      [2, 0],
    ]);
  });

  it("paints one cell and leaves the rest", () => {
    const paper = hexToRgba("#fdfaf3");
    const ink = hexToRgba("#241a40");
    const data = blank(2, 1, paper);

    paintCell(data, 2, 1, 0, 0, ink);

    expect([data[0], data[1], data[2], data[3]]).toEqual(ink);
    expect([data[4], data[5], data[6], data[7]]).toEqual(paper);
  });

  it("fills a patch and stops at a different color", () => {
    const paper = hexToRgba("#fdfaf3");
    const ink = hexToRgba("#241a40");
    const teal = hexToRgba("#0f7377");
    const data = blank(3, 1, paper);

    paintCell(data, 3, 1, 1, 0, ink);
    floodFill(data, 3, 1, 0, 0, teal);

    expect([data[0], data[1], data[2]]).toEqual(teal.slice(0, 3));
    expect([data[4], data[5], data[6]]).toEqual(ink.slice(0, 3));
    expect([data[8], data[9], data[10]]).toEqual(paper.slice(0, 3));
  });
});
