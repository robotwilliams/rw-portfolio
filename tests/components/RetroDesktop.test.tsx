import { existsSync } from "fs";
import { fireEvent, render, screen } from "@testing-library/react";
import RetroDesktop from "@/components/RetroDesktop";
import { NOTE } from "@/lib/site";
import { mockContent, mockProject } from "../__mocks__/content";

let mockPath = "/";
jest.mock("next/navigation", () => ({ usePathname: () => mockPath }));

const projects = [mockProject({ slug: NOTE.featured.slug, title: "Edgewater Landscapes LLC" })];
const content = mockContent({ projects });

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

  it("opens a project on top of Work once", () => {
    mockPath = `/work/${NOTE.featured.slug}`;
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

  it("features a project that exists", () => {
    expect(existsSync(`content/portfolio/${NOTE.featured.slug}.md`)).toBe(true);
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
