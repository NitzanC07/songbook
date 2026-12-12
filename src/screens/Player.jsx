import { useState } from "react";
import ChordLine from "../components/ChordLine";
import SongMeta from "../components/SongMeta";
import AutoScrollBar from "../components/AutoScrollBar";
import PlaylistBar from "../components/PlaylistBar";
import useWakeLock from "../hooks/useWakeLock";
import useAutoScroll from "../hooks/useAutoScroll";

// queue: מצב נגינה מתוך רשימה (אופציונלי): { songs, index, onPrev, onNext }
export default function Player({ song, onBack, onEdit, isAdmin, queue }) {
  const [k, setK] = useState(0);
  const [fs, setFs] = useState(18);
  const [show, setShow] = useState(true);
  const scroll = useAutoScroll(fs);
  useWakeLock();

  const L = song.lyrics.split("\n");
  const C = song.chords.split("\n");
  const n = Math.max(L.length, C.length);
  const nextTitle = queue && queue.songs[queue.index + 1]?.title;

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
        {isAdmin && <button onClick={onEdit}>עריכה</button>}
      </div>
      {queue && (
        <PlaylistBar
          index={queue.index}
          total={queue.songs.length}
          nextTitle={nextTitle}
          onPrev={queue.onPrev}
          onNext={queue.onNext}
        />
      )}
      <h2>{song.title}</h2>
      <SongMeta song={song} />
      {Array.from({ length: n }, (_, i) => (
        <div className={"row" + (show ? "" : " solo")} key={i}>
          <div className="lyr">{L[i] || "\u00a0"}</div>
          {show && <ChordLine line={C[i] || ""} k={k} />}
        </div>
      ))}
      <AutoScrollBar {...scroll} />
    </div>
  );
}
