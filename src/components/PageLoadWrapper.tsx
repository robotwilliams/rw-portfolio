"use client";

import { useCallback, useEffect, useState } from "react";
import BootScreen from "./BootScreen";

/** Plays the boot screen over the desktop, which stays inert until it ends. */
export default function PageLoadWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const [booting, setBooting] = useState(true);
  const finishBoot = useCallback(() => setBooting(false), []);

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
