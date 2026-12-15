"use client";

import { useEffect, useRef, useState } from "react";
import {
  PAINT_COLUMNS,
  PAINT_ROWS,
  floodFill,
  hexToRgba,
  line,
  paintCell,
  type Rgba,
} from "@/lib/paint";
import { useCountFirstUse } from "@/lib/track";
import VintageButton from "./VintageButton";

const WHITE = "#ffffff";

const colors = [
  { name: "Black", hex: "#000000" },
  { name: "White", hex: WHITE },
  { name: "Red", hex: "#ff0000" },
  { name: "Orange", hex: "#ff8000" },
  { name: "Yellow", hex: "#ffff00" },
  { name: "Green", hex: "#008000" },
  { name: "Blue", hex: "#0000ff" },
  { name: "Purple", hex: "#800080" },
] as const;

type Tool = "pencil" | "eraser" | "fill";

const tools: Tool[] = ["pencil", "eraser", "fill"];

const toolLabels: Record<Tool, string> = {
  pencil: "Pencil",
  eraser: "Eraser",
  fill: "Fill",
};

// Can land outside the canvas when a stroke runs off the edge
function cellFromPointer(canvas: HTMLCanvasElement, event: React.PointerEvent<HTMLCanvasElement>) {
  const rect = canvas.getBoundingClientRect();
  const x = Math.floor(((event.clientX - rect.left) / rect.width) * PAINT_COLUMNS);
  const y = Math.floor(((event.clientY - rect.top) / rect.height) * PAINT_ROWS);

  return { x, y };
}

function clampCell(x: number, y: number) {
  return {
    x: Math.min(PAINT_COLUMNS - 1, Math.max(0, x)),
    y: Math.min(PAINT_ROWS - 1, Math.max(0, y)),
  };
}

export default function Paint() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const undoRef = useRef<ImageData[]>([]);
  const drawingRef = useRef(false);
  const countUse = useCountFirstUse("Paint");
  const lastRef = useRef<[number, number] | null>(null);
  const [tool, setTool] = useState<Tool>("pencil");
  const [color, setColor] = useState<string>(colors[0].hex);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [canUndo, setCanUndo] = useState(false);

  const cursorColor = tool === "eraser" ? WHITE : color;

  function drawingContext(canvas: HTMLCanvasElement) {
    try {
      return canvas.getContext("2d", { willReadFrequently: true });
    } catch {
      return null;
    }
  }

  function context() {
    const canvas = canvasRef.current;
    const ctx = canvas ? drawingContext(canvas) : null;

    if (!canvas || !ctx) return null;

    ctx.imageSmoothingEnabled = false;

    return { canvas, ctx };
  }

  // Runs before every change to the picture
  function remember() {
    countUse();
    const pair = context();

    if (!pair) return;

    undoRef.current = [
      ...undoRef.current.slice(-19),
      pair.ctx.getImageData(0, 0, PAINT_COLUMNS, PAINT_ROWS),
    ];
    setCanUndo(true);
  }

  function fillWhite() {
    const pair = context();

    if (!pair) return;

    pair.ctx.fillStyle = WHITE;
    pair.ctx.fillRect(0, 0, PAINT_COLUMNS, PAINT_ROWS);
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas ? drawingContext(canvas) : null;

    if (!canvas || !ctx) return;

    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = WHITE;
    ctx.fillRect(0, 0, PAINT_COLUMNS, PAINT_ROWS);
  }, []);

  function stamp(points: Array<[number, number]>, rgba: Rgba) {
    const pair = context();

    if (!pair) return;

    const image = pair.ctx.getImageData(0, 0, PAINT_COLUMNS, PAINT_ROWS);

    for (const [x, y] of points) {
      paintCell(image.data, PAINT_COLUMNS, PAINT_ROWS, x, y, rgba);
    }

    pair.ctx.putImageData(image, 0, 0);
  }

  function paintAt(x: number, y: number, from: [number, number] | null) {
    const rgba = tool === "eraser" ? hexToRgba(WHITE) : hexToRgba(color);

    if (tool === "fill") {
      const pair = context();

      if (!pair) return;

      const image = pair.ctx.getImageData(0, 0, PAINT_COLUMNS, PAINT_ROWS);

      floodFill(image.data, PAINT_COLUMNS, PAINT_ROWS, x, y, rgba);
      pair.ctx.putImageData(image, 0, 0);
      return;
    }

    const points = from ? line(from[0], from[1], x, y) : [[x, y] as [number, number]];

    stamp(points, rgba);
  }

  function undo() {
    const pair = context();
    const previous = undoRef.current.pop();

    if (!pair || !previous) return;

    pair.ctx.putImageData(previous, 0, 0);
    setCanUndo(undoRef.current.length > 0);
  }

  function clear() {
    remember();
    fillWhite();
  }

  return (
    <div className="paint">
      <div className="paint-tools" role="group" aria-label="Tools">
        {tools.map((name) => (
          <VintageButton
            key={name}
            type="button"
            variant="face"
            className="paint-tool p-0"
            aria-label={toolLabels[name]}
            data-track={`Paint tool: ${toolLabels[name]}`}
            aria-pressed={tool === name}
            onClick={() => setTool(name)}
          >
            <PaintGlyph name={name} />
          </VintageButton>
        ))}
      </div>

      <div className="paint-stage">
        <div className="paint-frame">
          <canvas
            ref={canvasRef}
            className="paint-canvas"
            width={PAINT_COLUMNS}
            height={PAINT_ROWS}
            role="application"
            aria-label="Pixel canvas"
            tabIndex={0}
            onPointerDown={(event) => {
              if (event.button !== 0 || !event.isPrimary) return;

              const { x, y } = cellFromPointer(event.currentTarget, event);
              const point = clampCell(x, y);

              event.currentTarget.setPointerCapture(event.pointerId);
              remember();
              drawingRef.current = tool !== "fill";
              lastRef.current = [point.x, point.y];
              setCursor(point);
              paintAt(point.x, point.y, null);
            }}
            onPointerMove={(event) => {
              if (!drawingRef.current || !event.isPrimary) return;

              const point = cellFromPointer(event.currentTarget, event);

              paintAt(point.x, point.y, lastRef.current);
              lastRef.current = [point.x, point.y];
              setCursor(clampCell(point.x, point.y));
            }}
            onPointerUp={(event) => {
              if (!event.isPrimary) return;

              drawingRef.current = false;
              lastRef.current = null;
            }}
            onPointerCancel={() => {
              drawingRef.current = false;
              lastRef.current = null;
            }}
            onKeyDown={(event) => {
              const step =
                event.key === "ArrowLeft"
                  ? [-1, 0]
                  : event.key === "ArrowRight"
                    ? [1, 0]
                    : event.key === "ArrowUp"
                      ? [0, -1]
                      : event.key === "ArrowDown"
                        ? [0, 1]
                        : null;

              if (step) {
                event.preventDefault();
                setCursor((current) => clampCell(current.x + step[0], current.y + step[1]));
                return;
              }

              if (event.key !== " " && event.key !== "Enter") return;

              event.preventDefault();
              if (event.repeat) return;

              remember();
              paintAt(cursor.x, cursor.y, null);
            }}
          />
          <span
            className="paint-cursor"
            style={{
              left: `${(cursor.x / PAINT_COLUMNS) * 100}%`,
              top: `${(cursor.y / PAINT_ROWS) * 100}%`,
              background: cursorColor,
            }}
          />
        </div>
      </div>

      <div className="paint-bar">
        <div className="paint-swatches" role="group" aria-label="Colors">
          {colors.map((swatch) => (
            <button
              key={swatch.hex}
              type="button"
              className="paint-swatch"
              style={{ background: swatch.hex }}
              aria-label={swatch.name}
              data-track={`Paint color: ${swatch.name}`}
              aria-pressed={color === swatch.hex && tool !== "eraser"}
              onClick={() => {
                setColor(swatch.hex);
                if (tool === "eraser") setTool("pencil");
              }}
            />
          ))}
        </div>
        <div className="paint-actions">
          <VintageButton type="button" variant="face" onClick={undo} disabled={!canUndo} data-track="Paint: Undo">
            Undo
          </VintageButton>
          <VintageButton type="button" variant="face" onClick={clear} data-track="Paint: Clear">
            Clear
          </VintageButton>
        </div>
        <p className="paint-status">
          <span>{toolLabels[tool]}</span>
          <span>Nothing is saved.</span>
        </p>
      </div>
    </div>
  );
}

