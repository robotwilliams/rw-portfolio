import PixelIcon, { type IconName } from "./PixelIcon";

interface WindowTitlebarProps {
  title: string;
  icon: IconName;
  onDragStart?: React.PointerEventHandler<HTMLElement>;
  onMinimize?: () => void;
  onClose?: () => void;
}

export default function WindowTitlebar({
  title,
  icon,
  onDragStart,
  onMinimize,
  onClose,
}: WindowTitlebarProps) {
  return (
    <header
      className={`window-titlebar ${onDragStart ? "cursor-move touch-none" : ""}`}
      onPointerDown={onDragStart}
    >
      <div className="window-title">
        <PixelIcon name={icon} />
        <span>{title}</span>
      </div>
      <div className="window-controls">
        {onMinimize && (
          <button
            type="button"
            className="window-button minimize"
            data-track="Minimize"
            onClick={onMinimize}
            aria-label={`Minimize ${title} window`}
          />
        )}
        {onClose && (
          <button
            type="button"
            className="window-button close"
            data-track="Close"
            onClick={onClose}
            aria-label={`Close ${title} window`}
          />
        )}
      </div>
    </header>
  );
}
