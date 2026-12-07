import { useRef } from "react";
import { DesktopIconSvg } from "./PixelIcons";

export default function Win95Window({
  id,
  iconId,
  title,
  pathText,
  statusLeft,
  statusRight,
  isActive,
  isMaximized,
  position,
  zIndex,
  onFocus,
  onMove,
  onMinimize,
  onToggleMaximize,
  onClose,
  children,
}) {
  const dragState = useRef(null);

  const handleTitlePointerDown = (e) => {
    if (e.target.closest("button") || isMaximized || window.innerWidth <= 860) {
      return;
    }
    onFocus();
    dragState.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: position.x,
      origY: position.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handleTitlePointerMove = (e) => {
    if (!dragState.current) return;
    const dx = e.clientX - dragState.current.startX;
    const dy = e.clientY - dragState.current.startY;
    const nextX = Math.max(8, Math.min(window.innerWidth - 260, dragState.current.origX + dx));
    const nextY = Math.max(8, Math.min(window.innerHeight - 120, dragState.current.origY + dy));
    onMove(nextX, nextY);
  };

  const handleTitlePointerUp = () => {
    dragState.current = null;
  };

  const style = isMaximized
    ? { zIndex }
    : {
        zIndex,
        "--win-x": `${position.x}px`,
        "--win-y": `${position.y}px`,
      };

  return (
    <section
      id={`win-${id}`}
      className={`win95-window ${isActive ? "is-active" : "is-inactive"} ${isMaximized ? "is-maximized" : ""}`}
      style={style}
      aria-label={title}
      onMouseDown={onFocus}
    >
      <header
        className="win95-titlebar"
        onPointerDown={handleTitlePointerDown}
        onPointerMove={handleTitlePointerMove}
        onPointerUp={handleTitlePointerUp}
        onDoubleClick={onToggleMaximize}
      >
        <div className="win95-titlebar-left">
          <DesktopIconSvg id={iconId} size={16} />
          <span className="win95-titlebar-text">{title}</span>
        </div>

        <div className="win95-controls">
          <button
            type="button"
            className="win95-ctrl-btn"
            onClick={(e) => {
              e.stopPropagation();
              onMinimize();
            }}
            aria-label={`Minimize ${title}`}
            title="Minimize"
          >
            _
          </button>
          <button
            type="button"
            className="win95-ctrl-btn"
            onClick={(e) => {
              e.stopPropagation();
              onToggleMaximize();
            }}
            aria-label={isMaximized ? `Restore ${title}` : `Maximize ${title}`}
            title={isMaximized ? "Restore" : "Maximize"}
          >
            {isMaximized ? "❐" : "□"}
          </button>
          <button
            type="button"
            className="win95-ctrl-btn win95-close-btn"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label={`Close ${title}`}
            title="Close"
          >
            ×
          </button>
        </div>
      </header>

      {pathText && (
        <div className="win95-addressbar">
          <span className="win95-address-label">Address</span>
          <div className="win95-address-field">{pathText}</div>
        </div>
      )}

      <div className="win95-body">{children}</div>

      <footer className="win95-statusbar">
        <span className="win95-status-cell">{statusLeft}</span>
        {statusRight && (
          <span className="win95-status-cell win95-status-right">
            {statusRight}
          </span>
        )}
      </footer>
    </section>
  );
}
