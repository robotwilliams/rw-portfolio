import { sendGTMEvent } from "@next/third-parties/google";
import { fireEvent, render, screen } from "@testing-library/react";
import RetroDesktop from "@/components/RetroDesktop";
import { CONTACT_EMAIL, NOTE } from "@/lib/site";
import { mockContent, mockProject } from "../__mocks__/content";

jest.mock("@next/third-parties/google", () => ({ sendGTMEvent: jest.fn() }));

let mockPath = "/";
jest.mock("next/navigation", () => ({ usePathname: () => mockPath }));

const projects = [mockProject({ title: "Edgewater Landscapes LLC", featured: true })];
const content = mockContent({ projects });

beforeEach(() => jest.mocked(sendGTMEvent).mockClear());

const events = () =>
  jest.mocked(sendGTMEvent).mock.calls.map(([data]) => data as { event: string });
const windowOpens = () => events().filter(({ event }) => event === "window_open");

describe("desktop", () => {
  it("opens the window for the address", () => {
    mockPath = "/about";
    render(<RetroDesktop content={content} />);
    expect(screen.getByRole("region", { name: "About" })).toBeInTheDocument();
  });

  it("opens one window per app and closes it again", () => {
    mockPath = "/";
    render(<RetroDesktop content={content} />);
    const icon = screen.getByRole("link", { name: "Contact" });
    fireEvent.click(icon);
    fireEvent.click(icon);
    expect(screen.getAllByRole("region", { name: "Contact" })).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Close Contact window" }));
    expect(screen.queryByRole("region", { name: "Contact" })).not.toBeInTheDocument();
  });

  it("counts a window when it opens, not when it comes back to the front", () => {
    mockPath = "/about";
    render(<RetroDesktop content={content} />);
    expect(sendGTMEvent).not.toHaveBeenCalled();

    const icon = screen.getByRole("link", { name: "Services" });
    fireEvent.click(icon);
    fireEvent.click(screen.getByRole("button", { name: "Minimize Services window" }));
    fireEvent.click(icon);
    expect(windowOpens()).toEqual([
      { event: "window_open", window_name: "Services", opened_from: "Desktop", open_number: 1 },
    ]);

    fireEvent.click(screen.getByRole("button", { name: "Close Services window" }));
    fireEvent.click(icon);
    expect(windowOpens()).toHaveLength(2);
  });

  it("counts where a window was opened from", () => {
    mockPath = "/about";
    render(<RetroDesktop content={content} />);
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    fireEvent.click(screen.getByRole("button", { name: "Contact" }));
    fireEvent.click(screen.getByRole("button", { name: "System tray" }));
    fireEvent.click(screen.getByRole("button", { name: "Calculator" }));
    expect(windowOpens()).toEqual([
      { event: "window_open", window_name: "Contact", opened_from: "Start menu", open_number: 1 },
      { event: "window_open", window_name: "Calculator", opened_from: "Tray menu", open_number: 2 },
    ]);
  });

  it("counts named buttons with the place they were pressed", () => {
    mockPath = "/about";
    render(<RetroDesktop content={content} />);
    fireEvent.click(screen.getByRole("button", { name: "Minimize About window" }));
    fireEvent.click(screen.getByRole("button", { name: "What I'm up to" }));
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    expect(events()).toEqual([
      { event: "button_click", button_name: "Minimize", source_window: "About" },
      { event: "button_click", button_name: "What I'm up to", source_window: "Desktop" },
      { event: "start_menu_open" },
    ]);
  });

  it("clears the details of the last event", () => {
    mockPath = "/about";
    render(<RetroDesktop content={content} />);
    fireEvent.click(screen.getByRole("link", { name: "Services" }));
    fireEvent.click(screen.getByRole("button", { name: "Start" }));
    const [open, start] = events();
    expect(open).toMatchObject({ window_name: "Services" });
    expect(Object.keys(start)).toContain("window_name");
    expect(start).toMatchObject({ event: "start_menu_open", window_name: undefined });
  });

  it("counts a run of quick clicks once, but not on words or in the Calculator", () => {
    mockPath = "/about";
    render(<RetroDesktop content={content} />);
    const clickFast = (el: Element) =>
      [1, 2, 3, 4, 5, 6].forEach((detail) =>
        fireEvent.click(el, { detail, clientX: 5, clientY: 5 })
      );
    const rapid = () => events().filter(({ event }) => event === "rapid_clicks");

    clickFast(screen.getByRole("heading", { name: "About" }));
    expect(rapid()).toEqual([]);

    fireEvent.click(document.querySelector(".page-body")!, { detail: 1, clientX: 400 });
    clickFast(document.querySelector(".page-body")!);
    expect(rapid()).toEqual([
      { event: "rapid_clicks", button_name: "Not a button", source_window: "About" },
    ]);

    fireEvent.click(screen.getByRole("button", { name: "System tray" }));
    fireEvent.click(screen.getByRole("button", { name: "Calculator" }));
    clickFast(screen.getByRole("button", { name: "7" }));
    expect(rapid()).toHaveLength(1);
  });

  it("counts clicks on things that only look like buttons", () => {
    mockPath = "/work";
    const { container } = render(<RetroDesktop content={content} />);
    fireEvent.click(container.querySelector(".info-card strong")!);
    expect(events()).toEqual([
      {
        event: "dead_click",
        button_name: expect.stringMatching(/^Category: /),
        source_window: "Work",
      },
    ]);
  });

  it("counts copied text without the words", () => {
    mockPath = "/about";
    render(<RetroDesktop content={content} />);
    const words = screen.getByText("About words");
    fireEvent.copy(words);
    expect(sendGTMEvent).not.toHaveBeenCalled();

    getSelection()?.selectAllChildren(words);
    fireEvent.copy(words);
    expect(events()).toEqual([{ event: "text_copy", source_window: "About" }]);
    getSelection()?.removeAllRanges();
  });

  it("counts a click on the email address", () => {
    mockPath = "/contact";
    render(<RetroDesktop content={content} />);
    fireEvent.click(screen.getByRole("link", { name: CONTACT_EMAIL }));
    expect(sendGTMEvent).toHaveBeenCalledWith({ event: "email_click", source_window: "Contact" });
  });

  it("counts the Start menu opening but not closing", () => {
    mockPath = "/";
    render(<RetroDesktop content={content} />);
    const start = screen.getByRole("button", { name: "Start" });
    fireEvent.click(start);
    fireEvent.click(start);
    expect(sendGTMEvent).toHaveBeenCalledTimes(1);
    expect(sendGTMEvent).toHaveBeenCalledWith({ event: "start_menu_open" });
  });

  it("opens a project on top of Work once", () => {
    mockPath = `/work/${projects[0].slug}`;
    render(<RetroDesktop content={content} />);
    const isOpen = () => screen.queryByRole("region", { name: projects[0].title }) !== null;
    expect(isOpen()).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: `Close ${projects[0].title} window` }));
    fireEvent.click(screen.getByRole("button", { name: "Close Work window" }));
    fireEvent.click(screen.getByRole("link", { name: "View Work" }));
    expect(isOpen()).toBe(false);
  });

  it("keeps the note away until the helper is asked", () => {
    mockPath = "/";
    render(<RetroDesktop content={content} />);
    const helper = screen.getByRole("button", { name: "What I'm up to" });
    const note = () => screen.queryByRole("complementary", { name: NOTE.title });
    expect(note()).not.toBeInTheDocument();
    expect(helper).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(helper);
    expect(note()).toBeInTheDocument();
    expect(helper).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(helper);
    expect(note()).not.toBeInTheDocument();

    fireEvent.click(helper);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(note()).not.toBeInTheDocument();
    expect(helper).toHaveFocus();

    fireEvent.click(helper);
    fireEvent.click(screen.getByRole("button", { name: `Close ${NOTE.title} window` }));
    expect(note()).not.toBeInTheDocument();
  });

  it("opens the note in front of the open windows", () => {
    mockPath = "/work";
    render(<RetroDesktop content={content} />);
    const helper = screen.getByRole("button", { name: "What I'm up to" });
    fireEvent.click(helper);
    const layer = (el: Element | null) => Number((el as HTMLElement).style.zIndex);
    expect(layer(helper.parentElement)).toBeGreaterThan(
      layer(screen.getByRole("region", { name: "Work" })),
    );
  });

  it("puts the note away on a click anywhere else", () => {
    mockPath = "/";
    render(<RetroDesktop content={content} />);
    fireEvent.click(screen.getByRole("button", { name: "What I'm up to" }));
    fireEvent.pointerDown(screen.getByText(NOTE.lines[0]));
    expect(screen.getByText(NOTE.lines[0])).toBeInTheDocument();

    fireEvent.pointerDown(screen.getByRole("link", { name: "Work" }));
    expect(screen.queryByText(NOTE.lines[0])).not.toBeInTheDocument();
  });

  it("opens the featured project from the sticky note", () => {
    mockPath = "/";
    render(<RetroDesktop content={content} />);
    fireEvent.click(screen.getByRole("button", { name: "What I'm up to" }));
    fireEvent.click(screen.getByRole("link", { name: /See featured/ }));
    expect(screen.getByRole("region", { name: projects[0].title })).toBeInTheDocument();
  });

  it("shows a dialog with the missing address that OK closes", () => {
    mockPath = "/work/lost-page";
    render(<RetroDesktop content={content} isNotFound />);
    expect(screen.getByRole("dialog", { name: "Error 404" })).toBeInTheDocument();
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
    expect(screen.getByText("C:\\ROBOT\\work\\lost-page")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Minimize/ })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
