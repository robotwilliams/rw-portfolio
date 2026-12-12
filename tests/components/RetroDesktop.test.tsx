import { fireEvent, render, screen } from "@testing-library/react";
import RetroDesktop from "@/components/RetroDesktop";

let mockPath = "/";
jest.mock("next/navigation", () => ({ usePathname: () => mockPath }));

beforeEach(() => {
  global.fetch = jest.fn(() => new Promise<Response>(() => {}));
});

describe("desktop", () => {
  it("opens the window for the address", () => {
    mockPath = "/about";
    render(<RetroDesktop />);
    expect(screen.getByRole("region", { name: "About" })).toBeInTheDocument();
  });

  it("opens one window per app and closes it again", () => {
    mockPath = "/";
    render(<RetroDesktop />);
    const icon = screen.getByRole("button", { name: "Contact" });
    fireEvent.click(icon);
    fireEvent.click(icon);
    expect(screen.getAllByRole("region", { name: "Contact" })).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Close Contact window" }));
    expect(screen.queryByRole("region", { name: "Contact" })).not.toBeInTheDocument();
  });

  it("shows a dialog with the missing address and a way home", () => {
    mockPath = "/work/lost-page";
    render(<RetroDesktop isNotFound />);
    expect(screen.getAllByRole("region")).toHaveLength(1);
    expect(screen.getByText("C:\\ROBOT\\work\\lost-page")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "OK" })).toHaveAttribute("href", "/");
    expect(screen.queryByRole("button", { name: /Minimize/ })).not.toBeInTheDocument();
  });
});
