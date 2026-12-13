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
} from "@/lib/calculator";

function enter(keys: string, start: CalculatorState = initialCalculator) {
  return keys.split("").reduce((state, key) => {
    if (key >= "0" && key <= "9") return inputDigit(state, key);
    if (key === ".") return inputDot(state);
    if (key === "+") return inputOperator(state, "+");
    if (key === "-") return inputOperator(state, "-");
    if (key === "*") return inputOperator(state, "×");
    if (key === "/") return inputOperator(state, "÷");
    if (key === "=") return inputEquals(state);
    if (key === "%") return inputPercent(state);
    if (key === "s") return toggleSign(state);
    if (key === "<") return backspace(state);

    return state;
  }, start);
}

describe("calculator", () => {
  it("adds, subtracts, multiplies and divides", () => {
    expect(enter("2+3=").display).toBe("5");
    expect(enter("9-4=").display).toBe("5");
    expect(enter("2*3*4=").display).toBe("24");
    expect(enter("8/2=").display).toBe("4");
  });

  it("repeats the first number when equals is pressed early", () => {
    expect(enter("2+=").display).toBe("4");
  });

  it("replaces an operator that has not been used yet", () => {
    expect(enter("2+*3=").display).toBe("6");
  });

  it("says nope when a number will not divide", () => {
    expect(enter("1/0=").display).toBe("nope");
    expect(enter("5", enter("1/0=")).display).toBe("5");
  });

  it("says nope when the result is too long", () => {
    expect(enter("9999999999+1=").display).toBe("nope");
  });

  it("keeps a small result that still fits", () => {
    expect(enter("1/10000000=").display).toBe("0.0000001");
  });

  it("uses the percent as the number on screen", () => {
    expect(enter("5+5%=").display).toBe("5.05");
  });

  it("leaves a waiting sum alone when backspace has nothing to delete", () => {
    expect(enter("2+<")).toMatchObject({ display: "2", operator: "+" });
  });

  it("keeps a decimal and ignores a second dot", () => {
    expect(enter("0.5+0.5=").display).toBe("1");
    expect(enter("1.2.3").display).toBe("1.23");
  });

  it("toggles the sign and turns a percent into a fraction", () => {
    expect(enter("5s").display).toBe("-5");
    expect(enter("5ss").display).toBe("5");
    expect(enter("50%").display).toBe("0.5");
  });

  it("deletes the last digit and clears back to zero", () => {
    expect(enter("12<").display).toBe("1");
    expect(enter("1<").display).toBe("0");
  });
});
