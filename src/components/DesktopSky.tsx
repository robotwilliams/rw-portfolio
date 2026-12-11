"use client";

import Image from "next/image";
import { CSSProperties, ReactNode, useSyncExternalStore } from "react";

type TimeOfDay = "morning" | "afternoon" | "evening" | "night";

// Display sizes, exactly twice the native pixels
const cloudSizes = {
  a: { width: 224, height: 96 },
  b: { width: 160, height: 72 },
  c: { width: 112, height: 52 },
};

// Kept above and below the wordmark. x is where a cloud rests when motion is reduced. A negative delay starts it mid-drift.
const clouds = [
  { shape: "a", x: "58%", y: "6%", speed: "170s", delay: "-110s" },
  { shape: "c", x: "34%", y: "12%", speed: "240s", delay: "-92s" },
  { shape: "b", x: "84%", y: "20%", speed: "200s", delay: "-176s" },
  { shape: "a", x: "14%", y: "62%", speed: "190s", delay: "-46s" },
  { shape: "b", x: "40%", y: "68%", speed: "220s", delay: "-104s" },
] as const;

function getTimeOfDay(): TimeOfDay {
  const hour = new Date().getHours();

  if (hour < 6 || hour >= 22) return "night";
  if (hour < 12) return "morning";
  if (hour < 18) return "afternoon";
  return "evening";
}

function everyMinute(onChange: () => void) {
  const timer = setInterval(onChange, 60_000);
  return () => clearInterval(timer);
}

// The server does not know the visitor's time
const getServerTimeOfDay = () => null;

export default function DesktopSky({ children }: { children?: ReactNode }) {
  const time = useSyncExternalStore<TimeOfDay | null>(everyMinute, getTimeOfDay, getServerTimeOfDay);

  return (
    <div className="sky" data-time={time ?? undefined}>
      <div className="sky-stars" />

      {time && (
        <Image
          className="sky-orb pixel-icon"
          src={`/images/pixel-${time === "night" ? "moon" : "sun"}.png`}
          alt=""
          width={128}
          height={128}
          unoptimized
        />
      )}

      {clouds.map(({ shape, x, y, speed, delay }) => {
        const { width, height } = cloudSizes[shape];

        return (
          <Image
            key={y}
            className="sky-cloud pixel-icon"
            src={`/images/pixel-cloud-${shape}.png`}
            alt=""
            width={width}
            height={height}
            style={
              { "--x": x, "--y": y, "--w": `${width}px`, "--speed": speed, "--delay": delay } as CSSProperties
            }
            unoptimized
          />
        );
      })}

      <div className="sky-hills sky-hills-back" />
      <div className="sky-hills sky-hills-front" />

      {children && <div className="wordmark">{children}</div>}
    </div>
  );
}
