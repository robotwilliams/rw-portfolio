"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { RESUME_URL } from "@/lib/site";
import { nextZIndex } from "@/lib/window-layout";
import type { ProjectLink } from "@/types";
import CrtGlass from "./CrtGlass";
import { DesktopContext, type DesktopApp } from "./DesktopContext";
import DesktopSky from "./DesktopSky";
import NotFoundMessage, { NOT_FOUND_ID } from "./NotFoundMessage";
import PixelIcon from "./PixelIcon";
import { ProjectWindowBySlug } from "./ProjectWindow";
import RetroWindow from "./RetroWindow";
import StickyNote from "./StickyNote";
import SystemClock from "./SystemClock";
import VintageButton, { vintageButtonClass } from "./VintageButton";
import WindowContent from "./WindowContent";

interface DesktopWindow extends DesktopApp {
  isMinimized: boolean;
  zIndex: number;
}

const workApp: DesktopApp = {
  id: "/work",
  title: "Work",
  icon: "work",
  content: <WindowContent page="work" />,
};

const apps: DesktopApp[] = [
  { id: "/about", title: "About", icon: "about", content: <WindowContent page="about" /> },
  workApp,
  { id: "/contact", title: "Contact", icon: "contact", content: <WindowContent page="contact" /> },
];

const notFoundDialog: DesktopApp = {
  id: NOT_FOUND_ID,
  title: "Error 404",
  icon: "start",
  content: <NotFoundMessage />,
  isDialog: true,
};

const trayApps = [
  { title: "Calculator", icon: "calculator" },
  { title: "Paint", icon: "paint" },
] as const;

const subscribe = () => () => {};

interface RetroDesktopProps {
  projects: ProjectLink[];
  isNotFound?: boolean;
}

