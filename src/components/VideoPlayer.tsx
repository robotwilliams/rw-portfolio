"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { track } from "@/lib/track";
import { formatTime } from "@/lib/utils";
import type { VideoView } from "@/types";
import PixelGlyph, { type GlyphName } from "./PixelGlyph";
import VintageButton from "./VintageButton";

const SKIP_SECONDS = 5;

// iPhones can only fill the screen with the video itself
type AppleVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

type Status = "stopped" | "loading" | "playing" | "paused" | "broken";

interface DeckButtonProps {
  label: string;
  glyph: GlyphName;
  className?: string;
  onClick: () => void;
}

function DeckButton({ label, glyph, className = "", onClick }: DeckButtonProps) {
  return (
    <VintageButton
      variant="face"
      className={`video-button ${className}`}
      aria-label={label}
      onClick={onClick}
    >
      <PixelGlyph name={glyph} />
    </VintageButton>
  );
}

// A small media player with its playlist. Nothing downloads until somebody presses play.
export default function VideoPlayer({ videos }: { videos: VideoView[] }) {
  const playerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<AppleVideo>(null);
  const isCounted = useRef(false);
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState<Status>("stopped");
  const [time, setTime] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);

  const current = videos[index];
  const hasPlaylist = videos.length > 1;
  const isRunning = status === "playing" || status === "loading";
  const isStopped = status === "stopped" || status === "broken";

  // Play can fail or be interrupted before the first picture shows
  const settle = () => {
    const video = videoRef.current;
    if (!video?.paused || video.ended) return;
    setStatus((was) => (was === "stopped" || was === "broken" ? was : "paused"));
  };

  const play = () => {
    setStatus("loading");
    videoRef.current?.play().catch(settle);
  };

  // The new video has to be in place before play, or Safari ignores the tap
  const start = (next: number) => {
    flushSync(() => {
      setIndex(next);
      setTime(0);
    });
    isCounted.current = false;
    videoRef.current?.load();
    play();
  };

  const togglePlay = () => {
    if (isStopped) start(index);
    else if (videoRef.current?.paused) play();
    else videoRef.current?.pause();
  };

  // Loading again brings the cover picture back
  const stop = () => {
    videoRef.current?.pause();
    videoRef.current?.load();
    setTime(0);
    setStatus("stopped");
  };

  // The buttons over the picture go away when pressed, so the focus moves to the one below
  const playFromPicture = () => {
    togglePlay();
    playerRef.current?.querySelector<HTMLElement>(".video-toggle")?.focus();
  };

  // On a phone the playlist can be a long way below the player
  const playFromList = (next: number) => {
    start(next);
    playerRef.current?.scrollIntoView({ block: "nearest" });
  };

  const step = (by: number) => start((index + by + videos.length) % videos.length);

  const seek = (seconds: number) => {
    if (isStopped || !videoRef.current) return;

    // Stops a second short, so dragging past the end doesn't finish the video
    const target = Math.max(Math.min(seconds, current.duration - 1), 0);
    videoRef.current.currentTime = target;
    setTime(target);
  };

  const toggleFullScreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (playerRef.current?.requestFullscreen) playerRef.current.requestFullscreen();
    else if (videoRef.current?.readyState) videoRef.current.webkitEnterFullscreen?.();
    else if (isStopped) togglePlay();
  };

  useEffect(() => {
    if (videoRef.current) videoRef.current.volume = volume;
  }, [volume]);

  // The keys work wherever the focus is inside this window
  useEffect(() => {
    const frame = playerRef.current?.closest<HTMLElement>(".desktop-window");
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const target = e.target as Element;
      const key = e.key.toLowerCase();
      if (e.repeat && !key.startsWith("arrow")) return;

      if (key === "k" || (key === " " && !target.closest("button, a"))) togglePlay();
      else if (key === "arrowright" && !target.closest(".video-volume")) seek(time + SKIP_SECONDS);
      else if (key === "arrowleft" && !target.closest(".video-volume")) seek(time - SKIP_SECONDS);
      else if (key === "m") setIsMuted(!isMuted);
      else if (key === "f") toggleFullScreen();
      else return;

      e.preventDefault();
    };

    frame?.addEventListener("keydown", handleKeyDown);
    return () => frame?.removeEventListener("keydown", handleKeyDown);
  });

  return (
    <div className="video-layout">
      <div className="video-player" ref={playerRef} role="group" aria-label="Video player">
        <div
          className="video-stage"
          style={{ "--ratio": `${current.width} / ${current.height}` } as CSSProperties}
        >
          <video
            ref={videoRef}
            src={current.src}
            poster={current.poster}
            aria-label={current.title}
            preload="none"
            playsInline
            muted={isMuted}
            onClick={togglePlay}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onWaiting={() => setStatus("loading")}
            onPlaying={() => {
              setStatus("playing");
              if (!isCounted.current) track("video_play", { video: current.title });
              isCounted.current = true;
            }}
            onPause={settle}
            onEnded={() => {
              track("video_finish", { video: current.title });
              stop();
            }}
            onError={() => setStatus("broken")}
          />

          {(status === "stopped" || status === "paused") && (
            <VintageButton
              className="video-start"
              aria-label={`Play ${current.title}`}
              onClick={playFromPicture}
            >
              <PixelGlyph name="play-large" />
            </VintageButton>
          )}

          <div role="status">
            {status === "loading" && (
              <div className="window-loader">
                <span className="sr-only">Loading</span>
              </div>
            )}
            {status === "broken" && (
              <div className="video-problem">
                <p>This video won&apos;t play. The robot is looking at it sternly.</p>
                <VintageButton variant="face" onClick={playFromPicture}>
                  Try again
                </VintageButton>
              </div>
            )}
          </div>
        </div>

        <div className="video-deck">
          <input
            type="range"
            className="video-slider video-seek"
            aria-label="Position"
            aria-valuetext={`${formatTime(time)} of ${formatTime(current.duration)}`}
            min={0}
            max={current.duration}
            step="any"
            value={time}
            aria-disabled={isStopped}
            style={{ "--done": time / current.duration } as CSSProperties}
            onChange={(e) => seek(e.target.valueAsNumber)}
          />
          <p className="lcd video-time" aria-hidden="true">
            {formatTime(time)}
            <span>/ {formatTime(current.duration)}</span>
          </p>
          <div className="video-buttons">
            {hasPlaylist && (
              <DeckButton label="Previous video" glyph="skip-back" onClick={() => step(-1)} />
            )}
            <DeckButton
              label={isRunning ? "Pause" : "Play"}
              glyph={isRunning ? "pause" : "play"}
              className="video-toggle"
              onClick={togglePlay}
            />
            <DeckButton label="Stop" glyph="stop" className="video-stop" onClick={stop} />
            {hasPlaylist && (
              <DeckButton label="Next video" glyph="skip-forward" onClick={() => step(1)} />
            )}
          </div>
          <div className="video-buttons video-extras">
            <DeckButton
              label={isMuted ? "Unmute" : "Mute"}
              glyph={isMuted ? "mute" : "sound"}
              className="video-mute"
              onClick={() => setIsMuted(!isMuted)}
            />
            <input
              type="range"
              className="video-slider video-volume"
              aria-label="Volume"
              min={0}
              max={1}
              step={0.1}
              value={isMuted ? 0 : volume}
              style={{ "--done": isMuted ? 0 : volume } as CSSProperties}
              onChange={(e) => {
                setVolume(e.target.valueAsNumber);
                setIsMuted(false);
              }}
            />
            <DeckButton label="Full screen" glyph="fullscreen" onClick={toggleFullScreen} />
          </div>
        </div>
      </div>

      <div className="video-info">
        <h2>{current.title}</h2>
        <div className="video-words" dangerouslySetInnerHTML={{ __html: current.html }} />

        {hasPlaylist && (
          <ol className="playlist" aria-label="Playlist">
            {videos.map(({ slug, title, poster, duration }, i) => (
              <li key={slug}>
                <button type="button" aria-current={i === index} onClick={() => playFromList(i)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={poster} alt="" loading="lazy" />
                  <span>{title}</span>
                  <span className="playlist-time">{formatTime(duration)}</span>
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
