import { useState } from "react";
import { TAG_GROUPS } from "../lib/tags";

export default function TagChips({ selected, onToggle }) {
  // קבוצות שכבר יש בהן בחירה נפתחות מראש, השאר סגורות
  const [open, setOpen] = useState(() =>
    TAG_GROUPS.filter((g) => g.tags.some((t) => selected.includes(t))).map(
      (g) => g.name,
    ),
  );
  const toggleOpen = (name) =>
    setOpen((cur) =>
      cur.includes(name) ? cur.filter((n) => n !== name) : [...cur, name],
    );

  return (
    <div className="taggroups">
      {TAG_GROUPS.map((g) => {
        const count = g.tags.filter((t) => selected.includes(t)).length;
        const isOpen = open.includes(g.name);
        return (
          <div className="taggroup" key={g.name}>
            <button
              type="button"
              className={"taghead" + (count ? " has" : "")}
              aria-expanded={isOpen}
              onClick={() => toggleOpen(g.name)}
            >
              <span>
                {g.name}
                {count > 0 && <span className="tagcount">{count}</span>}
              </span>
              <span className="tagarrow" aria-hidden="true">
                {isOpen ? "▲" : "▼"}
              </span>
            </button>
            {isOpen && (
              <div className="tagrow">
                {g.tags.map((t) => (
                  <button
                    type="button"
                    key={t}
                    aria-pressed={selected.includes(t)}
                    className={"tag" + (selected.includes(t) ? " on" : "")}
                    onClick={() => onToggle(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}