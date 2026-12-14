import {
  initialTip,
  tipBackspace,
  tipDigit,
  tipDot,
  tipEquals,
  tipPreset,
  tipRate,
  tipStatus,
} from "@/lib/tip";

function bill(keys: string, start = initialTip) {
  return keys.split("").reduce((state, key) => {
    if (key >= "0" && key <= "9") return tipDigit(state, key);
    if (key === ".") return tipDot(state);
    if (key === "<") return tipBackspace(state);

    return state;
  }, start);
}

describe("tip", () => {
  it("adds a preset rate to the bill", () => {
    const paid = tipPreset(bill("40"), 20);

    expect(paid.display).toBe("48.00");
    expect(paid.tip).toBe("8.00");
    expect(tipStatus(paid)).toBe("Tip 8.00");
  });

  it("rounds the tip to the cent", () => {
    const paid = tipPreset(bill("33.33"), 18);

    expect(paid.tip).toBe("6.00");
    expect(paid.display).toBe("39.33");
  });

  it("takes a typed rate", () => {
    const ready = bill("22", tipRate(bill("50")));

    expect(tipStatus(ready)).toBe("The rate.");
    expect(tipEquals(ready)).toMatchObject({ display: "61.00", tip: "11.00" });
  });

  it("starts a new bill after a total", () => {
    const paid = tipPreset(bill("40"), 15);

    expect(tipDigit(paid, "8").display).toBe("8");
    expect(tipStatus(tipDigit(paid, "8"))).toBe("The bill.");
  });

  it("keeps the bill when another preset follows a total", () => {
    const paid = tipPreset(bill("40"), 20);
    const again = tipPreset(paid, 15);

    expect(again).toMatchObject({ display: "46.00", tip: "6.00" });
  });

  it("starts a new bill after a number carried over from the calculator", () => {
    const carried = { ...initialTip, display: "0.96279129" };

    expect(bill("40", carried).display).toBe("40");
    expect(tipPreset(carried, 20)).toMatchObject({ display: "1.15", tip: "0.19" });
  });

  it("says nope for a negative bill", () => {
    const paid = tipPreset({ ...bill("5"), display: "-5" }, 20);

    expect(paid.display).toBe("nope");
    expect(tipStatus(paid)).toBe("That will not work.");
  });

  it("rounds a half cent up at any typed rate", () => {
    expect(tipEquals(bill("15", tipRate(bill("4.10"))))).toMatchObject({ display: "4.72", tip: "0.62" });
    expect(tipEquals(bill("25", tipRate(bill("0.58"))))).toMatchObject({ display: "0.73", tip: "0.15" });
    expect(tipEquals(bill("4.35", tipRate(bill("30"))))).toMatchObject({ display: "31.31", tip: "1.31" });
    expect(tipEquals(bill("33.3", tipRate(bill("15"))))).toMatchObject({ display: "20.00", tip: "5.00" });
  });
});
