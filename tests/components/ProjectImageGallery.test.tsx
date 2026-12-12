import { fireEvent, render, screen } from "@testing-library/react";
import ProjectImageGallery from "@/components/ProjectImageGallery";
import RetroDesktop from "@/components/RetroDesktop";

const mockImages = ["One", "Two", "Three"].map((alt) => ({
  src: `/images/${alt}.png`,
  alt,
  width: 400,
  height: 300,
}));

// The About window stands in for a project with three images
jest.mock("@/components/WindowContent", () => {
  return function MockWindowContent() {
    return <ProjectImageGallery images={mockImages} />;
  };
});

const openImage = (name: string) => {
  render(<RetroDesktop projects={[]} />);
  fireEvent.click(screen.getByText("About"));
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
    expect(screen.getAllByRole("region")).toHaveLength(2);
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
