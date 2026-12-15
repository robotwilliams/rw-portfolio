"use client";

import Image from "next/image";
import StickyNote, { type StickyNoteProps } from "./StickyNote";
import usePopup from "./usePopup";

// A small robot that looks over the taskbar and holds the sticky note
export default function DesktopHelper({ featured }: Pick<StickyNoteProps, "featured">) {
  const { isOpen, close, popupProps, buttonProps } = usePopup();

  return (
    <div className="desktop-helper" {...popupProps}>
      <button className="helper-button" aria-label="What I'm up to" data-track="What I'm up to" {...buttonProps}>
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
