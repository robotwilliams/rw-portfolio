"use client";

import Image from "next/image";
import { CSSProperties, ReactNode, useContext, useEffect, useState, useSyncExternalStore } from "react";
import { every } from "@/lib/every";
import type { Weather, WeatherKind } from "@/lib/weather";
import { DesktopContext, type TimeOfDay } from "./DesktopContext";
import WeatherReadout from "./WeatherReadout";

// Art sizes in native pixels, shown at exactly twice that
const cloudSizes = {
  a: [112, 48],
  b: [80, 36],
  c: [56, 26],
  d: [34, 16],
  e: [152, 39],
  g: [54, 29],
  h: [100, 23],
  "near-f": [118, 70],
  "near-g": [80, 42],
  "far-b": [44, 20],
  "far-e": [82, 21],
  "far-f": [46, 29],
} as const;

interface Cloud {
  shape: keyof typeof cloudSizes;
  /** Where the cloud rests when motion is reduced. */
  x: string;
  y: string;
  speed: string;
  /** Negative, so the cloud starts mid-drift. */
  delay: string;
  hideOnPhones?: boolean;
}

// Painted far to near. Near clouds are bigger and faster.
const clouds: Cloud[] = [
  { shape: "far-e", x: "18%", y: "59%", speed: "380s", delay: "-60s" },
  { shape: "d", x: "27%", y: "66%", speed: "400s", delay: "-40s" },
  { shape: "far-f", x: "45%", y: "60%", speed: "360s", delay: "-200s" },
  { shape: "far-b", x: "60%", y: "64%", speed: "340s", delay: "-120s" },
  { shape: "d", x: "90%", y: "62%", speed: "400s", delay: "-260s" },
  { shape: "a", x: "12%", y: "15%", speed: "200s", delay: "-110s", hideOnPhones: true },
  { shape: "b", x: "84%", y: "23%", speed: "210s", delay: "-176s" },
  { shape: "c", x: "3%", y: "50%", speed: "240s", delay: "-92s" },
  { shape: "h", x: "20%", y: "47%", speed: "260s", delay: "-150s" },
  { shape: "g", x: "64%", y: "51%", speed: "230s", delay: "-130s" },
  { shape: "e", x: "75%", y: "45%", speed: "250s", delay: "-60s", hideOnPhones: true },
  { shape: "near-f", x: "29%", y: "1%", speed: "160s", delay: "-90s", hideOnPhones: true },
  { shape: "near-g", x: "61%", y: "1%", speed: "170s", delay: "-30s" },
];

function getTimeOfDay(): TimeOfDay {
  const hour = new Date().getHours();

  if (hour < 6 || hour >= 22) return "night";
  if (hour < 12) return "morning";
  if (hour < 18) return "afternoon";
  return "evening";
}

// These hide the sun behind a bank of clouds
const wetWeather: (WeatherKind | undefined)[] = ["rain", "sleet", "snow", "hail"];

const everyMinute = every(60_000);
const everyHalfHour = every(30 * 60_000);

// The server does not know the visitor's time
const getServerTimeOfDay = () => null;

// The art for each layer is in globals.css
function Ground({ className }: { className: string }) {
  return (
    <div className={`ground ${className}`}>
      <span className="ground-shade" />
      <span className="ground-tint" />
      <span className="ground-snow" />
      <span className="ground-rim" />
      <span className="ground-lights" />
    </div>
  );
}

// The weather where the visitor is, or null until it is known
function useWeather() {
  const [weather, setWeather] = useState<Weather | null>(null);

  useEffect(() => {
    const load = () =>
      fetch("/api/weather")
        .then((response) => response.json())
        .then((latest: Weather | null) => setWeather((last) => latest ?? last))
        .catch(() => {}); // Keeps the last weather it had

    load();
    return everyHalfHour(load);
  }, []);

  return weather;
}

// Names the art for the weather layers in globals.css
function getWeatherArt(kind: WeatherKind, time: TimeOfDay | null) {
  const art = (name: string) => `url("/images/weather/${name}${time === "night" ? "-night" : ""}.png")`;

  return {
    "--bank": art("bank"),
    "--far": art(`${kind}-far`),
    "--near": art(`${kind}-near`),
  } as CSSProperties;
}

export default function DesktopSky({ children }: { children?: ReactNode }) {
  const clockTime = useSyncExternalStore<TimeOfDay | null>(everyMinute, getTimeOfDay, getServerTimeOfDay);
  const weather = useWeather();
  const { scenery } = useContext(DesktopContext);

  const time = scenery.time ?? clockTime;
  const kind = scenery.kind ?? weather?.kind;
  const cloudArt = wetWeather.includes(kind) ? "/images/weather/cloud-" : "/images/pixel-cloud-";

  return (
    <>
      <div
        className="sky"
        data-time={time ?? undefined}
        data-weather={kind}
        style={kind && getWeatherArt(kind, time)}
      >
        <div className="sky-stars" />

        {time && (
          <Image
            className="sky-orb pixel-icon"
            src={`/images/pixel-${time === "night" ? "moon" : "sun"}.png`}
            alt=""
            width={128}
            height={128}
            loading="eager"
            unoptimized
          />
        )}

        <div className="weather weather-back" />

        {time &&
          clouds.map(({ shape, x, y, speed, delay, hideOnPhones }) => {
            const [width, height] = cloudSizes[shape].map((size) => size * 2);

            return (
              <Image
                key={`${shape} ${x}`}
                className={`sky-cloud pixel-icon ${hideOnPhones ? "max-sm:hidden" : ""}`}
                src={`${cloudArt}${shape}${time === "night" ? "-night" : ""}.png`}
                alt=""
                width={width}
                height={height}
                style={
                  { "--x": x, "--y": y, "--w": `${width}px`, "--speed": speed, "--delay": delay } as CSSProperties
                }
                loading="eager"
                unoptimized
              />
            );
          })}

        <div className="sky-shooting-star" />

        <Ground className="ground-back" />
        <Ground className="ground-water" />
        <div className="sky-glint" />
        <div className="weather weather-far" />
        <Ground className="ground-front" />
        <div className="weather weather-near" />

        {children && <div className="wordmark">{children}</div>}
      </div>

      {/* Always the real weather, whatever the Controls window picked */}
      {weather && (
        <WeatherReadout
          temperature={weather.temperature}
          kind={weather.kind === "sunny" && clockTime === "night" ? "clear" : weather.kind}
        />
      )}
    </>
  );
}
