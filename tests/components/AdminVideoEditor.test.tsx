import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { upload } from "@vercel/blob/client";
import AdminVideoEditor from "@/components/AdminVideoEditor";
import { findVideoProblem, takeCover } from "@/lib/video-file";

jest.mock("@vercel/blob/client", () => ({ upload: jest.fn() }));
jest.mock("@/lib/video-file", () => ({ findVideoProblem: jest.fn(), takeCover: jest.fn() }));

const file = new File(["video"], "clip.mp4", { type: "video/mp4" });
const mockFetch = jest.fn();
const onSave = jest.fn();
const onDelete = jest.fn();

const answer = (data: object) => ({ json: async () => data });
const existing = {
  slug: "eggnog",
  title: "Eggnog",
  date: "2026-12-25",
  src: "https://files.test/eggnog.mp4",
  poster: "https://files.test/eggnog.jpg",
  width: 960,
  height: 720,
  duration: 34.7,
  content: "Words\n",
};

beforeEach(() => {
  jest.resetAllMocks();
  global.fetch = mockFetch;
  URL.createObjectURL = () => "blob:clip";
  URL.revokeObjectURL = () => {};
  window.HTMLMediaElement.prototype.pause = () => {};
  jest.mocked(findVideoProblem).mockResolvedValue(null);
  jest.mocked(takeCover).mockResolvedValue(new Blob());
  jest.mocked(upload).mockImplementation(
    async (name) => ({ url: `https://files.test/${name}` }) as Awaited<ReturnType<typeof upload>>
  );
});

const show = (video?: typeof existing) =>
  render(<AdminVideoEditor video={video} taken={["eggnog"]} onSave={onSave} onDelete={onDelete} onCancel={jest.fn()} />);

async function fillIn() {
  fireEvent.change(screen.getByLabelText("Video file"), { target: { files: [file] } });
  await waitFor(() => expect(document.querySelector("video")).toBeInTheDocument());
  const preview = document.querySelector("video")!;
  Object.defineProperties(preview, {
    videoWidth: { value: 1920 },
    videoHeight: { value: 1080 },
    duration: { value: 12.34 },
  });
  fireEvent.loadedData(preview);
  fireEvent.change(screen.getByLabelText("Title"), { target: { value: "My Clip!" } });
}

const pressSave = () => fireEvent.click(screen.getByRole("button", { name: "Add Video" }));

describe("video editor", () => {
  it("uploads the video and cover, then saves the facts as a new file", async () => {
    mockFetch.mockResolvedValue(answer({ success: true }));
    show();
    await fillIn();
    pressSave();

    await waitFor(() => expect(onSave).toHaveBeenCalled());
    expect(jest.mocked(upload).mock.calls.map(([name]) => name)).toEqual([
      "videos/my-clip.mp4",
      "videos/my-clip.jpg",
    ]);
    expect(JSON.parse(mockFetch.mock.calls[0][1].body)).toMatchObject({
      type: "video",
      slug: "my-clip",
      isNew: true,
      frontmatter: { title: "My Clip!", width: 1920, height: 1080, duration: 12.3 },
    });
  });

  it("does not upload the video twice when saving fails the first time", async () => {
    mockFetch
      .mockResolvedValueOnce(answer({ success: false, error: "A video with this title already exists." }))
      .mockResolvedValueOnce(answer({ success: true }));
    show();
    await fillIn();
    pressSave();
    expect(await screen.findByText("A video with this title already exists.")).toBeInTheDocument();

    pressSave();
    await waitFor(() => expect(onSave).toHaveBeenCalled());
    const videos = jest.mocked(upload).mock.calls.filter(([name]) => name.endsWith(".mp4"));
    expect(videos).toHaveLength(1);
  });

  it("refuses a title in use before it uploads anything", async () => {
    show();
    await fillIn();
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Eggnog" } });
    pressSave();
    expect(screen.getByRole("alert")).toHaveTextContent("already exists");
    expect(upload).not.toHaveBeenCalled();
  });

  it("refuses a file that some browsers can't play", async () => {
    jest.mocked(findVideoProblem).mockResolvedValue("Some browsers can't play that file.");
    show();
    fireEvent.change(screen.getByLabelText("Video file"), { target: { files: [file] } });
    expect(await screen.findByRole("alert")).toHaveTextContent("Some browsers can't play that file.");
    expect(screen.getByRole("button", { name: "Add Video" })).toBeDisabled();
  });

  it("edits the words without touching the files", async () => {
    mockFetch.mockResolvedValue(answer({ success: true }));
    show(existing);
    fireEvent.change(screen.getByLabelText("Description"), { target: { value: "New words" } });
    fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));

    await waitFor(() => expect(onSave).toHaveBeenCalledWith({ ...existing, content: "New words" }));
    expect(upload).not.toHaveBeenCalled();
    expect(JSON.parse(mockFetch.mock.calls[0][1].body)).toMatchObject({ slug: "eggnog", isNew: false });
  });

  it("asks before deleting", async () => {
    mockFetch.mockResolvedValue(answer({ success: true }));
    window.confirm = jest.fn().mockReturnValueOnce(false).mockReturnValueOnce(true);
    show(existing);
    const button = screen.getByRole("button", { name: "Delete Video" });

    fireEvent.click(button);
    expect(mockFetch).not.toHaveBeenCalled();

    fireEvent.click(button);
    await waitFor(() => expect(onDelete).toHaveBeenCalledWith(existing));
  });
});
