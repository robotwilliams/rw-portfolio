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
  toggleSign,
  type CalculatorState,
  type Operator,
} from "@/lib/calculator";
import VintageButton from "./VintageButton";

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

export default function Calculator() {
  const [state, setState] = useState<CalculatorState>(initialCalculator);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const root = rootRef.current;
      const frame = root?.closest(".desktop-window");

      if (!root || !frame?.classList.contains("active")) return;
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
      setState((current) => press(current, key));
    };

    document.addEventListener("keydown", onKeyDown);

    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const backKey = keys.find((key) => key.id === "back");

  return (
    <div className="calculator" ref={rootRef}>
      <div className="calculator-well">
        <div
          className={`lcd calculator-display${state.display.length > 8 ? " is-long" : ""}`}
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {state.display}
        </div>
        {backKey && (
          <VintageButton
            type="button"
            variant="face"
            className="calculator-back"
            aria-label={backKey.name}
            onClick={() => setState((current) => press(current, backKey))}
          >
            BS
          </VintageButton>
        )}
      </div>
      <div className="calculator-keys">
        {keys
          .filter((key) => key.id !== "back")
          .map((key) => (
            <VintageButton
              key={key.id}
              type="button"
              variant={"op" in key || key.id === "equals" ? "teal" : "face"}
              className={key.id === "0" ? "calculator-zero" : undefined}
              aria-label={key.name}
              onClick={() => setState((current) => press(current, key))}
            >
              {key.id === "sign" ? (
                <svg viewBox="0 0 7 7" width="14" height="14" shapeRendering="crispEdges" aria-hidden="true">
                  <path fill="currentColor" d="M3 0h1v1H3zM3 1h1v1H3zM1 2h5v1H1zM1 4h5v1H1z" />
                </svg>
              ) : (
                key.label
              )}
            </VintageButton>
          ))}
      </div>
    </div>
  );
}
