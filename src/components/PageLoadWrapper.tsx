"use client";

import { useCallback, useState } from "react";
import BootScreen from "./BootScreen";

/** Plays the boot screen over the desktop, which stays inert until it ends. */
export default function PageLoadWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const [booting, setBooting] = useState(true);
  const finishBoot = useCallback(() => setBooting(false), []);

  return (
    <>
      <div inert={booting}>{children}</div>
      {booting && <BootScreen onDone={finishBoot} />}
    </>
  );
}
