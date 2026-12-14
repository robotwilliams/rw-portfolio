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

  it("runs the scientific keys in degrees", () => {
    expect(inputScience(enter("30"), "sin").display).toBe("0.5");
    expect(inputScience(enter("60"), "cos").display).toBe("0.5");
    expect(inputScience(enter("45"), "tan").display).toBe("1");
    expect(inputScience(enter("9"), "sqrt").display).toBe("3");
    expect(inputScience(enter("12"), "square").display).toBe("144");
    expect(inputScience(enter("4"), "recip").display).toBe("0.25");
    expect(inputScience(enter("100"), "log").display).toBe("2");
    expect(inputScience(initialCalculator, "pi").display).toBe("3.14159265");
  });

  it("says nope when a scientific key has no answer", () => {
    expect(inputScience(enter("0-1="), "sqrt").display).toBe("nope");
    expect(inputScience(enter("0"), "recip").display).toBe("nope");
    expect(inputScience(enter("0"), "log").display).toBe("nope");
  });

  it("uses a scientific result as the number on screen", () => {
    const pending = inputScience(enter("2+30"), "sin");

    expect(inputEquals(pending).display).toBe("2.5");
  });

  it("starts a new number after a scientific key", () => {
    const rooted = inputScience(enter("2+9"), "sqrt");

    expect(rooted).toMatchObject({ display: "3", fresh: true, unary: true });
    expect(enter("5", rooted).display).toBe("5");
    expect(backspace(rooted).display).toBe("3");
  });

  it("applies a waiting sum before the next operator after science", () => {
    const rooted = inputScience(enter("2+9"), "sqrt");

    expect(enter("*4=", rooted).display).toBe("20");
  });

  it("applies science when the result matches the stored number", () => {
    const squared = inputScience(enter("1+1"), "square");

    expect(enter("*4=", squared).display).toBe("8");
    expect(inputEquals(squared).display).toBe("2");
  });

  it("fits long decimals beside a big whole number", () => {
    expect(enter("1000/3=").display).toBe("333.3333333");
    expect(enter("10000000/3=").display).toBe("3333333.333");
    expect(enter("9999999999+0.6=").display).toBe("nope");
  });

  it("keeps the exact number behind a rounded display", () => {
    expect(enter("1/3=*3=").display).toBe("1");
    expect(inputScience(inputScience(enter("2"), "sqrt"), "square").display).toBe("2");
    expect(inputScience(enter("0.3-0.1-0.2="), "sqrt").display).toBe("0");
  });

  it("starts a new number after percent or equals", () => {
    expect(enter("50%3").display).toBe("3");
    expect(enter("5=3").display).toBe("3");
  });

  it("uses a sign changed right after an operator", () => {
    expect(enter("5+s=").display).toBe("0");
    expect(enter("5+s3=").display).toBe("8");
  });

  it("drops the sign when only a zero is left", () => {
    expect(enter("0.s<5").display).toBe("5");
  });

  it("has no tangent at a quarter turn, however many turns in", () => {
    for (const angle of ["90", "270", "450", "9999999990"]) {
      expect(inputScience(enter(angle), "tan").display).toBe("nope");
    }

    expect(inputScience(enter("180"), "sin").display).toBe("0");
    expect(inputScience(enter("3600000030"), "sin").display).toBe("0.5");
  });
});
