"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import PixelIcon from "./PixelIcon";
import { vintageButtonClass } from "./VintageButton";

export default function NotFoundMessage() {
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
      <Link href="/" className={vintageButtonClass({ className: "default-button" })}>
        OK
      </Link>
    </div>
  );
}
