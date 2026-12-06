import { useEffect, useRef } from "react";
import { CloseIcon } from "./Icons";

export default function LightboxDialog({ image, onClose }) {
  const dialogRef = useRef(null);
  const pressedOutside = useRef(false);

  const isOutside = (e) => {
    const rect = dialogRef.current?.getBoundingClientRect();
    if (!rect) return false;
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (image && !dialog.open) {
      dialog.showModal();
    } else if (!image && dialog.open) {
      dialog.close();
    }
  }, [image]);

  return (
    <dialog
      ref={dialogRef}
      {...{ closedby: "any" }}
      className="os-lightbox"
      aria-labelledby="lightbox-heading"
      onClose={() => {
        if (dialogRef.current) {
          dialogRef.current.returnValue = "";
        }
        onClose();
      }}
      onPointerDown={(e) => {
        pressedOutside.current = isOutside(e);
      }}
      onPointerUp={(e) => {
        if (pressedOutside.current && isOutside(e)) {
          dialogRef.current?.close();
        }
        pressedOutside.current = false;
      }}
    >
      {image && (
        <div className="os-lightbox-frame">
          <header className="os-titlebar os-lightbox-bar">
            <div className="os-titlebar-left">
              <span className="os-dots" aria-hidden="true">
                <span className="os-dot os-dot-red" />
                <span className="os-dot os-dot-yellow" />
                <span className="os-dot os-dot-green" />
              </span>
              <h1 id="lightbox-heading" className="os-lightbox-title">
                {image.title}
              </h1>
            </div>
            <button
              type="button"
              className="os-btn os-btn-icon"
              autoFocus
              onClick={() => dialogRef.current?.close()}
              aria-label="Close image preview"
            >
              <CloseIcon />
            </button>
          </header>

          <div className="os-lightbox-body">
            <img
              src={image.image}
              alt={image.title}
              width={image.width}
              height={image.height}
              className="os-lightbox-img"
            />
            {image.caption && (
              <p className="os-lightbox-caption">{image.caption}</p>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
