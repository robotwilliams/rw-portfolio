"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { hasBooted, rememberBoot } from "@/lib/boot";
import BootScreen from "./BootScreen";

const subscribe = () => () => {};

/**
 * Plays the boot screen over the desktop, which stays inert until it ends.
 * It plays once per visit.
 */
export default function PageLoadWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const seen = useSyncExternalStore(subscribe, hasBooted, () => false);
  const [finished, setFinished] = useState(false);
  const booting = !seen && !finished;
  const finishBoot = useCallback(() => {
    rememberBoot();
    setFinished(true);
  }, []);

  // The open window could not take the focus while the desktop was inert
  useEffect(() => {
    if (!booting) document.querySelector<HTMLElement>(".desktop-window.active")?.focus();
  }, [booting]);

  return (
    <>
      <div inert={booting}>{children}</div>
      {booting && <BootScreen onDone={finishBoot} />}
    </>
  );
}
