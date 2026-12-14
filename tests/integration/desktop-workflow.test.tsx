import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import RetroDesktop from "@/components/RetroDesktop";
import { mockContent } from "../__mocks__/content";

// Import Jest DOM matchers
import "@testing-library/jest-dom";

describe("Desktop Workflow", () => {
  beforeEach(() => {
    // Reset window dimensions for consistent testing
    Object.defineProperty(window, "innerWidth", {
      writable: true,
      value: 1200,
    });
    Object.defineProperty(window, "innerHeight", {
      writable: true,
      value: 800,
    });

    // Mock window.matchMedia for responsive design tests
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: jest.fn().mockImplementation((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: jest.fn(),
        removeListener: jest.fn(),
        addEventListener: jest.fn(),
        removeEventListener: jest.fn(),
        dispatchEvent: jest.fn(),
      })),
    });
  });

  describe("Desktop Initialization", () => {
    it("renders desktop with all main components", () => {
      render(<RetroDesktop content={mockContent()} />);

      // Check for main desktop elements
      expect(screen.queryAllByText("About").length).toBeGreaterThan(0);
      expect(screen.queryAllByText("Work").length).toBeGreaterThan(0);
      expect(screen.queryAllByText("Contact").length).toBeGreaterThan(0);
    });

    it("renders start button and clock", () => {
      render(<RetroDesktop content={mockContent()} />);

      const startButton = screen.getByRole("button", { name: /start/i });
      expect(startButton).toBeInTheDocument();

      // Check for clock element (might be in different formats)
      const clockElement = screen.getByText(/\d{1,2}:\d{2}/);
      expect(clockElement).toBeInTheDocument();
    });
  });

  describe("Start Menu Functionality", () => {
    it("opens start menu when start button is clicked", async () => {
      render(<RetroDesktop content={mockContent()} />);

      const startButton = screen.getByRole("button", { name: /start/i });
      fireEvent.click(startButton);

      await waitFor(() => {
        expect(screen.getByAltText("robotOS")).toBeInTheDocument();
      });
    });

    it("opens the privacy window from the start menu", async () => {
      render(<RetroDesktop content={mockContent()} />);

      fireEvent.click(screen.getByRole("button", { name: /start/i }));
      fireEvent.click(screen.getByRole("button", { name: "Privacy" }));

      expect(await screen.findByText("Privacy words")).toBeInTheDocument();
    });

    it("keeps the calculator and paint in a tools folder", async () => {
      render(<RetroDesktop content={mockContent()} />);

      fireEvent.click(screen.getByRole("button", { name: /start/i }));
      expect(screen.getByRole("button", { name: "Controls" })).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Calculator" })).not.toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: "Tools" }));
      expect(screen.getByRole("button", { name: "Calculator" })).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: "Paint" }));
      expect(await screen.findByRole("region", { name: "Paint" })).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: "Tools" })).not.toBeInTheDocument();
    });

    it("closes start menu when clicking outside", async () => {
      render(<RetroDesktop content={mockContent()} />);

      const startButton = screen.getByRole("button", { name: /start/i });
      fireEvent.click(startButton);

      // Click outside the menu
      fireEvent.click(document.body);

      await waitFor(() => {
        expect(screen.queryByAltText("robotOS")).not.toBeInTheDocument();
      });
    });
  });

  describe("Window Management", () => {
    it("opens windows when desktop icons are clicked", async () => {
      render(<RetroDesktop content={mockContent()} />);

      const aboutIcon = screen.getAllByText("About")[0];
      fireEvent.click(aboutIcon);

      await waitFor(() => {
        const window = screen.getByText("About words");
        expect(window).toBeInTheDocument();
      });
    });

    it("minimizes windows correctly", async () => {
      render(<RetroDesktop content={mockContent()} />);

      const aboutIcon = screen.getByText("About");
      fireEvent.click(aboutIcon);

      await waitFor(() => {
        const window = screen.getByText("About words");
        expect(window).toBeInTheDocument();
      });

      // Find and click minimize button
      const minimizeButton = screen.getByRole("button", { name: "Minimize About window" });
      fireEvent.click(minimizeButton);

      await waitFor(() => {
        const window = screen.getByText("About words");
        const retroWindow = window.closest('.retro-window');
        expect(retroWindow).toHaveClass("hidden");
      });
    });
  });

  describe("Navigation and Content", () => {
    it.each(["About", "Work", "Services", "Contact"])("opens the %s window", (title) => {
      render(<RetroDesktop content={mockContent()} />);
      fireEvent.click(screen.getByText(title));

      expect(screen.getByRole("region", { name: title })).toHaveClass("active");
    });
  });

  describe("Links on the desktop", () => {
    it("opens Work from the button under the name", () => {
      render(<RetroDesktop content={mockContent()} />);
      fireEvent.click(screen.getByRole("link", { name: "View Work" }));

      expect(screen.getByRole("region", { name: "Work" })).toHaveClass("active");
    });
  });

  describe("User Interactions", () => {
    it("keeps several windows open, with the newest on top", () => {
      render(<RetroDesktop content={mockContent()} />);
      ["About", "Work", "Contact"].forEach((title) => fireEvent.click(screen.getByText(title)));

      expect(screen.getAllByRole("region")).toHaveLength(3);
      expect(screen.getByRole("region", { name: "Contact" })).toHaveClass("active");
      expect(screen.getByRole("region", { name: "About" })).not.toHaveClass("active");
    });
  });

  describe("System tray", () => {
    it("opens the calculator and does the math", async () => {
      render(<RetroDesktop content={mockContent()} />);

      fireEvent.click(screen.getByRole("button", { name: "System tray" }));
      fireEvent.click(screen.getByRole("button", { name: "Calculator" }));

      expect(await screen.findByRole("region", { name: "Calculator" })).toBeInTheDocument();
      expect(screen.queryByText("soon")).not.toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: "1" }));
      fireEvent.click(screen.getByRole("button", { name: "Add" }));
      fireEvent.click(screen.getByRole("button", { name: "2" }));
      fireEvent.click(screen.getByRole("button", { name: "Equals" }));

      const calculator = screen.getByRole("region", { name: "Calculator" });

      expect(calculator).toHaveTextContent("3");
    });

    it("opens paint with a pixel canvas", async () => {
      render(<RetroDesktop content={mockContent()} />);

      fireEvent.click(screen.getByRole("button", { name: "System tray" }));
      fireEvent.click(screen.getByRole("button", { name: "Paint" }));

      expect(await screen.findByRole("region", { name: "Paint" })).toBeInTheDocument();
      expect(screen.getByLabelText("Pixel canvas")).toBeInTheDocument();
      expect(screen.getByText("Nothing is saved.")).toBeInTheDocument();
    });

    it("changes the sky from the controls and goes back to live", async () => {
      jest.mocked(fetch).mockResolvedValueOnce({
        json: async () => ({ kind: "rain", temperature: "50°F" }),
      } as Response);
      const { container } = render(<RetroDesktop content={mockContent()} />);
      const sky = container.querySelector(".sky");
      const weatherIcon = await screen.findByRole("button", { name: "Weather in your area" });
      const liveTime = sky?.getAttribute("data-time");

      fireEvent.click(screen.getByRole("button", { name: "System tray" }));
      fireEvent.click(screen.getByRole("button", { name: "Controls" }));

      const weather = await screen.findByLabelText("Weather");
      expect(weather).toHaveDisplayValue("Live");
      expect(screen.getByLabelText("Time")).toHaveDisplayValue("Live");

      fireEvent.change(weather, { target: { value: "snow" } });
      fireEvent.change(screen.getByLabelText("Time"), { target: { value: "night" } });
      fireEvent.change(screen.getByLabelText("Scene"), { target: { value: "sea" } });
      expect(sky).toHaveAttribute("data-weather", "snow");
      expect(sky).toHaveAttribute("data-time", "night");
      expect(document.documentElement).toHaveAttribute("data-scene", "sea");

      // The icon keeps the real weather
      fireEvent.click(weatherIcon);
      expect(screen.getByRole("complementary", { name: "Weather" })).toHaveTextContent("50°F Rainy");

      fireEvent.change(weather, { target: { value: "live" } });
      fireEvent.change(screen.getByLabelText("Time"), { target: { value: "live" } });
      expect(sky).toHaveAttribute("data-weather", "rain");
      expect(sky).toHaveAttribute("data-time", liveTime);

      delete document.documentElement.dataset.scene;
    });
  });

  describe("Responsive Behavior", () => {
    it("adapts to different screen sizes", () => {
      // Mock different screen sizes
      Object.defineProperty(window, "innerWidth", {
        writable: true,
        value: 768,
      });

      render(<RetroDesktop content={mockContent()} />);

      // Check that desktop still renders correctly
      expect(screen.getByText("About")).toBeInTheDocument();
      expect(screen.getByText("Work")).toBeInTheDocument();
      expect(screen.getByText("Contact")).toBeInTheDocument();
    });
  });
});
