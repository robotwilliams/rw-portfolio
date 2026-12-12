import { NOTE } from "@/lib/site";
import WindowTitlebar from "./WindowTitlebar";

export default function StickyNote({ onClose }: { onClose: () => void }) {
  return (
    <aside className="retro-window sticky-note" aria-label={NOTE.title}>
      <WindowTitlebar title={NOTE.title} icon="note" onClose={onClose} />
      <div className="sticky-note-paper">
        {NOTE.lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
        <a href={`/work/${NOTE.featured.slug}`}>See featured: {NOTE.featured.shortTitle}</a>
      </div>
    </aside>
  );
}
