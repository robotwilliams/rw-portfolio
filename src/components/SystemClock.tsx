"use client";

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
    <div className="clock">
      <svg
        className="hourglass"
        width="24"
        height="32"
        viewBox="0 0 12 16"
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        <path fill="#ece4fa" d="M1 2h10v3h-1v1H9v1H8v2h1v1h1v1h1v3H1v-3h1v-1h1V9h1V7H3V6H2V5H1z" />
        <path fill="#fff" d="M2 2h1v2H2zM2 11h1v2H2z" />
        <path fill="#e0a83d" d="M3 4h6v1H8v1H7v6h1v1h2v1H2v-1h2v-1h1V6H4V5H3z" />
        <path fill="#ffcf3f" d="M0 0h12v1H0zM0 14h12v1H0zM3 4h2v1H3z" />
        <path fill="#a8702a" d="M0 1h12v1H0zM0 15h12v1H0z" />
      </svg>
      <span>{time}</span>
    </div>
  );
}
