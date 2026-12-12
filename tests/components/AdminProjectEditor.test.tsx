import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import AdminProjectEditor from "@/components/AdminProjectEditor";

const photo = { src: "/images/a.png", alt: "Old caption", width: 1200, height: 900 };
const frontmatter = {
  title: "Test Project",
  duration: "2 months",
  technologies: ["React"],
  gallery: [photo],
};

const mockFetch = jest.fn();

// Loading asks for the file and then for its parsed parts. Saving is the third call.
beforeEach(() => {
  mockFetch.mockReset();
  mockFetch
    .mockResolvedValueOnce({ ok: true, json: async () => ({ content: "file" }) })
    .mockResolvedValueOnce({ ok: true, json: async () => ({ frontmatter, content: "Words" }) });
  global.fetch = mockFetch;
});

describe("project editor", () => {
  it("saves tools, duration and photo captions", async () => {
    mockFetch.mockResolvedValueOnce({ ok: true, json: async () => ({ success: true }) });
    const onSave = jest.fn();
    render(<AdminProjectEditor slug="test-project" onSave={onSave} onCancel={jest.fn()} />);

    const tools = await screen.findByDisplayValue("React");
    fireEvent.change(tools, { target: { value: "React, " } });
    expect(tools).toHaveValue("React, ");
    fireEvent.change(tools, { target: { value: "React, Astro" } });
    fireEvent.change(screen.getByDisplayValue("2 months"), { target: { value: "3 months" } });
    fireEvent.change(screen.getByLabelText("Photo 1 caption"), {
      target: { value: "New caption" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));

    await waitFor(() => expect(onSave).toHaveBeenCalled());
    expect(JSON.parse(mockFetch.mock.calls[2][1].body)).toEqual({
      type: "project",
      slug: "test-project",
      frontmatter: {
        ...frontmatter,
        duration: "3 months",
        technologies: ["React", "Astro"],
        gallery: [{ ...photo, alt: "New caption" }],
      },
      content: "Words",
    });
  });

  it("keeps the changes on screen and says why when saving fails", async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ success: false, error: "Your login has expired." }),
    });
    render(<AdminProjectEditor slug="test-project" onSave={jest.fn()} onCancel={jest.fn()} />);

    fireEvent.change(await screen.findByDisplayValue("Words"), { target: { value: "New words" } });
    fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));

    expect(await screen.findByText("Your login has expired.")).toBeInTheDocument();
    expect(screen.getByDisplayValue("New words")).toBeInTheDocument();
  });
});
