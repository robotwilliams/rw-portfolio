import { sendGTMEvent } from "@next/third-parties/google";
import { act, fireEvent, render, screen } from "@testing-library/react";
import ContactPage from "@/components/ContactPage";
import { CONTACT_EMAIL, SOCIAL_LINKS } from "@/lib/site";

jest.mock("@next/third-parties/google", () => ({ sendGTMEvent: jest.fn() }));

const writeText = jest.fn();

beforeEach(() => {
  jest.useFakeTimers();
  writeText.mockReset();
  jest.mocked(sendGTMEvent).mockClear();
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
});

afterEach(() => jest.useRealTimers());

const renderPage = () => render(<ContactPage html="<p>Hello there</p>" />);

describe("contact page", () => {
  it("shows the intro and links to every profile", () => {
    renderPage();
    expect(screen.getByText("Hello there")).toBeInTheDocument();
    SOCIAL_LINKS.forEach(({ name, url }) =>
      expect(screen.getByRole("link", { name: new RegExp(name) })).toHaveAttribute("href", url)
    );
  });

  it("copies the email address and says so for two seconds", async () => {
    renderPage();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Copy" })));

    expect(writeText).toHaveBeenCalledWith(CONTACT_EMAIL);
    expect(sendGTMEvent).toHaveBeenCalledWith({ event: "email_copy", source_window: "Desktop" });
    expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
    act(() => jest.advanceTimersByTime(2000));
    expect(screen.getByRole("button", { name: "Copy" })).toBeInTheDocument();
  });

  it("selects the address when copying is blocked", async () => {
    writeText.mockRejectedValue(new Error("blocked"));
    renderPage();
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Copy" })));

    expect(getSelection()?.toString()).toBe(CONTACT_EMAIL);
    expect(sendGTMEvent).not.toHaveBeenCalled();
  });

  it("points at the field that needs fixing", () => {
    renderPage();
    fireEvent.change(screen.getByLabelText("Your name"), { target: { value: "Sam" } });
    fireEvent.change(screen.getByLabelText("Where can I reply?"), { target: { value: "nope" } });
    fireEvent.change(screen.getByLabelText("What's up?"), { target: { value: "Hi" } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Enter a valid email address.");
    expect(screen.getByLabelText("Where can I reply?")).toHaveFocus();
    expect(jest.mocked(sendGTMEvent).mock.calls).toEqual([
      [{ event: "form_blocked", form_problem: "email invalid" }],
    ]);
  });

  it("says which field was left empty", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(jest.mocked(sendGTMEvent).mock.calls).toEqual([
      [{ event: "form_blocked", form_problem: "name empty" }],
    ]);
  });
});
