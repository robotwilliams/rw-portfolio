/**
 * Desktop Workflow Integration Tests
 *
 * Tests the complete desktop workflow including:
 * - Desktop initialization and layout
 * - Start menu functionality
 * - Window management
 * - Navigation between different sections
 * - User interactions and state changes
 */

import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import RetroDesktop from "@/components/RetroDesktop";

// Import Jest DOM matchers
import "@testing-library/jest-dom";

/**
 * Desktop Workflow Integration Tests
 *
 * Tests for the complete desktop workflow including window management,
 * navigation, and user interactions. Demonstrates integration testing patterns.
 */

// Mock the window content loading
jest.mock("@/components/WindowContent", () => {
  return function MockWindowContent({ page }: { page: string }) {
    return <div data-testid="window-content">{page}</div>;
  };
});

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
      render(<RetroDesktop projects={[]} />);

      // Check for main desktop elements
      expect(screen.queryAllByText("About").length).toBeGreaterThan(0);
      expect(screen.queryAllByText("Work").length).toBeGreaterThan(0);
      expect(screen.queryAllByText("Contact").length).toBeGreaterThan(0);
    });

    it("renders start button and clock", () => {
      render(<RetroDesktop projects={[]} />);

      const startButton = screen.getByRole("button", { name: /start/i });
      expect(startButton).toBeInTheDocument();

      // Check for clock element (might be in different formats)
      const clockElement = screen.getByText(/\d{1,2}:\d{2}/);
      expect(clockElement).toBeInTheDocument();
    });
  });

  describe("Start Menu Functionality", () => {
    it("opens start menu when start button is clicked", async () => {
      render(<RetroDesktop projects={[]} />);

      const startButton = screen.getByRole("button", { name: /start/i });
      fireEvent.click(startButton);

      await waitFor(() => {
        expect(screen.getByAltText("robotOS")).toBeInTheDocument();
      });
    });

    it("closes start menu when clicking outside", async () => {
      render(<RetroDesktop projects={[]} />);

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
      render(<RetroDesktop projects={[]} />);

      const aboutIcon = screen.getAllByText("About")[0];
      fireEvent.click(aboutIcon);

      await waitFor(() => {
        const window = screen.getByTestId("window-content");
        expect(window).toBeInTheDocument();
      });
    });

    it("minimizes windows correctly", async () => {
      render(<RetroDesktop projects={[]} />);

      const aboutIcon = screen.getByText("About");
      fireEvent.click(aboutIcon);

      await waitFor(() => {
        const window = screen.getByTestId("window-content");
        expect(window).toBeInTheDocument();
      });

      // Find and click minimize button
      const minimizeButton = screen.getByRole("button", { name: "Minimize About window" });
      fireEvent.click(minimizeButton);

      await waitFor(() => {
        const window = screen.getByTestId("window-content");
        const retroWindow = window.closest('.retro-window');
        expect(retroWindow).toHaveClass("hidden");
      });
    });
  });

  describe("Navigation and Content", () => {
    it.each(["About", "Work", "Contact"])("opens the %s window", (title) => {
      render(<RetroDesktop projects={[]} />);
      fireEvent.click(screen.getByText(title));

      expect(screen.getByRole("region", { name: title })).toHaveClass("active");
      expect(screen.getByTestId("window-content")).toHaveTextContent(title.toLowerCase());
    });
  });

  describe("Links on the desktop", () => {
    it("opens Work from the button under the name", () => {
      render(<RetroDesktop projects={[]} />);
      fireEvent.click(screen.getByRole("button", { name: "View Work" }));

      expect(screen.getByRole("region", { name: "Work" })).toHaveClass("active");
    });

    it("closes the sticky note", () => {
      render(<RetroDesktop projects={[]} />);
      fireEvent.click(screen.getByRole("button", { name: "Close NOW.txt window" }));

      expect(screen.queryByRole("complementary", { name: "NOW.txt" })).not.toBeInTheDocument();
    });
  });

  describe("User Interactions", () => {
    it("keeps several windows open, with the newest on top", () => {
      render(<RetroDesktop projects={[]} />);
      ["About", "Work", "Contact"].forEach((title) => fireEvent.click(screen.getByText(title)));

      expect(screen.getAllByRole("region")).toHaveLength(3);
      expect(screen.getByRole("region", { name: "Contact" })).toHaveClass("active");
      expect(screen.getByRole("region", { name: "About" })).not.toHaveClass("active");
    });
  });

  describe("Responsive Behavior", () => {
    it("adapts to different screen sizes", () => {
      // Mock different screen sizes
      Object.defineProperty(window, "innerWidth", {
        writable: true,
        value: 768,
      });

      render(<RetroDesktop projects={[]} />);

      // Check that desktop still renders correctly
      expect(screen.getByText("About")).toBeInTheDocument();
      expect(screen.getByText("Work")).toBeInTheDocument();
      expect(screen.getByText("Contact")).toBeInTheDocument();
    });
  });
});
