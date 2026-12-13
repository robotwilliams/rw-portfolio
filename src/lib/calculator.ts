// A four-function calculator. The display says "nope" when the math will not fit.

export type Operator = "+" | "-" | "×" | "÷";

export type CalculatorState = {
  display: string;
  stored: number | null;
  operator: Operator | null;
  /** The next digit starts a new number. */
  fresh: boolean;
};

const MAX_DIGITS = 10;

export const initialCalculator: CalculatorState = {
  display: "0",
  stored: null,
  operator: null,
  fresh: true,
};

function format(value: number): string {
  if (!Number.isFinite(value)) return "nope";

  const rounded = Math.round((value + Number.EPSILON) * 1e8) / 1e8;

  if (Object.is(rounded, -0) || Math.abs(rounded) < 1e-8) return "0";

  const text = rounded.toFixed(8).replace(/0+$/, "").replace(/\.$/, "");

  if (text.includes("e")) return "nope";

  const digits = text.replace("-", "").replace(".", "");

  if (digits.length > MAX_DIGITS) return "nope";

  return text;
}

function apply(left: number, operator: Operator, right: number): string {
  if (operator === "+") return format(left + right);
  if (operator === "-") return format(left - right);
  if (operator === "×") return format(left * right);
  if (right === 0) return "nope";

  return format(left / right);
}

function failed(display: string): CalculatorState {
  return { ...initialCalculator, display };
}

export function inputDigit(state: CalculatorState, digit: string): CalculatorState {
  if (state.fresh || state.display === "nope" || state.display === "0") {
    return { ...state, display: digit, fresh: false };
  }

  if (state.display.replace("-", "").replace(".", "").length >= MAX_DIGITS) return state;

  return { ...state, display: state.display + digit };
}

export function inputDot(state: CalculatorState): CalculatorState {
  if (state.fresh || state.display === "nope") {
    return { ...state, display: "0.", fresh: false };
  }

  if (state.display.includes(".")) return state;

  return { ...state, display: `${state.display}.` };
}

export function inputOperator(state: CalculatorState, operator: Operator): CalculatorState {
  if (state.display === "nope") return state;

  if (state.fresh && state.operator && state.stored !== null) {
    return { ...state, operator };
  }

  const current = Number(state.display);

  if (state.operator && state.stored !== null && !state.fresh) {
    const display = apply(state.stored, state.operator, current);

    if (display === "nope") return failed(display);

    return { display, stored: Number(display), operator, fresh: true };
  }

  return { ...state, stored: current, operator, fresh: true };
}

export function inputEquals(state: CalculatorState): CalculatorState {
  if (!state.operator || state.stored === null || state.display === "nope") return state;

  const right = state.fresh ? state.stored : Number(state.display);
  const display = apply(state.stored, state.operator, right);

  if (display === "nope") return failed(display);

  return { display, stored: null, operator: null, fresh: true };
}

export function toggleSign(state: CalculatorState): CalculatorState {
  if (state.display === "nope" || state.display === "0") return state;

  const display = state.display.startsWith("-") ? state.display.slice(1) : `-${state.display}`;

  return { ...state, display };
}

export function inputPercent(state: CalculatorState): CalculatorState {
  if (state.display === "nope") return state;

  const display = format(Number(state.display) / 100);

  if (display === "nope") return failed(display);

  return { ...state, display, fresh: false };
}

export function backspace(state: CalculatorState): CalculatorState {
  if (state.display === "nope") return initialCalculator;
  if (state.fresh) return state;

  const next = state.display.slice(0, -1);

  if (next === "" || next === "-") return { ...state, display: "0" };

  return { ...state, display: next };
}
