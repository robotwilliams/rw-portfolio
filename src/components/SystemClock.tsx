"use client";

import Image from "next/image";
import { useSyncExternalStore } from "react";
import { every } from "@/lib/every";

const everySecond = every(1000);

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
