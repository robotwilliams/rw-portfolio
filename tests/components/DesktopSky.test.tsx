import { act, fireEvent, render, screen } from "@testing-library/react";
import DesktopSky from "@/components/DesktopSky";

const renderSky = async (weather: unknown, hour = 14) => {
  jest.useFakeTimers({ now: new Date(2026, 0, 1, hour) });
  jest.mocked(fetch).mockResolvedValue({ json: async () => weather } as Response);
  const { container } = render(<DesktopSky />);
  await act(async () => {});
  return container.querySelector(".sky");
};

afterEach(() => jest.useRealTimers());

describe("weather in the sky", () => {
  it("shows the weather in the scenery and in words", async () => {
    const sky = await renderSky({ kind: "snow", temperature: "30°F", place: "Bristol, UK" });
    expect(sky).toHaveAttribute("data-weather", "snow");

    expect(screen.queryByText("30°F")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Weather in your area" }));
    expect(screen.getByRole("complementary", { name: "Weather" })).toHaveTextContent(
      "30°F SnowyWeather in your areaBristol, UK"
    );

    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("complementary")).not.toBeInTheDocument();
  });

  it("calls a sunny sky clear at night", async () => {
    await renderSky({ kind: "sunny", temperature: "60°F" }, 23);
    fireEvent.click(screen.getByRole("button", { name: "Weather in your area" }));
    expect(screen.getByRole("complementary", { name: "Weather" })).toHaveTextContent("60°F Clear");
  });

  it("leaves the sky alone when the weather is unknown", async () => {
    const sky = await renderSky(null);
    expect(sky).not.toHaveAttribute("data-weather");
    expect(screen.queryByRole("button", { name: "Weather in your area" })).not.toBeInTheDocument();
  });
});
