import { sendGTMEvent } from "@next/third-parties/google";
import { fireEvent, render, screen } from "@testing-library/react";
import VideoPlayer from "@/components/VideoPlayer";
import { mockVideo } from "../__mocks__/content";

jest.mock("@next/third-parties/google", () => ({ sendGTMEvent: jest.fn() }));

const first = mockVideo({ title: "First", slug: "first" });
const second = mockVideo({ title: "Second", slug: "second", src: "https://files.test/second.mp4" });

// jsdom has no media player, so these stand in for one
let isPaused = true;
const play = jest.fn(async () => void (isPaused = false));
const pause = jest.fn(() => void (isPaused = true));

beforeEach(() => {
  isPaused = true;
  jest.clearAllMocks();
  const media = window.HTMLMediaElement.prototype;
  Element.prototype.scrollIntoView = jest.fn();
  Object.assign(media, { play, pause, load: jest.fn() });
  Object.defineProperty(media, "paused", { configurable: true, get: () => isPaused });
});

const video = () => document.querySelector("video")!;
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const events = (name: string) =>
  jest.mocked(sendGTMEvent).mock.calls.filter(([data]) => (data as { event: string }).event === name);

describe("video player", () => {
  it("downloads nothing until somebody presses play", () => {
    render(<VideoPlayer videos={[first]} />);
    expect(video()).toHaveAttribute("preload", "none");
    expect(play).not.toHaveBeenCalled();

    press("Play First");
    expect(play).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Pause" })).toHaveFocus();
  });

  it("hides the playlist, previous and next with one video", () => {
    render(<VideoPlayer videos={[first]} />);
    expect(screen.queryByRole("list", { name: "Playlist" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Next video" })).not.toBeInTheDocument();
  });

  it("plays a video from the playlist and wraps around with next", () => {
    render(<VideoPlayer videos={[first, second]} />);
    fireEvent.click(screen.getByRole("button", { name: /^Second/ }));
    expect(video()).toHaveAttribute("src", second.src);
    expect(play).toHaveBeenCalledTimes(1);

    press("Next video");
    expect(video()).toHaveAttribute("src", first.src);
    expect(play).toHaveBeenCalledTimes(2);
  });

  it("counts a play once, even after a pause, and counts the finish", () => {
    render(<VideoPlayer videos={[first]} />);
    press("Play First");
    fireEvent.playing(video());
    press("Pause");
    fireEvent.pause(video());
    press("Play");
    fireEvent.playing(video());
    expect(events("video_play")).toHaveLength(1);

    fireEvent.ended(video());
    expect(events("video_finish")).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Play First" })).toBeInTheDocument();
  });

  it("does not finish a video when the position is dragged to the end", () => {
    render(<VideoPlayer videos={[first]} />);
    press("Play First");
    fireEvent.change(screen.getByRole("slider", { name: "Position" }), {
      target: { value: first.duration },
    });
    expect(video().currentTime).toBeCloseTo(first.duration - 1);
  });

  it("can pause and play again before the first picture shows", () => {
    render(<VideoPlayer videos={[first]} />);
    press("Play First");
    press("Pause");
    fireEvent.pause(video());
    press("Play");
    expect(play).toHaveBeenCalledTimes(2);
  });

  it("says when a video won't play and tries again", () => {
    render(<VideoPlayer videos={[first]} />);
    press("Play First");
    isPaused = true;
    fireEvent.error(video());
    expect(screen.getByText(/This video won't play/)).toBeInTheDocument();

    press("Try again");
    expect(play).toHaveBeenCalledTimes(2);
    expect(screen.queryByText(/This video won't play/)).not.toBeInTheDocument();
  });
});
