// A four-function calculator. The display says "nope" when the math will not fit.

export type Operator = "+" | "-" | "×" | "÷";

export type CalculatorState = {
  display: string;
  /** The exact number behind the display, so rounding never piles up. */
  value: number;
  stored: number | null;
  operator: Operator | null;
  /** The next digit starts a new number. */
  fresh: boolean;
  /** The display came from science, percent or sign, so it counts as the right side. */
  unary: boolean;
};

const MAX_DIGITS = 10;

export const initialCalculator: CalculatorState = {
  display: "0",
  value: 0,
  stored: null,
  operator: null,
  fresh: true,
  unary: false,
};

function format(value: number): string {
  if (!Number.isFinite(value) || Math.abs(value) >= 10 ** MAX_DIGITS) return "nope";

  // Long decimals are cut to the digits that fit beside the whole number
  const whole = Math.trunc(Math.abs(value)).toString().length;
  const fixed = value.toFixed(Math.min(8, MAX_DIGITS - whole));
  const text = fixed.includes(".") ? fixed.replace(/\.?0+$/, "") : fixed;

  if (text === "-0") return "0";

  return text.replace(/[-.]/g, "").length > MAX_DIGITS ? "nope" : text;
}

function apply(left: number, operator: Operator, right: number): number {
  if (operator === "+") return left + right;
  if (operator === "-") return left - right;
  if (operator === "×") return left * right;

  return left / right;
}

// Puts an answer on screen
function show(state: CalculatorState, value: number): CalculatorState {
  const display = format(value);

  if (display === "nope") return { ...initialCalculator, display };

  return { ...state, display, value: display === "0" ? 0 : value, fresh: true };
}

// Puts a typed number on screen
function typed(state: CalculatorState, display: string): CalculatorState {
  return { ...state, display, value: Number(display), fresh: false, unary: false };
}

export function inputDigit(state: CalculatorState, digit: string): CalculatorState {
  if (state.fresh || state.display === "nope" || state.display === "0") {
    return typed(state, digit);
  }

  if (state.display.replace("-", "").replace(".", "").length >= MAX_DIGITS) return state;

  return typed(state, state.display + digit);
}

export function inputDot(state: CalculatorState): CalculatorState {
  if (state.fresh || state.display === "nope") {
    return typed(state, "0.");
  }

  if (state.display.includes(".")) return state;

  return typed(state, `${state.display}.`);
}

export function inputOperator(state: CalculatorState, operator: Operator): CalculatorState {
  if (state.display === "nope") return state;

  // Just picked an operator, or swapped one. A science result is a real right side.
  if (state.fresh && !state.unary && state.operator && state.stored !== null) {
    return { ...state, operator };
  }

  const answer = inputEquals(state);

  if (answer.display === "nope") return answer;

  return { ...answer, stored: answer.value, operator, fresh: true, unary: false };
}

export function inputEquals(state: CalculatorState): CalculatorState {
  if (state.display === "nope") return state;
  if (!state.operator || state.stored === null) return { ...state, fresh: true };

  // After +, the left number is still on screen. After a science key, a new
  // number is on screen even when fresh is true.
  const right = state.fresh && !state.unary ? state.stored : state.value;

  return show(initialCalculator, apply(state.stored, state.operator, right));
}

export function toggleSign(state: CalculatorState): CalculatorState {
  if (state.display === "nope" || state.display === "0") return state;

  const display = state.display.startsWith("-") ? state.display.slice(1) : `-${state.display}`;

  return { ...state, display, value: -state.value, unary: state.fresh };
}

export function inputPercent(state: CalculatorState): CalculatorState {
  if (state.display === "nope") return state;

  return show({ ...state, unary: true }, state.value / 100);
}

export type Science = "sin" | "cos" | "tan" | "sqrt" | "square" | "recip" | "pi" | "log";

function radians(degrees: number): number {
  return ((degrees % 360) * Math.PI) / 180;
}

// Degrees, not radians. The keys and the graph both use this. No answer is NaN or Infinity.
export function scienceValue(name: Science, current: number): number {
  if (name === "pi") return Math.PI;
  if (name === "sin") return Math.sin(radians(current));
  if (name === "cos") return Math.cos(radians(current));
  if (name === "tan") return Math.abs(current % 180) === 90 ? NaN : Math.tan(radians(current));
  if (name === "sqrt") return Math.sqrt(current);
  if (name === "square") return current * current;
  if (name === "recip") return 1 / current;

  return Math.log10(current);
}

// Works on the number on screen
export function inputScience(state: CalculatorState, name: Science): CalculatorState {
  if (name !== "pi" && state.display === "nope") return state;

  return show({ ...state, unary: true }, scienceValue(name, state.value));
}

export function backspace(state: CalculatorState): CalculatorState {
  if (state.display === "nope") return initialCalculator;
  if (state.fresh) return state;

  const next = state.display.slice(0, -1);

  return typed(state, /^-?0?$/.test(next) ? "0" : next);
}
