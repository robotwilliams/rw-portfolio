import { useCallback, useEffect, useRef, useState } from "react";
import { nextZIndex } from "@/lib/window-layout";

// A button on the desktop that opens a small window beside it.
// Escape or a click anywhere else closes it.
export default function usePopup() {
  const [isOpen, setIsOpen] = useState(false);
  const [zIndex, setZIndex] = useState(0);
  const popupRef = useRef<HTMLDivElement>(null);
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
      if (!popupRef.current?.contains(e.target as Node)) setIsOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen, close]);

  return {
    isOpen,
    close,
    popupProps: { ref: popupRef, style: isOpen ? { zIndex } : undefined },
    buttonProps: {
      ref: buttonRef,
      type: "button" as const,
      "aria-expanded": isOpen,
      onClick: () => {
        setZIndex(nextZIndex());
        setIsOpen(!isOpen);
      },
    },
  };
}
