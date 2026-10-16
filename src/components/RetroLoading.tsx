// Terminal loading animation with retro console messages
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { RetroLoadingProps } from "@/types";

// Height that fits the real viewport, including short cover displays.
const getLoadingHeight = () => {
  if (typeof window === "undefined") return "400px";
  const screenWidth = window.innerWidth;
  const screenHeight = window.innerHeight;
  const titlebar = 40;
  const frame = 24;
  const max = Math.max(120, screenHeight - titlebar - frame);

  if (screenHeight <= 420) {
    return `${Math.floor(max * 0.92)}px`;
  }
  if (screenWidth <= 360) {
    return `${Math.min(Math.floor(max * 0.62), 260)}px`;
  }
  if (screenWidth <= 480) {
    return `${Math.min(Math.floor(max * 0.65), 300)}px`;
  }
  if (screenWidth <= 600) {
    return `${Math.min(Math.floor(max * 0.68), 340)}px`;
  }
  if (screenWidth <= 768) {
    return `${Math.min(Math.floor(max * 0.7), 380)}px`;
  }
  return `${Math.min(400, max)}px`;
};

function subscribeToResize(onStoreChange: () => void) {
  window.addEventListener("resize", onStoreChange);
  return () => window.removeEventListener("resize", onStoreChange);
}

export default function RetroLoading({
  messages = [
    "> Initializing retro interface {{dots}}",
    "> Loading RobotOS nostalgia {{dots}}",
    "> Bypassing modern web standards {{dots}}",
    "> Installing pixel art drivers {{dots}}",
    "> System ready. Welcome to RobotOS!",
  ],
  onComplete,
  duration = 1200,
}: RetroLoadingProps) {
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [spinnerChar, setSpinnerChar] = useState(0);
  const [dotCounts, setDotCounts] = useState<{ [index: number]: number }>({});
  const loadingHeight = useSyncExternalStore(
    subscribeToResize,
    getLoadingHeight,
    () => "400px"
  );
  const textRef = useRef<HTMLDivElement>(null);
  const spinnerChars = ["|", "/", "-", "\\"];

  const maxDotsPerMessage = useRef<{ [index: number]: number }>({});

  function getMaxDots(index: number) {
    if (!maxDotsPerMessage.current[index]) {
      maxDotsPerMessage.current[index] = Math.floor(Math.random() * 5) + 3;
    }
    return maxDotsPerMessage.current[index];
  }

  useEffect(() => {
    const messageInterval = setInterval(() => {
      setCurrentMessageIndex((prev) => {
        if (prev < messages.length - 1) {
          return prev + 1;
        } else {
          clearInterval(messageInterval);
          setTimeout(() => {
            setIsComplete(true);
            onComplete?.();
          }, 300);
          return prev;
        }
      });
    }, duration / messages.length);

    return () => clearInterval(messageInterval);
  }, [messages, duration, onComplete]);

  useEffect(() => {
    const spinnerInterval = setInterval(() => {
      setSpinnerChar((prev) => (prev + 1) % spinnerChars.length);
    }, 300);
    return () => clearInterval(spinnerInterval);
  }, [spinnerChars.length]);

  useEffect(() => {
    const dotsInterval = setInterval(() => {
      setDotCounts((prev) => {
        const newCounts = { ...prev };

        for (let i = 0; i <= currentMessageIndex; i++) {
          if (messages[i].includes("{{dots}}")) {
            const currentCount = newCounts[i] || 0;
            const maxDots = getMaxDots(i);

            if (currentCount < maxDots) {
              newCounts[i] = currentCount + 1;
            }
          }
        }

        return newCounts;
      });
    }, 40);

    return () => clearInterval(dotsInterval);
  }, [currentMessageIndex, messages]);

  useEffect(() => {
    if (textRef.current) {
      textRef.current.scrollTop = textRef.current.scrollHeight;
    }
  }, [currentMessageIndex]);

  if (isComplete) {
    return null;
  }

  function renderMessage(message: string, index: number) {
    const html = message.replace(
      /<span class="spinning-indicator"[^>]*><\/span>/g,
      spinnerChars[spinnerChar]
    );
    const parts = html.split("{{dots}}");
    if (parts.length === 1) {
      return <span dangerouslySetInnerHTML={{ __html: html }} />;
    }

    return (
      <>
        <span dangerouslySetInnerHTML={{ __html: parts[0] }} />
        <span
          className="loading-dots-plain"
          style={{ color: "var(--text-primary)", textShadow: "none" }}
        >
          {".".repeat(dotCounts[index] || 0)}
        </span>
        <span dangerouslySetInnerHTML={{ __html: parts[1] }} />
      </>
    );
  }

  return (
    <div className="retro-window loading-boot-window">
      <div className="window-titlebar">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">robotOS.ini startup</span>
        </div>
      </div>

      <div
        className="window-content loading-window-content"
        style={{
          height: loadingHeight,
          padding: "6px",
          paddingTop: "16px",
          paddingBottom: "6px",
        }}
      >
        <div className="retro-loading-text" ref={textRef}>
          {messages.slice(0, currentMessageIndex + 1).map((message, index) => (
            <div key={index} className="terminal-message">
              {renderMessage(message, index)}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
