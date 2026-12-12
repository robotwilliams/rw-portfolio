"use client";

import { usePathname } from "next/navigation";
import { useContext } from "react";
import { DesktopContext } from "./DesktopContext";
import PixelIcon from "./PixelIcon";
import VintageButton from "./VintageButton";

export const NOT_FOUND_ID = "not-found";

export default function NotFoundMessage() {
  const { closeWindow } = useContext(DesktopContext);
  const path = usePathname().replaceAll("/", "\\");

  return (
    <div className="message">
      <PixelIcon name="alert" size={64} />
      <h1>Not Found</h1>
      <p>This robot looked everywhere. Nothing lives at this address.</p>
      <p className="lcd message-path">
        <span>C:\ROBOT{path}</span>
        <span>Error 404</span>
      </p>
      <VintageButton
        type="button"
        className="default-button"
        onClick={() => closeWindow({ id: NOT_FOUND_ID })}
      >
        OK
      </VintageButton>
    </div>
  );
}
