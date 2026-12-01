import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { parseChordLine } from "./chords";

function Login() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const go = async () => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: pw,
    });
    if (error) setErr("ההתחברות נכשלה: " + error.message);
  };
  return (
    <div className="page narrow">
      <h1>ספר השירים</h1>
      <input
        type="email"
        placeholder="מייל"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        type="password"
        placeholder="סיסמה"
        value={pw}
        onChange={(e) => setPw(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && go()}
      />
      <button className="primary" onClick={go}>
        כניסה
      </button>
      {err && <p className="err">{err}</p>}
    </div>
  );
}

function Player({ song, onBack, onEdit }) {
  const [k, setK] = useState(0);
  const [fs, setFs] = useState(18);
  const [show, setShow] = useState(true);
  useEffect(() => {
    let lock;
    navigator.wakeLock
      ?.request("screen")
      .then((l) => (lock = l))
      .catch(() => {});
    return () => lock?.release();
  }, []);
  const L = song.lyrics.split("\n");
  const C = song.chords.split("\n");
  const n = Math.max(L.length, C.length);
  return (
    <div className="player" style={{ "--fs": fs + "px" }}>
      <div className="tools">
        <button onClick={onBack}>חזרה</button>
        <button onClick={() => setFs(fs - 2)}>א−</button>
        <button onClick={() => setFs(fs + 2)}>א+</button>
        <button onClick={() => setK(k - 1)}>−½</button>
        <span className="kval">
          {k > 0 ? "+" : ""}
          {k}
        </span>
        <button onClick={() => setK(k + 1)}>+½</button>
        <button onClick={() => setShow(!show)}>
          {show ? "הסתר אקורדים" : "הצג אקורדים"}
        </button>
        <button onClick={onEdit}>עריכה</button>
      </div>
      <h2>{song.title}</h2>
      <div className="meta">
        {song.meter && (
          <span className="chip" dir="ltr">
            {song.meter}
          </span>
        )}
        {song.author && <span>מחבר: {song.author}</span>}
        {song.composer && <span>מלחין: {song.composer}</span>}
        {song.performer && <span>מבצע: {song.performer}</span>}
      </div>
      {Array.from({ length: n }, (_, i) => (
        <div className={"row" + (show ? "" : " solo")} key={i}>
          <div className="lyr">{L[i] || "\u00a0"}</div>
          {show && (
            <div className="chd">
              {parseChordLine(C[i] || "", k).map((bar, j) => (
                <span className="bar" key={j}>
                  {bar.map((c, m) => (
                    <b key={m}>{c}</b>
                  ))}
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function Editor({ song, onDone }) {
  const [s, setS] = useState(song);
  const set = (f) => (e) => setS({ ...s, [f]: e.target.value });
  const save = async () => {
    const row = {
      title: s.title || "ללא שם",
      author: s.author || "",
      composer: s.composer || "",
      performer: s.performer || "",
      meter: s.meter || "",
      lyrics: s.lyrics || "",
      chords: s.chords || "",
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
          אקורדים, למשל: Am . G | C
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

export default function App() {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false);
  const [songs, setSongs] = useState([]);
  const [view, setView] = useState("list");
  const [cur, setCur] = useState(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  const load = async () => {
    const { data } = await supabase.from("songs").select("*").order("title");
    setSongs(data || []);
  };
  useEffect(() => {
    if (session) load();
  }, [session]);

  const exportAll = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify(songs, null, 1)], { type: "application/json" }),
    );
    a.download = "songs-backup.json";
    a.click();
  };

  if (!ready) return null;
  if (!session) return <Login />;
  if (view === "play")
    return (
      <Player
        song={cur}
        onBack={() => setView("list")}
        onEdit={() => setView("edit")}
      />
    );
  if (view === "edit")
    return (
      <Editor
        song={cur}
        onDone={(reload) => {
          if (reload) load();
          setView("list");
        }}
      />
    );

  const shown = songs.filter((x) => x.title.includes(q));
  return (
    <div className="page">
      <div className="tools">
        <button
          className="primary"
          onClick={() => {
            setCur({ title: "", lyrics: "", chords: "" });
            setView("edit");
          }}
        >
          שיר חדש
        </button>
        <button onClick={exportAll}>גיבוי לקובץ</button>
        <button onClick={() => supabase.auth.signOut()}>יציאה</button>
      </div>
      <input
        placeholder="חיפוש שיר"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      {shown.length === 0 && (
        <p className="empty">
          אין עדיין שירים. לחץ על "שיר חדש" כדי להוסיף את הראשון.
        </p>
      )}
      {shown.map((x) => (
        <button
          className="song"
          key={x.id}
          onClick={() => {
            setCur(x);
            setView("play");
          }}
        >
          {x.title}
        </button>
      ))}
    </div>
  );
}
