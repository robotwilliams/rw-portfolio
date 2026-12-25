/**
 * @jest-environment node
 */
import { renderToString } from "react-dom/server";
import RetroDesktop from "@/components/RetroDesktop";
import { mockContent, mockProject, mockVideo } from "../__mocks__/content";

let mockPath = "/";
jest.mock("next/navigation", () => ({ usePathname: () => mockPath }));

const content = mockContent({
  projects: [mockProject()],
  videos: { title: "Videos", description: "", html: "", items: [mockVideo()] },
});

// What a search engine gets before any script runs
describe("page from the server", () => {
  it.each([
    ["/", "Robot Williams"],
    ["/about", "About words"],
    ["/work", "Test Project"],
    ["/services", "Services words"],
    ["/videos", "Video words"],
    ["/contact", "Contact words"],
    ["/privacy", "Privacy words"],
    ["/work/test-project", "Project words"],
  ])("%s has its words, one main heading and links to the rest", (path, words) => {
    mockPath = path;
    const page = renderToString(<RetroDesktop content={content} />);

    expect(page).toContain(words);
    expect(page.match(/<h1/g)).toHaveLength(1);
    ["/about", "/work", "/services", "/videos", "/contact"].forEach((href) => expect(page).toContain(`href="${href}"`));
  });
});
