import { useEffect, useRef, useState } from "react";

// סרגל עליון עם תפריט המבורגר.
// items: [{ label, onClick, active?, danger?, separator? }]
export default function TopBar({ title, items }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const outside = (e) => {
      if (!ref.current?.contains(e.target)) setOpen(false);
    };
    const esc = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div className="topbar">
      <div className="menu-wrap" ref={ref}>
        <button
          type="button"
          className="menu-btn"
          aria-label="תפריט"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M4 7h16M4 12h16M4 17h16"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          </svg>
        </button>
        {open && (
          <div className="menu-panel" role="menu">
            {items.map((it, i) =>
              it.separator ? (
                <div className="menu-sep" key={i} role="separator" />
              ) : (
                <button
                  type="button"
                  role="menuitem"
                  key={i}
                  className={
                    "menu-item" +
                    (it.active ? " active" : "") +
                    (it.danger ? " danger" : "")
                  }
                  onClick={() => {
                    setOpen(false);
                    it.onClick();
                  }}
                >
                  {it.label}
                </button>
              ),
            )}
          </div>
        )}
      </div>
      <h1>{title}</h1>
    </div>
  );
}
