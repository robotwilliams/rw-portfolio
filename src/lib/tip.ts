// A bill, a rate, and the tip. The screen shows the total once the rate is known.

export type TipState = {
  display: string;
  bill: number | null;
  typing: "bill" | "rate";
  tip: string | null;
  /** The next digit starts a new bill. */
  fresh: boolean;
};

const MAX_DIGITS = 8;

export const initialTip: TipState = {
  display: "0",
  bill: null,
  typing: "bill",
  tip: null,
  fresh: true,
};

function money(value: number): string {
  if (!Number.isFinite(value)) return "nope";

  const cents = Math.round((value + Number.EPSILON) * 100) / 100;

  if (cents < 0 || cents >= 1e8) return "nope";

  return cents.toFixed(2);
}

function finish(bill: number, rate: number): TipState {
  if (bill < 0 || rate < 0) return { ...initialTip, display: "nope" };

  // Whole cents, with a tiny nudge so an exact half cent always rounds up
  const cents = Math.round(bill * 100);
  const tip = money(Math.round((cents * rate) / 100 + 1e-6) / 100);

  if (tip === "nope") return { ...initialTip, display: "nope" };

  const display = money(cents / 100 + Number(tip));

  if (display === "nope") return { ...initialTip, display: "nope" };

  return { display, bill, typing: "bill", tip, fresh: true };
}

function newBill(display: string): TipState {
  return { ...initialTip, display, fresh: false };
}

export function tipDigit(state: TipState, digit: string): TipState {
  if (state.fresh) return newBill(digit);
  if (state.display === "0") return { ...state, display: digit };

  const digits = state.display.replace("-", "").replace(".", "");

  if (digits.length >= MAX_DIGITS) return state;

  return { ...state, display: state.display + digit };
}

export function tipDot(state: TipState): TipState {
  if (state.fresh) return newBill("0.");
  if (state.display.includes(".")) return state;

  return { ...state, display: `${state.display}.` };
}

export function tipBackspace(state: TipState): TipState {
  if (state.display === "nope" || state.tip !== null) return initialTip;

  const next = state.display.slice(0, -1);

  return { ...state, display: /^-?0?$/.test(next) ? "0" : next, fresh: false };
}

export function tipSign(state: TipState): TipState {
  if (state.display === "nope" || state.display === "0" || state.tip !== null) return state;

  const display = state.display.startsWith("-") ? state.display.slice(1) : `-${state.display}`;

  return { ...state, display };
}

export function tipPreset(state: TipState, rate: number): TipState {
  if (state.typing === "rate" && state.bill !== null) return finish(state.bill, rate);
  if (state.display === "nope") return state;
  if (state.tip !== null && state.bill !== null) return finish(state.bill, rate);

  return finish(Number(state.display), rate);
}

export function tipRate(state: TipState): TipState {
  if (state.display === "nope") return state;
  if (state.typing === "rate") return state;

  const bill = state.tip !== null && state.bill !== null ? state.bill : Number(state.display);

  if (!Number.isFinite(bill)) return state;

  return { display: "0", bill, typing: "rate", tip: null, fresh: false };
}

export function tipEquals(state: TipState): TipState {
  if (state.typing !== "rate" || state.bill === null || state.display === "nope") return state;

  return finish(state.bill, Number(state.display));
}

export function tipStatus(state: TipState): string {
  if (state.display === "nope") return "That will not work.";
  if (state.tip !== null) return `Tip ${state.tip}`;
  if (state.typing === "rate") return "The rate.";

  return "The bill.";
}
