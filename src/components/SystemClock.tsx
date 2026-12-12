"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";
import { every } from "@/lib/every";

const everySecond = every(1000);

const getTime = () => new Date().toLocaleTimeString();
const getServerTime = () => "";

export default function SystemClock() {
  const time = useSyncExternalStore(everySecond, getTime, getServerTime);

  if (!time) return null;

  return (
    <div className="lcd clock">
      <Image
        className="hourglass pixel-icon"
        src="/images/hourglass.png"
        alt=""
        width={14}
        height={20}
        loading="eager"
        unoptimized
      />
      <span>{time}</span>
    </div>
  );
}
