import { useState } from "react";
import { supabase } from "../lib/supabase";
import TagChips from "../components/TagChips";

export default function Editor({ song, onDone }) {
  const [s, setS] = useState(song);
  const set = (f) => (e) => setS({ ...s, [f]: e.target.value });
  const toggleTag = (t) =>
    setS((prev) => {
      const cur = prev.tags || [];
      return {
        ...prev,
        tags: cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t],
      };
    });
  const save = async () => {
    const row = {
      title: s.title || "ללא שם",
      author: s.author || "",
      composer: s.composer || "",
      performer: s.performer || "",
      meter: s.meter || "",
      lyrics: s.lyrics || "",
      chords: s.chords || "",
      tags: s.tags || [],
    };
    const q = s.id
      ? supabase.from("songs").update(row).eq("id", s.id)
      : supabase.from("songs").insert(row);
    const { error } = await q;
    if (error) alert("השמירה נכשלה: " + error.message);
    else onDone(true);
  };
  const del = async () => {
    if (!confirm("למחוק את השיר?")) return;
    await supabase.from("songs").delete().eq("id", s.id);
    onDone(true);
  };
  return (
    <div className="page">
      <div className="tools">
        <button onClick={() => onDone(false)}>ביטול</button>
        <button className="primary" onClick={save}>
          שמירה
        </button>
        {s.id && (
          <button className="danger" onClick={del}>
            מחיקה
          </button>
        )}
      </div>
      <input placeholder="שם השיר" value={s.title} onChange={set("title")} />
      <div className="meta-fields">
        <input
          placeholder="מחבר"
          value={s.author || ""}
          onChange={set("author")}
        />
        <input
          placeholder="מלחין"
          value={s.composer || ""}
          onChange={set("composer")}
        />
        <input
          placeholder="מבצע מקורי"
          value={s.performer || ""}
          onChange={set("performer")}
        />
        <input
          placeholder="מקצב (למשל 4/4)"
          dir="ltr"
          list="meters"
          value={s.meter || ""}
          onChange={set("meter")}
        />
        <datalist id="meters">
          {["4/4", "3/4", "2/4", "6/8", "12/8", "5/4", "7/8"].map((m) => (
            <option key={m} value={m} />
          ))}
        </datalist>
      </div>
      <TagChips selected={s.tags || []} onToggle={toggleTag} />
      <div className="edit-cols">
        <label>
          מילים (שורה לכל שורה)
          <textarea
            dir="rtl"
            wrap="off"
            value={s.lyrics}
            onChange={set("lyrics")}
          />
        </label>
        <label>
          צורת כתיבה: Am . G | C / / F
          <textarea
            dir="ltr"
            wrap="off"
            value={s.chords}
            onChange={set("chords")}
          />
        </label>
      </div>
    </div>
  );
}
