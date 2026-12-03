const SHARP = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const FLAT = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
const RE = /^([A-G][#b]?)([^/]*)(?:\/([A-G][#b]?))?$/;

const shift = (note, k, flat) => {
  const i = SHARP.indexOf(note) >= 0 ? SHARP.indexOf(note) : FLAT.indexOf(note);
  if (i < 0) return note;
  return (flat ? FLAT : SHARP)[(((i + k) % 12) + 12) % 12];
};

export function transposeChord(c, k) {
  const m = c.match(RE);
  if (!m || !k) return c;
  const flat = m[1].includes("b") || !!m[3]?.includes("b");
  return shift(m[1], k, flat) + m[2] + (m[3] ? "/" + shift(m[3], k, flat) : "");
}

// תיבות מופרדות ב-|.
// בתיבה רגילה: אקורדים מופרדים בנקודה ומתחלקים שווה בשווה (Am . G).
// בתיבה עם / או -: כל רווח הוא פעימה, ו-/ מאריך את האקורד הקודם (Am / / G).
export function parseChordLine(line, k = 0) {
  return line
    .split("|")
    .map((raw) => {
      const bar = raw.trim();
      if (!bar) return null;
      const toks = bar.split(/\s+/);
      if (toks.some((t) => t === "/" || t === "-")) {
        const segs = [];
        toks.forEach((t) => {
          if (t === "/" || t === "-" || t === ".") {
            if (segs.length) segs[segs.length - 1].b++;
            else segs.push({ c: "", b: 1 }); // המשך של האקורד מהתיבה הקודמת
          } else segs.push({ c: transposeChord(t, k), b: 1 });
        });
        return { slots: true, segs };
      }
      const segs = toks
        .filter((t) => t !== ".")
        .map((c) => ({ c: transposeChord(c, k), b: 1 }));
      return segs.length ? { slots: false, segs } : null;
    })
    .filter(Boolean);
}
