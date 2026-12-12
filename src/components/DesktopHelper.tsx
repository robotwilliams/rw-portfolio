"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import StickyNote from "./StickyNote";

// A small robot that looks over the taskbar and holds the sticky note
export default function DesktopHelper() {
  const [isOpen, setIsOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setIsOpen(false);
    buttonRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, close]);

  return (
    <div className="desktop-helper">
      <button
        ref={buttonRef}
        type="button"
        className="helper-button"
        aria-label="What I'm up to"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
      >
        <Image
          className="pixel-icon"
          src="/images/helper.svg"
          alt=""
          width={56}
          height={46}
          loading="eager"
          unoptimized
        />
      </button>
      {isOpen && <StickyNote onClose={close} />}
    </div>
  );
}
