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
import VintageButton from "./VintageButton";

const PAPER = "#fdfaf3";

const colors = [
  { name: "Ink", hex: "#241a40" },
  { name: "Paper", hex: PAPER },
  { name: "Teal", hex: "#0f7377" },
  { name: "Purple", hex: "#5b2bb5" },
  { name: "Sun", hex: "#ffcf3f" },
  { name: "Red", hex: "#c22f49" },
  { name: "White", hex: "#ffffff" },
  { name: "Sky", hex: "#4fa9e8" },
] as const;

type Tool = "pencil" | "eraser" | "fill";

const tools: Tool[] = ["pencil", "eraser", "fill"];

const toolLabels: Record<Tool, string> = {
  pencil: "Pencil",
  eraser: "Eraser",
  fill: "Fill",
};

function cellFromPointer(canvas: HTMLCanvasElement, event: React.PointerEvent<HTMLCanvasElement>) {
  const rect = canvas.getBoundingClientRect();
  const x = Math.floor(((event.clientX - rect.left) / rect.width) * PAINT_COLUMNS);
  const y = Math.floor(((event.clientY - rect.top) / rect.height) * PAINT_ROWS);

  return {
    x: Math.min(PAINT_COLUMNS - 1, Math.max(0, x)),
    y: Math.min(PAINT_ROWS - 1, Math.max(0, y)),
  };
}

export default function Paint() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const undoRef = useRef<ImageData[]>([]);
  const drawingRef = useRef(false);
  const lastRef = useRef<[number, number] | null>(null);
  const [tool, setTool] = useState<Tool>("pencil");
  const [color, setColor] = useState<string>(colors[0].hex);
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [canvasFocused, setCanvasFocused] = useState(false);
  const [canUndo, setCanUndo] = useState(false);

  const cursorColor = tool === "eraser" ? PAPER : color;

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

  function remember() {
    const pair = context();

    if (!pair) return;

    undoRef.current = [
      ...undoRef.current.slice(-19),
      pair.ctx.getImageData(0, 0, PAINT_COLUMNS, PAINT_ROWS),
    ];
    setCanUndo(true);
  }

  function fillPaper() {
    const pair = context();

    if (!pair) return;

    pair.ctx.fillStyle = PAPER;
    pair.ctx.fillRect(0, 0, PAINT_COLUMNS, PAINT_ROWS);
  }

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas ? drawingContext(canvas) : null;

    if (!canvas || !ctx) return;

    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = PAPER;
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
    const rgba = tool === "eraser" ? hexToRgba(PAPER) : hexToRgba(color);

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
    fillPaper();
  }

  return (
    <div className="paint">
      <div className="paint-tools" role="group" aria-label="Tools">
        {tools.map((name) => (
          <VintageButton
            key={name}
            type="button"
            variant="face"
            className="paint-tool"
            aria-label={toolLabels[name]}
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
            aria-label="Pixel canvas"
            tabIndex={0}
            onFocus={() => setCanvasFocused(true)}
            onBlur={() => setCanvasFocused(false)}
            onPointerDown={(event) => {
              if (event.button !== 0) return;

              const point = cellFromPointer(event.currentTarget, event);

              event.currentTarget.setPointerCapture(event.pointerId);
              remember();
              drawingRef.current = tool !== "fill";
              lastRef.current = [point.x, point.y];
              setCursor(point);
              paintAt(point.x, point.y, null);
            }}
            onPointerMove={(event) => {
              if (!drawingRef.current || tool === "fill") return;

              const point = cellFromPointer(event.currentTarget, event);

              paintAt(point.x, point.y, lastRef.current);
              lastRef.current = [point.x, point.y];
              setCursor(point);
            }}
            onPointerUp={(event) => {
              if (event.button !== 0) return;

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
                setCursor((current) => ({
                  x: Math.min(PAINT_COLUMNS - 1, Math.max(0, current.x + step[0])),
                  y: Math.min(PAINT_ROWS - 1, Math.max(0, current.y + step[1])),
                }));
                return;
              }

              if (event.key !== " " && event.key !== "Enter") return;

              event.preventDefault();
              if (event.repeat) return;

              remember();
              paintAt(cursor.x, cursor.y, null);
            }}
          />
          {canvasFocused && (
            <span
              className="paint-cursor"
              style={{
                left: `${(cursor.x / PAINT_COLUMNS) * 100}%`,
                top: `${(cursor.y / PAINT_ROWS) * 100}%`,
                background: cursorColor,
              }}
            />
          )}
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
              aria-pressed={color === swatch.hex && tool !== "eraser"}
              onClick={() => {
                setColor(swatch.hex);
                if (tool === "eraser") setTool("pencil");
              }}
            />
          ))}
        </div>
        <div className="paint-actions">
          <VintageButton type="button" variant="face" onClick={undo} disabled={!canUndo}>
            Undo
          </VintageButton>
          <VintageButton type="button" variant="face" onClick={clear}>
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
