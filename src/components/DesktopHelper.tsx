"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { nextZIndex } from "@/lib/window-layout";
import StickyNote, { type StickyNoteProps } from "./StickyNote";

// A small robot that looks over the taskbar and holds the sticky note
export default function DesktopHelper({ featured }: Pick<StickyNoteProps, "featured">) {
  const [isOpen, setIsOpen] = useState(false);
  const [zIndex, setZIndex] = useState(0);
  const helperRef = useRef<HTMLDivElement>(null);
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
    const handlePointerDown = (e: PointerEvent) => {
      if (!helperRef.current?.contains(e.target as Node)) setIsOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen, close]);

  return (
    <div ref={helperRef} className="desktop-helper" style={isOpen ? { zIndex } : undefined}>
      <button
        ref={buttonRef}
        type="button"
        className="helper-button"
        aria-label="What I'm up to"
        aria-expanded={isOpen}
        onClick={() => {
          setZIndex(nextZIndex());
          setIsOpen(!isOpen);
        }}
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
      {isOpen && <StickyNote featured={featured} onClose={close} />}
    </div>
  );
}
