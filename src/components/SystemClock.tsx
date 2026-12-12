"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";

function subscribe(onTick: () => void) {
  const timer = setInterval(onTick, 1000);
  return () => clearInterval(timer);
}

const getTime = () => new Date().toLocaleTimeString();
const getServerTime = () => "";

export default function SystemClock() {
  const time = useSyncExternalStore(subscribe, getTime, getServerTime);

  if (!time) return null;

  return (
    <div className="lcd clock">
      <Image
        className="hourglass pixel-icon"
        src="/images/hourglass.png"
        alt=""
        width={14}
        height={20}
        unoptimized
      />
      <span>{time}</span>
    </div>
  );
}
