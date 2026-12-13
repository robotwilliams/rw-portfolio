// Pixel drawing for the paint window. One cell is one art pixel.

export type Rgba = [number, number, number, number];

export const PAINT_COLUMNS = 48;
export const PAINT_ROWS = 36;

export function hexToRgba(hex: string): Rgba {
  const value = hex.replace("#", "");

  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
    255,
  ];
}

export function line(x0: number, y0: number, x1: number, y1: number): Array<[number, number]> {
  const points: Array<[number, number]> = [];
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  let x = x0;
  let y = y0;

  while (true) {
    points.push([x, y]);

    if (x === x1 && y === y1) break;

    const doubled = err * 2;

    if (doubled > -dy) {
      err -= dy;
      x += sx;
    }

    if (doubled < dx) {
      err += dx;
      y += sy;
    }
  }

  return points;
}

function indexOf(width: number, x: number, y: number): number {
  return (y * width + x) * 4;
}

export function paintCell(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  x: number,
  y: number,
  color: Rgba,
) {
  if (x < 0 || y < 0 || x >= width || y >= height) return;

  const index = indexOf(width, x, y);

  data[index] = color[0];
  data[index + 1] = color[1];
  data[index + 2] = color[2];
  data[index + 3] = color[3];
}

function matches(data: Uint8ClampedArray, index: number, color: Rgba): boolean {
  return (
    data[index] === color[0] &&
    data[index + 1] === color[1] &&
    data[index + 2] === color[2] &&
    data[index + 3] === color[3]
  );
}

export function floodFill(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  x: number,
  y: number,
  color: Rgba,
) {
  if (x < 0 || y < 0 || x >= width || y >= height) return;

  const start = indexOf(width, x, y);
  const target: Rgba = [data[start], data[start + 1], data[start + 2], data[start + 3]];

  if (matches(data, start, color)) return;

  const stack: Array<[number, number]> = [[x, y]];

  while (stack.length > 0) {
    const point = stack.pop();

    if (!point) break;

    const [cx, cy] = point;

    if (cx < 0 || cy < 0 || cx >= width || cy >= height) continue;

    const index = indexOf(width, cx, cy);

    if (!matches(data, index, target)) continue;

    data[index] = color[0];
    data[index + 1] = color[1];
    data[index + 2] = color[2];
    data[index + 3] = color[3];

    stack.push([cx - 1, cy], [cx + 1, cy], [cx, cy - 1], [cx, cy + 1]);
  }
}
