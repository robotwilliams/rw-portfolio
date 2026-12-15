"use client";

import { useEffect, useRef, useState } from "react";
import {
  backspace,
  initialCalculator,
  inputDigit,
  inputDot,
  inputEquals,
  inputOperator,
  inputPercent,
  inputScience,
  toggleSign,
  type CalculatorState,
  type Operator,
  type Science,
} from "@/lib/calculator";
import {
  GRAPH_COLUMNS,
  GRAPH_ROWS,
  plotCells,
  plotLabel,
  type PlotKind,
} from "@/lib/calc-graph";
import {
  initialTip,
  tipBackspace,
  tipDigit,
  tipDot,
  tipEquals,
  tipPreset,
  tipRate,
  tipSign,
  tipStatus,
  type TipState,
} from "@/lib/tip";
import { useCountFirstUse } from "@/lib/track";
import VintageButton from "./VintageButton";

type Mode = "plain" | "tip" | "sci";

type Key =
  | { id: string; label: string; name: string; digit: string }
  | { id: string; label: string; name: string; op: Operator }
  | { id: string; label: string; name: string; action: "clear" | "sign" | "percent" | "dot" | "back" | "equals" };

const keys: Key[] = [
  { id: "clear", label: "C", name: "Clear", action: "clear" },
  { id: "sign", label: "±", name: "Plus or minus", action: "sign" },
  { id: "percent", label: "%", name: "Percent", action: "percent" },
  { id: "divide", label: "÷", name: "Divide", op: "÷" },
  { id: "7", label: "7", name: "7", digit: "7" },
  { id: "8", label: "8", name: "8", digit: "8" },
  { id: "9", label: "9", name: "9", digit: "9" },
  { id: "multiply", label: "×", name: "Multiply", op: "×" },
  { id: "4", label: "4", name: "4", digit: "4" },
  { id: "5", label: "5", name: "5", digit: "5" },
  { id: "6", label: "6", name: "6", digit: "6" },
  { id: "subtract", label: "−", name: "Subtract", op: "-" },
  { id: "1", label: "1", name: "1", digit: "1" },
  { id: "2", label: "2", name: "2", digit: "2" },
  { id: "3", label: "3", name: "3", digit: "3" },
  { id: "add", label: "+", name: "Add", op: "+" },
  { id: "0", label: "0", name: "0", digit: "0" },
  { id: "dot", label: ".", name: "Decimal point", action: "dot" },
  { id: "back", label: "⌫", name: "Backspace", action: "back" },
  { id: "equals", label: "=", name: "Equals", action: "equals" },
];

const scienceKeys: Array<{ id: Science; label: string; name: string }> = [
  { id: "sin", label: "sin", name: "Sine" },
  { id: "cos", label: "cos", name: "Cosine" },
  { id: "tan", label: "tan", name: "Tangent" },
  { id: "sqrt", label: "sqrt", name: "Square root" },
  { id: "square", label: "x2", name: "Square" },
  { id: "recip", label: "1/x", name: "Reciprocal" },
  { id: "pi", label: "pi", name: "Pi" },
  { id: "log", label: "log", name: "Log" },
];

const modes: Array<{ id: Mode; label: string; name: string }> = [
  { id: "plain", label: "Plain", name: "Plain calculator" },
  { id: "tip", label: "Tip", name: "Tip calculator" },
  { id: "sci", label: "Sci", name: "Scientific calculator" },
];

const degreePlots: PlotKind[] = ["sin", "cos", "tan"];

function isPlotKind(name: Science): name is PlotKind {
  return name !== "pi";
}

function press(state: CalculatorState, key: Key): CalculatorState {
  if ("digit" in key) return inputDigit(state, key.digit);
  if ("op" in key) return inputOperator(state, key.op);
  if (key.action === "clear") return initialCalculator;
  if (key.action === "sign") return toggleSign(state);
  if (key.action === "percent") return inputPercent(state);
  if (key.action === "dot") return inputDot(state);
  if (key.action === "back") return backspace(state);

  return inputEquals(state);
}

function keyFromKeyboard(key: string): Key | null {
  if (key >= "0" && key <= "9") return keys.find((item) => "digit" in item && item.digit === key) ?? null;
  if (key === ".") return keys.find((item) => item.id === "dot") ?? null;
  if (key === "+") return keys.find((item) => item.id === "add") ?? null;
  if (key === "-") return keys.find((item) => item.id === "subtract") ?? null;
  if (key === "*" || key === "x" || key === "X") return keys.find((item) => item.id === "multiply") ?? null;
  if (key === "/") return keys.find((item) => item.id === "divide") ?? null;
  if (key === "%") return keys.find((item) => item.id === "percent") ?? null;
  if (key === "Enter" || key === "=") return keys.find((item) => item.id === "equals") ?? null;
  if (key === "Backspace") return keys.find((item) => item.id === "back") ?? null;
  if (key === "c" || key === "C") return keys.find((item) => item.id === "clear") ?? null;

  return null;
}

