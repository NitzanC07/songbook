import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

// מסך של רשימה אחת: שינוי שם, מחיקה, והשירים שבה.
// (הוספת שירים, סידור ונגינה מתוך הרשימה יתווספו בשלבים הבאים.)
export default function PlaylistView({
  playlist,
  onBack,
  onRename,
  onDelete,
}) {
  const [items, setItems] = useState(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(playlist.name);

  useEffect(() => {
    let alive = true;
    supabase
      .from("playlist_items")
      .select("id, position, songs(id, title, performer)")
      .eq("playlist_id", playlist.id)
      .order("position")
      .then(({ data }) => {
        if (alive) setItems(data || []);
      });
    return () => {
      alive = false;
    };
  }, [playlist.id]);

  const saveName = async () => {
    const n = name.trim();
    if (!n) return;
    if (await onRename(n)) setEditing(false);
  };

  const del = () => {
    if (confirm(`למחוק את הרשימה “${playlist.name}”? השירים עצמם לא יימחקו.`))
      onDelete();
  };

  return (
    <>
      <div className="tools">
        <button onClick={onBack}>חזרה לרשימות</button>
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
      {items && items.length === 0 && <p className="empty">הרשימה ריקה.</p>}
      {items &&
        items.map((it, i) => (
          <div className="pl-item" key={it.id}>
            <span>{i + 1}</span>
            <span>{it.songs?.title}</span>
          </div>
        ))}
    </>
  );
}
