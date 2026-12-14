import { formatTemperature, getWeatherKind } from "@/lib/weather";

describe("weather", () => {
  it.each([
    [0, 20, "sunny"],
    [1, 20, "sunny"],
    [3, 20, "cloudy"],
    [45, 10, "fog"],
    [51, 10, "rain"],
    [67, 0, "sleet"],
    [75, -5, "snow"],
    [82, 15, "rain"],
    [86, -1, "snow"],
    [95, 20, "rain"],
    [99, 20, "hail"],
  ])("reads code %i at %i degrees as %s", (code, celsius, kind) => {
    expect(getWeatherKind(code, celsius)).toBe(kind);
  });

  it("calls a dry day at or below freezing cold", () => {
    expect(getWeatherKind(0, 0)).toBe("cold");
    expect(getWeatherKind(3, -4)).toBe("cold");
    expect(getWeatherKind(0, 0.1)).toBe("sunny");
  });

  it("is clear, not sunny, after dark", () => {
    expect(getWeatherKind(0, 10, false)).toBe("clear");
    expect(getWeatherKind(61, 10, false)).toBe("rain");
  });

  it("shows Fahrenheit in the US and Celsius elsewhere", () => {
    expect(formatTemperature(8.4, "US")).toBe("47°F");
    expect(formatTemperature(8.4, "CA")).toBe("8°C");
    expect(formatTemperature(-0.2, null)).toBe("0°C");
  });
});
