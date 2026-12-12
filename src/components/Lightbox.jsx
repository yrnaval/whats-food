import { useEffect, useRef } from "react";

export default function Lightbox({ item, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (item && !dialog.open) {
      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }
    } else if (!item && dialog.open) {
      if (typeof dialog.close === "function") {
        dialog.close();
      } else {
        dialog.removeAttribute("open");
      }
    }
  }, [item]);

  return (
    <dialog
      ref={dialogRef}
      className="lightbox"
      aria-labelledby="lightboxTitle"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      <div className="lightbox-inner">
        <div className="lightbox-head">
          <h2 className="lightbox-title" id="lightboxTitle">
            {item?.title || ""}
          </h2>
          <button type="button" className="lightbox-close" onClick={onClose}>
            Close
          </button>
        </div>
        {item && <img className="lightbox-img" src={item.src} alt={item.title} />}
      </div>
    </dialog>
  );
}
