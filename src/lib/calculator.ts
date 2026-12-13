// A four-function calculator. The display says "nope" when the math will not fit.

export type Operator = "+" | "-" | "×" | "÷";

export type CalculatorState = {
  display: string;
  stored: number | null;
  operator: Operator | null;
  /** The next digit starts a new number. */
  fresh: boolean;
  /** The display came from a science key, so it counts as the right side. */
  unary: boolean;
};

const MAX_DIGITS = 10;

export const initialCalculator: CalculatorState = {
  display: "0",
  stored: null,
  operator: null,
  fresh: true,
  unary: false,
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
    return { ...state, display: digit, fresh: false, unary: false };
  }

  if (state.display.replace("-", "").replace(".", "").length >= MAX_DIGITS) return state;

  return { ...state, display: state.display + digit, unary: false };
}

export function inputDot(state: CalculatorState): CalculatorState {
  if (state.fresh || state.display === "nope") {
    return { ...state, display: "0.", fresh: false, unary: false };
  }

  if (state.display.includes(".")) return state;

  return { ...state, display: `${state.display}.`, unary: false };
}

export function inputOperator(state: CalculatorState, operator: Operator): CalculatorState {
  if (state.display === "nope") return state;

  // Just picked an operator, or swapped one. A science result is a real right side.
  if (state.fresh && !state.unary && state.operator && state.stored !== null) {
    return { ...state, operator };
  }

  const current = Number(state.display);

  if (state.operator && state.stored !== null && (!state.fresh || state.unary)) {
    const display = apply(state.stored, state.operator, current);

    if (display === "nope") return failed(display);

    return { display, stored: Number(display), operator, fresh: true, unary: false };
  }

  return { ...state, stored: current, operator, fresh: true, unary: false };
}

export function inputEquals(state: CalculatorState): CalculatorState {
  if (!state.operator || state.stored === null || state.display === "nope") return state;

  // After +, the left number is still on screen. After a science key, a new
  // number is on screen even when fresh is true.
  const right = state.fresh && !state.unary ? state.stored : Number(state.display);
  const display = apply(state.stored, state.operator, right);

  if (display === "nope") return failed(display);

  return { display, stored: null, operator: null, fresh: true, unary: false };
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

  return { ...state, display, fresh: false, unary: false };
}

export type Science = "sin" | "cos" | "tan" | "sqrt" | "square" | "recip" | "pi" | "log";

function scienceValue(name: Science, current: number): number | null {
  if (name === "pi") return Math.PI;
  if (name === "sin") return Math.sin((current * Math.PI) / 180);
  if (name === "cos") return Math.cos((current * Math.PI) / 180);
  if (name === "tan") return Math.tan((current * Math.PI) / 180);
  if (name === "sqrt") return current < 0 ? null : Math.sqrt(current);
  if (name === "square") return current * current;
  if (name === "recip") return current === 0 ? null : 1 / current;
  if (current <= 0) return null;

  return Math.log10(current);
}

// Works on the number on screen. Degrees, not radians.
export function inputScience(state: CalculatorState, name: Science): CalculatorState {
  if (name !== "pi" && state.display === "nope") return state;

  const current = name === "pi" ? 0 : Number(state.display);
  const value = scienceValue(name, current);

  if (value === null) return failed("nope");

  const display = format(value);

  if (display === "nope") return failed(display);

  return { ...state, display, fresh: true, unary: true };
}

export function backspace(state: CalculatorState): CalculatorState {
  if (state.display === "nope") return initialCalculator;
  if (state.fresh) return state;

  const next = state.display.slice(0, -1);

  if (next === "" || next === "-") return { ...state, display: "0" };

  return { ...state, display: next };
}