function tipFromDisplay(display: string): TipState {
  if (display === "nope" || Number.isNaN(Number(display))) return initialTip;

  return { ...initialTip, display };
}

function plainFromTip(tip: TipState): CalculatorState {
  if (tip.display === "nope") return { ...initialCalculator, display: "nope" };

  return { ...initialCalculator, display: tip.display, value: Number(tip.display) };
}

function drawPlot(canvas: HTMLCanvasElement, kind: PlotKind) {
  const context = canvas.getContext("2d");

  if (!context) return;

  const cells = plotCells(kind);
  const ink = "#241a40";
  const mint = "#bfffbf";
  const face = "#3a3644";

  context.fillStyle = face;
  context.fillRect(0, 0, GRAPH_COLUMNS, GRAPH_ROWS);
  context.fillStyle = mint;

  for (let index = 0; index < cells.length; index += 1) {
    if (!cells[index]) continue;

    context.fillRect(index % GRAPH_COLUMNS, Math.floor(index / GRAPH_COLUMNS), 1, 1);
  }

  // A quiet ink frame so the plot reads as a window inside the LCD
  context.fillStyle = ink;
  context.fillRect(0, 0, GRAPH_COLUMNS, 1);
  context.fillRect(0, GRAPH_ROWS - 1, GRAPH_COLUMNS, 1);
  context.fillRect(0, 0, 1, GRAPH_ROWS);
  context.fillRect(GRAPH_COLUMNS - 1, 0, 1, GRAPH_ROWS);
}

export default function Calculator() {
  const [mode, setMode] = useState<Mode>("plain");
  const [state, setState] = useState<CalculatorState>(initialCalculator);
  const [tip, setTip] = useState<TipState>(initialTip);
  const [plot, setPlot] = useState<PlotKind | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const plotRef = useRef<HTMLCanvasElement>(null);
  const backKey = keys.find((key) => key.id === "back");
  const countUse = useCountFirstUse("Calculator");

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const root = rootRef.current;
      const frame = root?.closest(".desktop-window");

      if (!root || !frame?.classList.contains("active")) return;
      if (!(event.target instanceof Node) || !frame.contains(event.target)) return;
      if (event.ctrlKey || event.metaKey || event.altKey) return;

      if (
        event.target instanceof HTMLButtonElement &&
        (event.key === "Enter" || event.key === " ")
      ) {
        return;
      }

      const key = keyFromKeyboard(event.key);

      if (!key) return;

      event.preventDefault();
      countUse();

      if (mode === "tip") {
        setTip((current) => {
          if ("digit" in key) return tipDigit(current, key.digit);
          if (!("action" in key)) return current;
          if (key.action === "clear") return initialTip;
          if (key.action === "sign") return tipSign(current);
          if (key.action === "dot") return tipDot(current);
          if (key.action === "back") return tipBackspace(current);
          if (key.action === "equals") return tipEquals(current);

          return current;
        });
        return;
      }

      if ("action" in key && key.action === "clear") setPlot(null);

      setState((current) => press(current, key));
    };

    document.addEventListener("keydown", onKeyDown);

    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mode, countUse]);

  useEffect(() => {
    if (mode !== "sci" || !plot || !plotRef.current) return;

    drawPlot(plotRef.current, plot);
  }, [mode, plot]);

  function chooseMode(next: Mode) {
    if (next === mode) return;

    if (mode === "tip") setState(plainFromTip(tip));
    if (next === "tip") setTip(tipFromDisplay(state.display));
    if (next !== "sci") setPlot(null);

    setMode(next);
  }

  function runScience(name: Science) {
    setState((current) => inputScience(current, name));

    if (isPlotKind(name)) setPlot(name);
  }

  const shown = mode === "tip" ? tip.display : state.display;
  const note =
    mode === "tip"
      ? tipStatus(tip)
      : mode === "sci"
        ? plot
          ? `${plotLabel(plot)}${degreePlots.includes(plot) ? " · Deg" : ""}`
          : "Degrees."
        : null;

  return (
    <div
      className={`calculator${mode === "sci" ? " is-sci" : ""}`}
      ref={rootRef}
      onClick={(event) => {
        if ((event.target as Element).closest("button")) countUse();
      }}
      onMouseDown={(event) => {
        // Focus stays on the window, so Enter means equals and not the last key clicked
        event.preventDefault();
        event.currentTarget.closest<HTMLElement>(".desktop-window")?.focus({ preventScroll: true });
      }}
    >
      <div className="calculator-modes" role="group" aria-label="Mode">
        {modes.map((item) => (
          <VintageButton
            key={item.id}
            type="button"
            variant="face"
            aria-label={item.name}
            data-track={`Calculator mode: ${item.label}`}
            aria-pressed={mode === item.id}
            onClick={() => chooseMode(item.id)}
          >
            {item.label}
          </VintageButton>
        ))}
      </div>

      <div className="calculator-screen">
        {mode === "sci" && (
          <div className="calculator-plot-frame">
            {plot ? (
              <canvas
                ref={plotRef}
                className="calculator-plot"
                width={GRAPH_COLUMNS}
                height={GRAPH_ROWS}
                role="img"
                aria-label={plotLabel(plot)}
              />
            ) : (
              <p className="calculator-plot-empty">Graph a key.</p>
            )}
          </div>
        )}

        <div className="calculator-readout">
          <div
            className={`lcd calculator-display${shown.length > 8 ? " is-long" : ""}`}
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {shown}
          </div>
          {backKey && (
            <VintageButton
              type="button"
              variant="face"
              className="calculator-back"
              aria-label={backKey.name}
              onClick={() => {
                if (mode === "tip") setTip((current) => tipBackspace(current));
                else setState((current) => press(current, backKey));
              }}
            >
              BS
            </VintageButton>
          )}
        </div>

        {note && <p className="calculator-note">{note}</p>}
      </div>

      {mode === "sci" && (
        <div className="calculator-science" role="group" aria-label="Scientific">
          {scienceKeys.map((item) => (
            <VintageButton
              key={item.id}
              type="button"
              variant="teal"
              aria-label={item.name}
              data-track={`Calculator: ${item.name}`}
              aria-pressed={plot === item.id}
              onClick={() => runScience(item.id)}
            >
              {item.label}
            </VintageButton>
          ))}
        </div>
      )}

      <div className="calculator-keys">
        {mode === "tip" ? (
          <TipKeys tip={tip} onChange={setTip} />
        ) : (
          keys
            .filter((key) => key.id !== "back")
            .map((key) => (
              <VintageButton
                key={key.id}
                type="button"
                variant={"op" in key || key.id === "equals" ? "teal" : "face"}
                className={key.id === "0" ? "calculator-wide" : undefined}
                aria-label={key.name}
                data-track={key.id === "clear" ? "Calculator: Clear" : undefined}
                onClick={() => {
                  if ("action" in key && key.action === "clear") setPlot(null);
                  setState((current) => press(current, key));
                }}
              >
                {key.id === "sign" ? <SignMark /> : key.label}
              </VintageButton>
            ))
        )}
      </div>
    </div>
  );
}

