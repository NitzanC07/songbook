import { parseChordLine } from "../lib/chords";

// שורת אקורדים אחת: תיבות, ובתוכן אקורדים
export default function ChordLine({ line, k }) {
  return (
    <div className="chd">
      {parseChordLine(line, k).map((bar, j) => (
        <span className={"bar" + (bar.slots ? " slots" : "")} key={j}>
          {bar.segs.map((s, m) => (
            <b
              key={m}
              style={bar.slots ? { flex: `${s.b} 0 ${s.b}em` } : undefined}
            >
              {s.c || "\u00a0"}
            </b>
          ))}
        </span>
      ))}
    </div>
  );
}
