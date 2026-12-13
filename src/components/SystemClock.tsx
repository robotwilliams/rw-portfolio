"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";

function formatClock(date: Date) {
  const hours = date.getHours();
  const twelve = String(hours % 12 || 12).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");
  const meridiem = hours < 12 ? "AM" : "PM";

  return `${twelve}:${minutes}:${seconds} ${meridiem}`;
}

const getTime = () => formatClock(new Date());
const getServerTime = () => "";

// Fire on the next whole second, then every second after that.
function subscribeClock(onChange: () => void) {
  let interval = 0;
  let timeout = 0;

  const arm = () => {
    window.clearTimeout(timeout);
    window.clearInterval(interval);

    const wait = 1000 - (Date.now() % 1000);

    timeout = window.setTimeout(() => {
      onChange();
      interval = window.setInterval(onChange, 1000);
    }, wait);
  };

  const onVisible = () => {
    if (document.visibilityState !== "visible") return;

    onChange();
    arm();
  };

  arm();
  document.addEventListener("visibilitychange", onVisible);

  return () => {
    window.clearTimeout(timeout);
    window.clearInterval(interval);
    document.removeEventListener("visibilitychange", onVisible);
  };
}

export default function SystemClock() {
  const time = useSyncExternalStore(subscribeClock, getTime, getServerTime);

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
