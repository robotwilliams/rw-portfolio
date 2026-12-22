import { sendGTMEvent } from "@next/third-parties/google";
import { act, fireEvent, render, screen } from "@testing-library/react";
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

const aboutWindow = {
  title: "About",
  icon: "about" as const,
  index: 0,
  zIndex: 1,
  isActive: true,
  isMinimized: false,
  onActivate: jest.fn(),
  onMinimize: jest.fn(),
  onClose: jest.fn(),
  children: <p>Words</p>,
};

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
    render(<RetroWindow {...aboutWindow} />);
    const content = document.querySelector(".window-content")!;
    Object.defineProperty(content, "scrollHeight", { value: scrollHeight });
    Object.defineProperty(content, "clientHeight", { value: 300 });
    return content;
  }

  it("counts the halfway point once", () => {
    const content = renderWindow(1000);
    fireEvent.scroll(content, { target: { scrollTop: 100 } });
    expect(sendGTMEvent).not.toHaveBeenCalled();

    fireEvent.scroll(content, { target: { scrollTop: 200 } });
    fireEvent.scroll(content, { target: { scrollTop: 300 } });
    expect(events()).toEqual([{ event: "window_halfway", window_name: "About" }]);
  });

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

describe("time in a window", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  const wait = (seconds: number) => act(() => jest.advanceTimersByTime(seconds * 1000));
  const time = (window_name: string, seconds: number) => ({
    event: "window_time",
    window_name,
    seconds,
  });

  it("only runs while the window is in front", () => {
    const { rerender } = render(<RetroWindow {...aboutWindow} />);
    wait(9);
    rerender(<RetroWindow {...aboutWindow} isActive={false} />);
    wait(60);
    expect(sendGTMEvent).not.toHaveBeenCalled();

    rerender(<RetroWindow {...aboutWindow} />);
    wait(1);
    expect(events()).toEqual([time("About", 10)]);
  });

  it("waits for the boot screen", () => {
    render(
      <div inert>
        <RetroWindow {...aboutWindow} />
      </div>
    );
    wait(20);
    expect(sendGTMEvent).not.toHaveBeenCalled();
  });

  it("counts interest in a project after 30 seconds", () => {
    render(<RetroWindow {...aboutWindow} title="Evergreen" icon="folder" />);
    wait(200);
    expect(events()).toEqual([
      time("Evergreen", 10),
      time("Evergreen", 30),
      { event: "project_interest", project: "Evergreen" },
      time("Evergreen", 60),
      time("Evergreen", 180),
    ]);
  });
});
