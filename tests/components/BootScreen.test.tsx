import { sendGTMEvent } from "@next/third-parties/google";
import { StrictMode } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import PageLoadWrapper from "@/components/PageLoadWrapper";
import { bootScript } from "@/lib/boot";
import { BOOT_LINES } from "@/lib/boot-messages";

jest.mock("@next/third-parties/google", () => ({ sendGTMEvent: jest.fn() }));

const firstLine = BOOT_LINES[0].text;
const lastLine = BOOT_LINES[BOOT_LINES.length - 1].text;

function renderBoot() {
  render(
    <StrictMode>
      <PageLoadWrapper>
        <p>desktop</p>
        <section className="desktop-window active" tabIndex={-1} aria-label="About" />
      </PageLoadWrapper>
    </StrictMode>,
  );
}

const advance = (ms: number) => act(() => jest.advanceTimersByTime(ms));

// Each line starts its own timer, so step in small slices.
function run(ms: number) {
  for (let elapsed = 0; elapsed < ms; elapsed += 10) advance(10);
}

const lineCount = () => document.querySelectorAll(".boot-line").length;
const desktop = () => screen.getByText("desktop").parentElement;

function expectDesktopReady() {
  expect(screen.queryByRole("status")).not.toBeInTheDocument();
  expect(desktop()).not.toHaveAttribute("inert");
  expect(screen.getByRole("region", { name: "About" })).toHaveFocus();
}

describe("boot screen", () => {
  const { matchMedia } = window;

  beforeEach(() => {
    jest.useFakeTimers();
    jest.mocked(sendGTMEvent).mockClear();
    sessionStorage.clear();
    delete document.documentElement.dataset.booted;
  });

  // Starts a fresh page in the same tab
  const reload = () => {
    cleanup();
    delete document.documentElement.dataset.booted;
    new Function(bootScript)();
    renderBoot();
  };

  it("plays once per visit", () => {
    renderBoot();
    run(4000);
    jest.mocked(sendGTMEvent).mockClear();
    reload();
    expectDesktopReady();
    fireEvent.keyDown(window, { key: "a" });
    expect(sendGTMEvent).not.toHaveBeenCalled();

    sessionStorage.clear();
    reload();
    expect(lineCount()).toBe(1);
  });

  it("still plays and ends when storage is blocked", () => {
    const blocked = () => {
      throw new Error("blocked");
    };
    jest.spyOn(Storage.prototype, "getItem").mockImplementation(blocked);
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(blocked);
    new Function(bootScript)();
    renderBoot();
    run(4000);
    expectDesktopReady();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
    window.matchMedia = matchMedia;
  });

  it("rolls lines over an inert desktop", () => {
    renderBoot();
    expect(desktop()).toHaveAttribute("inert");
    expect(screen.getByRole("status")).toHaveTextContent("robotOS is starting");
    expect(screen.getByText(firstLine)).toBeInTheDocument();
    expect(lineCount()).toBe(1);

    run(350);
    expect(lineCount()).toBe(2);
    run(180);
    expect(lineCount()).toBe(3);
  });

  it("shows every line, then reveals the desktop within four seconds", () => {
    renderBoot();
    run(3000);
    expect(screen.getByText(lastLine)).toBeInTheDocument();
    expect(lineCount()).toBe(BOOT_LINES.length);

    run(1000);
    expectDesktopReady();
    expect(jest.getTimerCount()).toBe(0);
    expect(jest.mocked(sendGTMEvent).mock.calls).toEqual([[{ event: "boot_finish" }]]);
  });

  it.each([
    ["key", () => fireEvent.keyDown(window, { key: "a" })],
    ["tap", () => fireEvent.pointerDown(document.body)],
  ])("skips on any %s", (_name, skip) => {
    renderBoot();
    skip();
    skip();
    expect(document.querySelector(".boot")).toHaveAttribute("data-closing");
    expect(jest.mocked(sendGTMEvent).mock.calls).toEqual([[{ event: "boot_skip" }]]);
    run(350);
    expectDesktopReady();
  });

  it("shows the whole log at once with reduced motion", () => {
    window.matchMedia = jest.fn().mockReturnValue({
      matches: true,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    });
    renderBoot();
    expect(lineCount()).toBe(BOOT_LINES.length);
    run(1500);
    expectDesktopReady();
    expect(jest.mocked(sendGTMEvent).mock.calls).toEqual([[{ event: "boot_finish" }]]);
  });
});
