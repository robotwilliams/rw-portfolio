import { fireEvent, render, screen } from "@testing-library/react";
import RetroDesktop from "@/components/RetroDesktop";
import { mockContent, mockProject } from "../__mocks__/content";

const mockImages = ["One", "Two", "Three"].map((alt) => ({
  src: `/images/${alt}.png`,
  alt,
  width: 400,
  height: 300,
}));

const content = mockContent({ projects: [mockProject({ gallery: mockImages })] });

const openImage = (name: string) => {
  render(<RetroDesktop content={content} />);
  fireEvent.click(screen.getByRole("link", { name: "Work" }));
  fireEvent.click(screen.getByRole("link", { name: /Test Project/ }));
  const thumbnail = screen.getByRole("button", { name });
  fireEvent.click(thumbnail);
  return thumbnail;
};

const viewer = (name: string) => screen.getByRole("region", { name });

describe("image viewer", () => {
  it("steps through the images in one window and wraps around", () => {
    openImage("Three");
    expect(viewer("IMG_03.PNG")).toHaveClass("active");

    fireEvent.click(screen.getByRole("button", { name: "Next image" }));
    expect(viewer("IMG_01.PNG")).toHaveTextContent("1 / 3");

    fireEvent.click(screen.getByRole("button", { name: "Previous image" }));
    expect(viewer("IMG_03.PNG")).toHaveTextContent("3 / 3");
    expect(screen.getAllByRole("region")).toHaveLength(3); // Work, the project and one viewer
  });

  it("follows the arrow keys", () => {
    openImage("One");
    fireEvent.keyDown(viewer("IMG_01.PNG"), { key: "ArrowRight" });
    expect(viewer("IMG_02.PNG")).toBeInTheDocument();
  });

  it("closes on Escape and gives the focus back", () => {
    const thumbnail = openImage("Two");
    fireEvent.keyDown(viewer("IMG_02.PNG"), { key: "Escape" });

    expect(screen.queryByRole("region", { name: "IMG_02.PNG" })).not.toBeInTheDocument();
    expect(thumbnail).toHaveFocus();
  });
});