export default function RetroDesktop({ projects, isNotFound = false }: RetroDesktopProps) {
  const pathname = usePathname();

  // Every app with an address of its own
  const linkedApps: DesktopApp[] = [
    ...apps,
    ...projects.map(({ slug, title }) => ({
      id: `/work/${slug}`,
      title,
      icon: "folder" as const,
      content: <ProjectWindowBySlug slug={slug} />,
    })),
  ];

  const [windows, setWindows] = useState<DesktopWindow[]>(() =>
    // Starts with the window for the current route. A project opens on top of Work.
    (isNotFound
      ? [notFoundDialog]
      : linkedApps.filter(({ id }) => `${pathname}/`.startsWith(`${id}/`))
    )
      .map((app) => ({ ...app, isMinimized: false, zIndex: nextZIndex() }))
  );
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);
  const taskbarRef = useRef<HTMLDivElement>(null);
  const [isNoteOpen, setIsNoteOpen] = useState(true);
  const [openMenu, setOpenMenu] = useState<"start" | "tray" | null>(null);

  // Windows measure the screen, so the server leaves them out
  const isBrowser = useSyncExternalStore(subscribe, () => true, () => false);

  // The active window is the one on top
  const activeId = windows
    .filter((w) => !w.isMinimized)
    .sort((a, b) => b.zIndex - a.zIndex)[0]?.id;

  // Opens a window, or restores it and brings it to the front
  const openWindow = useCallback((app: DesktopApp) => {
    const opened = { ...app, isMinimized: false, zIndex: nextZIndex() };
    setWindows((prev) =>
      prev.some((w) => w.id === app.id)
        ? prev.map((w) => (w.id === app.id ? opened : w))
        : [...prev, opened]
    );
  }, []);

  const closeWindow = useCallback(({ id, onClose }: Pick<DesktopApp, "id" | "onClose">) => {
    setWindows((prev) => prev.filter((w) => w.id !== id));
    onClose?.();
  }, []);

  const desktop = useMemo(() => ({ openWindow, closeWindow }), [openWindow, closeWindow]);

  const minimizeWindow = (id: string) =>
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, isMinimized: true } : w)));

  const toggleMenu = (menu: "start" | "tray") =>
    setOpenMenu((prev) => (prev === menu ? null : menu));

  // Links between pages open a window instead of reloading the desktop
  const handleLinkClick = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    const href = (e.target as Element).closest("a")?.getAttribute("href");
    const app = linkedApps.find(({ id }) => id === href);
    if (!app) return;

    e.preventDefault();
    openWindow(app);
  };

  // A narrow taskbar scrolls, so keep the active window's button in view
  useEffect(() => {
    taskbarRef.current
      ?.querySelector('[aria-pressed="true"]')
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [activeId]);

  // Closes the open menu on Escape or a click elsewhere
  useEffect(() => {
    if (!openMenu) return;

    const handleClick = (e: MouseEvent) => {
      const target = e.target as Element;
      if (!target.closest(".os-menu, .start-button, .system-tray-icon")) setOpenMenu(null);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };

    document.addEventListener("click", handleClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [openMenu]);

  return (
    <DesktopContext.Provider value={desktop}>
      <div
        className="desktop"
        onPointerDown={(e) => {
          if (!(e.target as Element).closest(".desktop-icon")) setSelectedIcon(null);
        }}
        onClick={handleLinkClick}
      >
        <DesktopSky>
          <h1>Robot Williams</h1>
          <p>Rob Williams. Frontend Maker.</p>
          <div className="hero-actions">
            <VintageButton
              type="button"
              variant="purple"
              className="hero-button"
              onClick={() => openWindow(workApp)}
            >
              <PixelIcon name="work" />
              View Work
            </VintageButton>
            {RESUME_URL && (
              <a
                href={RESUME_URL}
                className={vintageButtonClass({ variant: "face", className: "hero-button" })}
              >
                <PixelIcon name="resume" />
                Resume
              </a>
            )}
          </div>
        </DesktopSky>

        {isNoteOpen && <StickyNote onClose={() => setIsNoteOpen(false)} />}

        <nav className="desktop-icons" aria-label="Desktop">
          {apps.map((app) => (
            <button
              key={app.id}
              type="button"
              className={`desktop-icon ${selectedIcon === app.id ? "selected" : ""}`}
              onClick={() => {
                setSelectedIcon(app.id);
                openWindow(app);
              }}
            >
              <PixelIcon name={app.icon} size={64} />
              <span className="icon-label">{app.title}</span>
            </button>
          ))}
        </nav>

        {isBrowser && windows.map((w, index) => (
          <RetroWindow
            key={w.id}
            title={w.title}
            icon={w.icon}
            index={index}
            zIndex={w.zIndex}
            isActive={w.id === activeId}
            isMinimized={w.isMinimized}
            isDialog={w.isDialog}
            onActivate={() => openWindow(w)}
            onMinimize={() => minimizeWindow(w.id)}
            onClose={() => closeWindow(w)}
          >
            {w.content}
          </RetroWindow>
        ))}

        <nav className="taskbar" aria-label="Taskbar">
          <button
            type="button"
            className="start-button"
            onClick={() => toggleMenu("start")}
            aria-expanded={openMenu === "start"}
            aria-controls="start-menu"
          >
            <PixelIcon name="start" />
            <span className="max-sm:sr-only">Start</span>
          </button>

          {openMenu === "start" && (
            <div className="os-menu start-menu" id="start-menu">
              <div className="start-menu-banner">
                <Image
                  className="pixel-icon"
                  src="/images/logo-B-mini.png"
                  alt="robotOS"
                  width={180}
                  height={62}
                  unoptimized
                />
              </div>
              <div className="os-menu-items">
                {apps.map((app) => (
                  <button
                    key={app.id}
                    type="button"
                    className="os-menu-item"
                    onClick={() => {
                      openWindow(app);
                      setOpenMenu(null);
                    }}
                  >
                    <PixelIcon name={app.icon} />
                    <span>{app.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="taskbar-windows" ref={taskbarRef}>
            {windows.map((w) => (
              <button
                key={w.id}
                type="button"
                className="taskbar-button"
                onClick={() => (w.id === activeId ? minimizeWindow(w.id) : openWindow(w))}
                aria-pressed={w.id === activeId}
              >
                <PixelIcon name={w.icon} />
                <span className="max-sm:sr-only">{w.title}</span>
              </button>
            ))}
          </div>

          <div className="system-tray">
            <button
              type="button"
              className="system-tray-icon"
              onClick={() => toggleMenu("tray")}
              aria-label="System tray"
              aria-expanded={openMenu === "tray"}
              aria-controls="system-tray-menu"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 8 8"
                fill="currentColor"
                shapeRendering="crispEdges"
                aria-hidden="true"
              >
                <path d="M3 2h2v1h1v1h1v1h1v1H6V5H5V4H3v1H2v1H0V5h1V4h1V3h1z" />
              </svg>
            </button>

            {openMenu === "tray" && (
              <div className="os-menu system-tray-menu" id="system-tray-menu">
                {trayApps.map((app) => (
                  <button key={app.title} type="button" className="os-menu-item" disabled>
                    <PixelIcon name={app.icon} />
                    <span>{app.title}</span>
                    <span>soon</span>
                  </button>
                ))}
              </div>
            )}

            <SystemClock />
          </div>
        </nav>

        <CrtGlass />
      </div>
    </DesktopContext.Provider>
  );
}
