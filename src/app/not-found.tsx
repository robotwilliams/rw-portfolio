import Link from "next/link";
import CrtGlass from "@/components/CrtGlass";
import DesktopSky from "@/components/DesktopSky";
import WindowTitlebar from "@/components/WindowTitlebar";

export default function NotFound() {
  return (
    <main className="desktop flex items-center justify-center p-4">
      <DesktopSky />
      <div className="retro-window active relative">
        <WindowTitlebar title="Error 404" icon="folder" />
        <div className="window-content">
          <div className="message">
            <h1>Page not found</h1>
            <p>This robot looked everywhere. Nothing lives at this address.</p>
            <Link href="/">Back to the desktop</Link>
          </div>
        </div>
      </div>
      <CrtGlass />
    </main>
  );
}
