import TagChips from "../components/TagChips";
import { matchesTags } from "../lib/tags";

export default function SongList({
  songs,
  filter,
  onNew,
  onOpen,
  onExport,
  onSignOut,
  isAdmin,
}) {
  const { q, setQ, sel, setSel, showF, setShowF, toggleSel } = filter;
  const query = q.trim().toLowerCase();
  const shown = songs.filter(
    (x) =>
      (!query ||
        [x.title, x.performer, x.author, x.composer].some((v) =>
          (v || "").toLowerCase().includes(query),
        )) &&
      matchesTags(x, sel),
  );
  return (
    <div className="page">
      <div className="tools">
        {isAdmin && <button className="primary" onClick={onNew}>
          שיר חדש
        </button>}
        {isAdmin && <button onClick={onExport}>גיבוי לקובץ</button>}
        <button onClick={onSignOut}>יציאה</button>
      </div>
      <input
        placeholder="חיפוש לפי שם שיר, זמר, מחבר או מלחין"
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
        <p className="empty">
          {songs.length
            ? "אין שירים שמתאימים לחיפוש או לסינון."
            : "אין עדיין שירים. לחץ על “שיר חדש” כדי להוסיף את הראשון."}
        </p>
      )}
      {shown.map((x) => (
        <button className="song" key={x.id} onClick={() => onOpen(x)}>
          {x.title}
          {x.performer && (
            <small className="song-performer">{x.performer}</small>
          )}
          <span className="song-authors-container">
            {x.author && (
              <small className="song-authors">מחבר: {x.author}</small>
            )}
            {x.composer && (
              <small className="song-authors">מלחין: {x.composer}</small>
            )}
          </span>
          {x.tags?.length > 0 && (
            <small className="song-tags">{x.tags.join(" · ")}</small>
          )}
        </button>
      ))}
    </div>
  );
}
