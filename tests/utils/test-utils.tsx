export const setWindowDimensions = (width: number, height: number) => {
  Object.defineProperty(window, "innerWidth", {
    writable: true,
    value: width,
  });
  Object.defineProperty(window, "innerHeight", {
    writable: true,
    value: height,
  });
  window.dispatchEvent(new Event("resize"));
};

export const mockFetch = (data: unknown, status = 200) => {
  return jest.fn().mockImplementation(() =>
    Promise.resolve({
      ok: status < 400,
      status,
      json: () => Promise.resolve(data),
    })
  );
};

export const waitFor = (condition: () => boolean, timeout = 1000) => {
  return new Promise<void>((resolve, reject) => {
    const startTime = Date.now();

    const checkCondition = () => {
      if (condition()) {
        resolve();
      } else if (Date.now() - startTime > timeout) {
        reject(new Error("Condition not met within timeout"));
      } else {
        setTimeout(checkCondition, 10);
      }
    };

    checkCondition();
  });
};

export const userInteractions = {
  click: (element: Element) => {
    element.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  },

  doubleClick: (element: Element) => {
    element.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
  },

  mouseDown: (element: Element) => {
    element.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
  },

  mouseMove: (element: Element, x: number, y: number) => {
    element.dispatchEvent(
      new MouseEvent("mousemove", {
        bubbles: true,
        clientX: x,
        clientY: y,
      })
    );
  },

  mouseUp: (element: Element) => {
    element.dispatchEvent(new MouseEvent("mouseup", { bubbles: true }));
  },

  keyDown: (element: Element, key: string) => {
    element.dispatchEvent(
      new KeyboardEvent("keydown", {
        bubbles: true,
        key,
      })
    );
  },
};

export const testData = {
  createProject: (overrides = {}) => ({
    slug: "test-project",
    title: "Test Project",
    description: "A test project for testing",
    client: "Test Client",
    duration: "1 month",
    date: "2024-01-01",
    category: "Web Development",
    technologies: ["React", "TypeScript"],
    live_url: "https://test.com",
    github_url: "https://github.com/test",
    gallery: [],
    content: "# Test Project\n\nThis is a test project.",
    featured: false,
    ...overrides,
  }),

  createWindow: (overrides = {}) => ({
    id: "test-window",
    title: "Test Window",
    isOpen: true,
    isMinimized: false,
    zIndex: 1,
    position: { x: 100, y: 100 },
    size: { width: 800, height: 600 },
    ...overrides,
  }),
};

// Re-export everything from testing library
export * from "@testing-library/react";
export { waitFor as rtlWaitFor } from "@testing-library/react";

export const mockProjects = [
  {
    slug: "test-project-1",
    title: "Test Project 1",
    description: "A test project for unit testing",
    category: "Web Development",
    client: "Test Client",
    date: "2024-01-01",
    duration: "2 months",
    technologies: ["React", "TypeScript", "Tailwind CSS"],
    image: "/images/test-project-1.jpg",
    featured: true,
    content: "# Test Project 1\n\nThis is a test project for unit testing.",
  },
  {
    slug: "test-project-2",
    title: "Test Project 2",
    description: "Another test project",
    category: "Design",
    client: "Another Client",
    date: "2024-02-01",
    duration: "1 month",
    technologies: ["Figma", "Photoshop"],
    image: "/images/test-project-2.jpg",
    featured: false,
    content: "# Test Project 2\n\nAnother test project for testing.",
  },
];

export const mockWindowData = {
  id: "test-window",
  title: "Test Window",
  content: "Test content",
  isOpen: true,
  isMinimized: false,
  position: { x: 100, y: 100 },
  size: { width: 400, height: 300 },
};
