"use client";

import { sendGTMEvent } from "@next/third-parties/google";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { RESUME_URL } from "@/lib/site";
import { nextZIndex } from "@/lib/window-layout";
import type { DesktopContent } from "@/types";
import CrtGlass from "./CrtGlass";
import { DesktopContext, type DesktopApp, type Scenery } from "./DesktopContext";
import DesktopHelper from "./DesktopHelper";
import DesktopSky from "./DesktopSky";
import NotFoundMessage, { NOT_FOUND_ID } from "./NotFoundMessage";
import PixelIcon from "./PixelIcon";
import RetroWindow from "./RetroWindow";
import SystemClock from "./SystemClock";
import Calculator from "./Calculator";
import Controls from "./Controls";
import Paint from "./Paint";
import { vintageButtonClass } from "./VintageButton";
import { getApps, getPrivacyApp, getProjectApps, WORK_PATH } from "./WindowContent";

interface DesktopWindow extends DesktopApp {
  isMinimized: boolean;
  zIndex: number;
}

const notFoundDialog: DesktopApp = {
  id: NOT_FOUND_ID,
  title: "Error 404",
  icon: "start",
  content: <NotFoundMessage />,
  isDialog: true,
};

const trayApps: DesktopApp[] = [
  {
    id: "calculator",
    title: "Calculator",
    icon: "calculator",
    size: { width: 360, height: 760 },
    content: <Calculator />,
  },
  {
    id: "paint",
    title: "Paint",
    icon: "paint",
    size: { width: 640, height: 560 },
    content: <Paint />,
  },
  {
    id: "controls",
    title: "Controls",
    icon: "controls",
    size: { width: 320, height: 328 },
    content: <Controls />,
  },
];

const subscribe = () => () => {};

interface RetroDesktopProps {
  content: DesktopContent;
  isNotFound?: boolean;
}

export default function RetroDesktop({ content, isNotFound = false }: RetroDesktopProps) {
  const pathname = usePathname();

  const apps = getApps(content);
  const startMenuApps = [...apps, ...trayApps, getPrivacyApp(content)];

  // Every app with an address of its own
  const linkedApps = [...startMenuApps, ...getProjectApps(content)];

  // The window's own heading leads on every page but the first
  const Wordmark = pathname === "/" ? "h1" : "div";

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
  const [scenery, setScenery] = useState<Scenery>({});
  const [openMenu, setOpenMenu] = useState<"start" | "tray" | null>(null);

  // Windows measure the screen, so the server sends only the words of the top one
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

  const desktop = useMemo(
    () => ({ openWindow, closeWindow, scenery, setScenery }),
    [openWindow, closeWindow, scenery]
  );

  const minimizeWindow = (id: string) =>
    setWindows((prev) => prev.map((w) => (w.id === id ? { ...w, isMinimized: true } : w)));

  const toggleMenu = (menu: "start" | "tray") =>
    setOpenMenu((prev) => (prev === menu ? null : menu));

  // Counts each newly opened window. The first ones came with the page view.
  const countedIds = useRef(windows.map(({ id }) => id));
  useEffect(() => {
    windows
      .filter(({ id }) => !countedIds.current.includes(id))
      .forEach(({ title }) => sendGTMEvent({ event: "window_open", window_name: title }));
    countedIds.current = windows.map(({ id }) => id);
  }, [windows]);

  // Links between pages open a window instead of reloading the desktop
  const handleLinkClick = (e: React.MouseEvent) => {
    const href = (e.target as Element).closest("a")?.getAttribute("href");
    if (href?.startsWith("mailto:")) sendGTMEvent({ event: "email_click" });

    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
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
          <Wordmark className="wordmark-name">Robot Williams</Wordmark>
          <p>Rob Williams. Frontend Maker.</p>
          <div className="hero-actions">
            <a
              href={WORK_PATH}
              className={vintageButtonClass({ variant: "purple", className: "hero-button" })}
            >
              <PixelIcon name="work" />
              View Work
            </a>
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

        <DesktopHelper featured={content.projects.find((project) => project.featured)} />

        <nav className="desktop-icons" aria-label="Desktop">
          {apps.map((app) => (
            <a
              key={app.id}
              href={app.id}
              className={`desktop-icon ${selectedIcon === app.id ? "selected" : ""}`}
              onClick={() => setSelectedIcon(app.id)}
            >
              <PixelIcon name={app.icon} size={64} />
              <span className="icon-label">{app.title}</span>
            </a>
          ))}
        </nav>

        {!isBrowser && <div className="sr-only">{windows.at(-1)?.content}</div>}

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
            size={w.size}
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
                {startMenuApps.map((app) => (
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
            )}

            <SystemClock />
          </div>
        </nav>

        <CrtGlass />
      </div>
    </DesktopContext.Provider>
  );
}
