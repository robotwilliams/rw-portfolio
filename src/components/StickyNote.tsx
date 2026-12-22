import { NOTE } from "@/lib/site";
import type { ProjectView } from "@/types";
import WindowTitlebar from "./WindowTitlebar";

export interface StickyNoteProps {
  featured?: ProjectView;
  onClose: () => void;
}

export default function StickyNote({ featured, onClose }: StickyNoteProps) {
  return (
    <aside className="retro-window sticky-note" aria-label={NOTE.title} data-place={NOTE.title}>
      <WindowTitlebar title={NOTE.title} icon="note" onClose={onClose} />
      <div className="sticky-note-paper">
        {NOTE.lines.map((line) => (
          <p key={line}>{line}</p>
        ))}
        {featured && <a href={`/work/${featured.slug}`} data-track="Sticky note project">See featured: {featured.title}</a>}
      </div>
    </aside>
  );
}
