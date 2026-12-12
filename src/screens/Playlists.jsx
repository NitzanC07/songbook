import { useState } from "react";

// רשימת רשימות הנגינה של המשתמש, ויצירת רשימה חדשה
export default function Playlists({ playlists, onCreate, onOpen }) {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");

  const submit = async () => {
    const n = name.trim();
    if (!n) return;
    const p = await onCreate(n);
    if (p) {
      setName("");
      setAdding(false);
      onOpen(p);
    }
  };

  return (
    <>
      <div className="tools">
        <button className="primary" onClick={() => setAdding(true)}>
          רשימה חדשה
        </button>
      </div>
      {adding && (
        <div className="tools">
          <input
            autoFocus
            style={{ flex: "1 1 220px", margin: 0 }}
            placeholder="שם הרשימה, למשל: מפגש יום שלישי"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
          />
          <button className="primary" onClick={submit}>
            יצירה
          </button>
          <button
            onClick={() => {
              setAdding(false);
              setName("");
            }}
          >
            ביטול
          </button>
        </div>
      )}
      {playlists.length === 0 && !adding && (
        <p className="empty">
          אין עדיין רשימות. לחץ על “רשימה חדשה” כדי ליצור את הראשונה.
        </p>
      )}
      {playlists.map((p) => (
        <button className="song" key={p.id} onClick={() => onOpen(p)}>
          {p.name}
          <small className="song-tags">
            {p.count === 1 ? "שיר אחד" : `${p.count} שירים`}
          </small>
        </button>
      ))}
    </>
  );
}
