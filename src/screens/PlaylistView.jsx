import { useState } from "react";
import usePlaylistItems from "../hooks/usePlaylistItems";
import SongPicker from "./SongPicker";

// מסך של רשימה אחת: שירים, סדר, הוספה והסרה, שינוי שם ומחיקה, והפעלה.
export default function PlaylistView({
  playlist,
  songs,
  onBack,
  onRename,
  onDelete,
  onPlay,
}) {
  const { items, add, remove, move } = usePlaylistItems(playlist.id);
  const [picking, setPicking] = useState(false);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(playlist.name);

  const saveName = async () => {
    const n = name.trim();
    if (!n) return;
    if (await onRename(n)) setEditing(false);
  };
  const del = () => {
    if (confirm(`למחוק את הרשימה “${playlist.name}”? השירים עצמם לא יימחקו.`))
      onDelete();
  };

  if (picking)
    return (
      <SongPicker
        songs={songs}
        existing={new Set((items || []).map((it) => it.song_id))}
        onCancel={() => setPicking(false)}
        onAdd={async (ids) => {
          if (await add(ids)) setPicking(false);
        }}
      />
    );

  return (
    <>
      <div className="tools">
        <button onClick={onBack}>חזרה לרשימות</button>
        <button
          className="primary"
          disabled={!items || items.length === 0}
          onClick={() => onPlay(items, 0)}
        >
          נגן מהתחלה
        </button>
        <button
          disabled={items === null}
          onClick={() => setPicking(true)}
        >
          הוספת שירים
        </button>
        <button onClick={() => setEditing(true)}>שינוי שם</button>
        <button className="danger" onClick={del}>
          מחיקה
        </button>
      </div>
      {editing && (
        <div className="tools">
          <input
            autoFocus
            style={{ flex: "1 1 220px", margin: 0 }}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && saveName()}
          />
          <button className="primary" onClick={saveName}>
            שמירה
          </button>
          <button
            onClick={() => {
              setEditing(false);
              setName(playlist.name);
            }}
          >
            ביטול
          </button>
        </div>
      )}
      {items && items.length === 0 && (
        <p className="empty">
          הרשימה ריקה. לחץ על “הוספת שירים” כדי להתחיל.
        </p>
      )}
      {items &&
        items.map((it, i) => (
          <div className="pl-item" key={it.id}>
            <span>{i + 1}</span>
            <button
              type="button"
              className="pl-title"
              onClick={() => onPlay(items, i)}
            >
              {it.songs?.title}
            </button>
            <span className="pl-actions">
              <button
                aria-label="הזז למעלה"
                disabled={i === 0}
                onClick={() => move(i, -1)}
              >
                ▲
              </button>
              <button
                aria-label="הזז למטה"
                disabled={i === items.length - 1}
                onClick={() => move(i, 1)}
              >
                ▼
              </button>
              <button
                className="danger"
                aria-label="הסר מהרשימה"
                onClick={() => remove(it.id)}
              >
                ✕
              </button>
            </span>
          </div>
        ))}
    </>
  );
}