function PaintGlyph({ name }: { name: Tool }) {
  const colors: Record<string, string> = {
    i: "var(--ink)",
    s: "var(--sun)",
    p: "var(--lilac)",
    u: "var(--purple)",
    t: "var(--teal)",
  };
  const sheets: Record<Tool, string[]> = {
    pencil: [
      "..........iiii",
      ".........isssi",
      "........isssi.",
      ".......isssi..",
      "......isssi...",
      ".....isssi....",
      "....isssi.....",
      "...isssi......",
      "..isssi.......",
      ".isssi........",
      "iiiii.........",
      "iiii..........",
      ".ii...........",
      "..............",
    ],
    eraser: [
      "..............",
      ".iiiiiiiiiiii.",
      ".ippppppppppi.",
      ".ippppppppppi.",
      ".iuuuuuuuuuui.",
      ".iuuuuuuuuuui.",
      ".ippppppppppi.",
      ".ippppppppppi.",
      ".iiiiiiiiiiii.",
      "..............",
      "..............",
      "..............",
      "..............",
      "..............",
    ],
    fill: [
      ".....ssss.....",
      "....siiiis....",
      ".....iiii.....",
      "......ii......",
      "....iiiiii....",
      "..iiiiiiiiii..",
      ".itttttttttti.",
      ".itttttttttti.",
      ".itttttttttti.",
      ".itttttttttti.",
      "..iiiiiiiiii..",
      "..............",
      "..............",
      "..............",
    ],
  };

  return (
    <svg viewBox="0 0 14 14" width="28" height="28" shapeRendering="crispEdges" aria-hidden="true">
      {sheets[name].flatMap((row, y) =>
        [...row].flatMap((mark, x) => {
          const fill = colors[mark];

          return fill ? [<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={fill} />] : [];
        })
      )}
    </svg>
  );
}