function TipKeys({ tip, onChange }: { tip: TipState; onChange: (next: TipState) => void }) {
  const rows: Array<Array<string | number>> = [
    ["7", "8", "9", 18],
    ["4", "5", "6", 20],
    ["1", "2", "3", 22],
  ];

  return (
    <>
      <VintageButton
        type="button"
        variant="face"
        className="calculator-wide"
        aria-label="Clear"
        data-track="Calculator: Clear"
        onClick={() => onChange(initialTip)}
      >
        C
      </VintageButton>
      <VintageButton type="button" variant="face" aria-label="Plus or minus" onClick={() => onChange(tipSign(tip))}>
        <SignMark />
      </VintageButton>
      <VintageButton
        type="button"
        variant="face"
        className="calculator-word"
        aria-label="Type a rate"
        aria-pressed={tip.typing === "rate" && tip.tip === null}
        onClick={() => onChange(tipRate(tip))}
      >
        Rate
      </VintageButton>
      {rows.map((row) =>
        row.map((cell) =>
          typeof cell === "number" ? (
            <RateButton key={cell} rate={cell} onChange={onChange} tip={tip} />
          ) : (
            <VintageButton
              key={cell}
              type="button"
              variant="face"
              aria-label={cell}
              onClick={() => onChange(tipDigit(tip, cell))}
            >
              {cell}
            </VintageButton>
          )
        )
      )}
      <VintageButton
        type="button"
        variant="face"
        className="calculator-wide"
        aria-label="0"
        onClick={() => onChange(tipDigit(tip, "0"))}
      >
        0
      </VintageButton>
      <VintageButton type="button" variant="face" aria-label="Decimal point" onClick={() => onChange(tipDot(tip))}>
        .
      </VintageButton>
      <VintageButton type="button" variant="teal" aria-label="Figure the tip" onClick={() => onChange(tipEquals(tip))}>
        =
      </VintageButton>
    </>
  );
}

function RateButton({
  rate,
  tip,
  onChange,
}: {
  rate: number;
  tip: TipState;
  onChange: (next: TipState) => void;
}) {
  return (
    <VintageButton
      type="button"
      variant="teal"
      className="calculator-word"
      aria-label={`${rate} percent`}
      onClick={() => onChange(tipPreset(tip, rate))}
    >
      {rate}%
    </VintageButton>
  );
}

function SignMark() {
  return (
    <svg viewBox="0 0 7 7" width="14" height="14" shapeRendering="crispEdges" aria-hidden="true">
      <path fill="currentColor" d="M3 0h1v1H3zM3 1h1v1H3zM1 2h5v1H1zM3 3h1v1H3zM1 5h5v1H1z" />
    </svg>
  );
}
