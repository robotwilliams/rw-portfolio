import { useState, type ReactNode } from "react";
import PixelIcon from "./PixelIcon";

// A folder in the Start menu. Its programs show under it while it is open.
export default function MenuFolder({ title, children }: { title: string; children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className="os-menu-item"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <PixelIcon name={isOpen ? "folder-open" : "folder"} />
        <span>{title}</span>
      </button>
      {isOpen && (
        <div className="os-menu-folder" role="group" aria-label={title}>
          {children}
        </div>
      )}
    </>
  );
}
