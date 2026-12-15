import { sendGTMEvent } from "@next/third-parties/google";
import { fireEvent, render, screen } from "@testing-library/react";
import Calculator from "@/components/Calculator";
import Controls from "@/components/Controls";
import RetroWindow from "@/components/RetroWindow";

jest.mock("@next/third-parties/google", () => ({ sendGTMEvent: jest.fn() }));

beforeEach(() => jest.mocked(sendGTMEvent).mockClear());

const events = () =>
  jest.mocked(sendGTMEvent).mock.calls.map(([data]) => data as { event: string });

function renderCalculator() {
  render(
    <section className="desktop-window active" tabIndex={-1} aria-label="Calculator">
      <Calculator />
    </section>
  );
}

describe("app use", () => {
  it("counts the Calculator once, by click or by keyboard", () => {
    renderCalculator();
    fireEvent.keyDown(screen.getByRole("region"), { key: "7" });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    expect(events()).toEqual([{ event: "app_use", app: "Calculator" }]);
  });

  it("does not count keys typed outside the Calculator", () => {
    renderCalculator();
    fireEvent.keyDown(document.body, { key: "7" });
    expect(sendGTMEvent).not.toHaveBeenCalled();
  });

  it("names Calculator modes but not number keys", () => {
    renderCalculator();
    const button = (name: string) => screen.getByRole("button", { name });
    expect(button("Tip calculator")).toHaveAttribute("data-track", "Calculator mode: Tip");
    expect(button("Clear")).toHaveAttribute("data-track", "Calculator: Clear");
    expect(button("7")).not.toHaveAttribute("data-track");
  });

  it("counts Controls once", () => {
    render(<Controls />);
    const weather = screen.getByRole("combobox", { name: "Weather" });
    fireEvent.change(weather, { target: { value: "rain" } });
    fireEvent.change(weather, { target: { value: "snow" } });
    expect(events().filter(({ event }) => event === "app_use")).toEqual([
      { event: "app_use", app: "Controls" },
    ]);
  });
});

describe("reading a window", () => {
  let reveal: (isIntersecting: boolean) => void;

  beforeEach(() => {
    window.IntersectionObserver = jest.fn((callback) => {
      reveal = (isIntersecting) =>
        callback([{ isIntersecting } as IntersectionObserverEntry], {} as IntersectionObserver);
      return { observe: jest.fn(), disconnect: jest.fn() };
    }) as unknown as typeof IntersectionObserver;
  });

  function renderWindow(scrollHeight: number) {
    render(
      <RetroWindow
        title="About"
        icon="about"
        index={0}
        zIndex={1}
        isActive
        isMinimized={false}
        onActivate={jest.fn()}
        onMinimize={jest.fn()}
        onClose={jest.fn()}
      >
        <p>Words</p>
      </RetroWindow>
    );
    const content = document.querySelector(".window-content")!;
    Object.defineProperty(content, "scrollHeight", { value: scrollHeight });
    Object.defineProperty(content, "clientHeight", { value: 300 });
  }

  it("counts when the end comes into view", () => {
    renderWindow(900);
    reveal(false);
    expect(sendGTMEvent).not.toHaveBeenCalled();

    reveal(true);
    expect(sendGTMEvent).toHaveBeenCalledWith({ event: "window_read", window_name: "About" });
  });

  it("does not count a window too short to scroll", () => {
    renderWindow(300);
    reveal(true);
    expect(sendGTMEvent).not.toHaveBeenCalled();
  });
});
