import { useState } from "react";
import TagChips from "../components/TagChips";
import useSongFilter from "../hooks/useSongFilter";
import { matchesTags } from "../lib/tags";
import { matchesQuery } from "../lib/search";

// בחירת שירים להוספה לרשימה: חיפוש, סינון לפי תגיות, ובחירה מרובה.
// existing: קבוצה (Set) של מזהי שירים שכבר ברשימה.
export default function SongPicker({ songs, existing, onAdd, onCancel }) {
  const { q, setQ, sel, setSel, showF, setShowF, toggleSel } = useSongFilter();
  const [picked, setPicked] = useState([]);
  const [busy, setBusy] = useState(false);

  const toggle = (id) =>
    setPicked((cur) =>
      cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id],
    );
  const shown = songs.filter((x) => matchesQuery(x, q) && matchesTags(x, sel));
  const add = async () => {
    setBusy(true);
    await onAdd(picked);
    setBusy(false);
  };

  return (
    <>
      <p className="empty" style={{ margin: "4px 0" }}>
        בחר שירים להוספה לרשימה. הם יתווספו לפי סדר הבחירה.
      </p>
      <input
        placeholder="חיפוש לפי שיר, מבצע, מילים או לחן"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <div className="tools">
        <button onClick={() => setShowF(!showF)}>
          סינון לפי תגיות{sel.length ? ` (${sel.length})` : ""}
        </button>
        {sel.length > 0 && (
          <button onClick={() => setSel([])}>נקה סינון</button>
        )}
      </div>
      {showF && <TagChips selected={sel} onToggle={toggleSel} />}
      {shown.length === 0 && (
        <p className="empty">אין שירים שמתאימים לחיפוש או לסינון.</p>
      )}
      {shown.map((x) => {
        const inList = existing.has(x.id);
        const on = picked.includes(x.id);
        return (
          <button
            className={"song" + (on ? " picked" : "")}
            key={x.id}
            disabled={inList}
            aria-pressed={on}
            onClick={() => toggle(x.id)}
          >
            {on && <span className="tick">✓</span>}
            {x.title}
            {x.performer && <small className="song-tags">{x.performer}</small>}
            {inList && <small className="song-tags">כבר ברשימה</small>}
          </button>
        );
      })}
      <div className="pick-spacer" />
      <div className="pickbar">
        <button onClick={onCancel}>ביטול</button>
        <button
          className="primary"
          style={{ flex: 1 }}
          disabled={picked.length === 0 || busy}
          onClick={add}
        >
          {picked.length ? `הוספה (${picked.length})` : "בחר שירים"}
        </button>
      </div>
    </>
  );
}
