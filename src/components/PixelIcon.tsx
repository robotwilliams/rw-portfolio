import Image from "next/image";
import type { WeatherKind } from "@/lib/weather";

export type IconName =
  | "about"
  | "work"
  | "services"
  | "videos"
  | "contact"
  | "folder"
  | "folder-open"
  | "start"
  | "calculator"
  | "paint"
  | "controls"
  | "note"
  | "image"
  | "resume"
  | "code"
  | "case"
  | "pen"
  | "home"
  | "alert"
  | `weather-${WeatherKind}`;

interface PixelIconProps {
  name: IconName;
  size?: 32 | 64;
  className?: string;
}

// Sprites are drawn at half size, so each art pixel covers 2 screen pixels
export default function PixelIcon({ name, size = 32, className = "" }: PixelIconProps) {
  return (
    <Image
      src={`/images/icons/${name}${size === 32 ? "-16" : ""}.png`}
      alt=""
      width={size}
      height={size}
      className={`pixel-icon ${className}`}
      loading="eager"
      unoptimized
    />
  );
}
