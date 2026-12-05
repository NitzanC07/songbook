import { useEffect, useState } from "react";
import { supabase } from "./supabase";
import { parseChordLine } from "./chords";
import { TAG_GROUPS, matchesTags } from "./tags";

function TagChips({ selected, onToggle }) {
  return (
    <div className="taggroups">
      {TAG_GROUPS.map((g) => (
        <div className="taggroup" key={g.name}>
          <div className="taglabel">{g.name}</div>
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
        </div>
      ))}
    </div>
  );
}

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
  const [auto, setAuto] = useState(false);
  const [level, setLevel] = useState(3);

  // מניעת כיבוי מסך
  useEffect(() => {
    let lock;
    navigator.wakeLock
      ?.request("screen")
      .then((l) => (lock = l))
      .catch(() => {});
    return () => lock?.release();
  }, []);

  // גלילה אוטומטית
  useEffect(() => {
    if (!auto) return;
    let raf;
    let last = performance.now();
    let pos = window.scrollY;
    const step = (now) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (Math.abs(window.scrollY - pos) > 3) pos = window.scrollY; // המשתמש גלל בעצמו
      pos += level * 4 * (fs / 26) * dt;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (pos >= max) {
        window.scrollTo(0, max);
        setAuto(false);
        return;
      }
      window.scrollTo(0, pos);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [auto, level, fs]);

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
                <span className={"bar" + (bar.slots ? " slots" : "")} key={j}>
                  {bar.segs.map((s, m) => (
                    <b
                      key={m}
                      style={
                        bar.slots ? { flex: `${s.b} 0 ${s.b}em` } : undefined
                      }
                    >
                      {s.c || "\u00a0"}
                    </b>
                  ))}
                </span>
              ))}
            </div>
          )}
        </div>
      ))}
      <div className="autobar">
        <button onClick={() => setLevel(Math.max(1, level - 1))}>לאט</button>
        <span className="kval">{level}</span>
        <button onClick={() => setLevel(Math.min(10, level + 1))}>מהר</button>
        <button
          className={auto ? "danger" : "primary"}
          onClick={() => setAuto(!auto)}
        >
          {auto ? "עצור" : "גלילה"}
        </button>
        <button
          onClick={() => {
            setAuto(false);
            window.scrollTo({ top: 0 });
          }}
        >
          להתחלה
        </button>
      </div>
    </div>
  );
}

function Editor({ song, onDone }) {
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

export default function App() {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false);
  const [songs, setSongs] = useState([]);
  const [view, setView] = useState("list");
  const [cur, setCur] = useState(null);
  const [q, setQ] = useState("");
  const [sel, setSel] = useState([]);
  const [showF, setShowF] = useState(false);
  const toggleSel = (t) =>
    setSel(sel.includes(t) ? sel.filter((x) => x !== t) : [...sel, t]);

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

  const shown = songs.filter((x) => x.title.includes(q) && matchesTags(x, sel));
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
        <button
          className="song"
          key={x.id}
          onClick={() => {
            setCur(x);
            setView("play");
          }}
        >
          {x.title}
          {x.tags?.length > 0 && (
            <small className="song-tags">{x.tags.join(" · ")}</small>
          )}
        </button>
      ))}
    </div>
  );
}
