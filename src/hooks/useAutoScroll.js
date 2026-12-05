import { useEffect, useState } from "react";

// גלילה אוטומטית: auto (פועלת או לא) ו-level (מהירות 1 עד 10).
// fs הוא גודל הגופן, כדי שהמהירות תרגיש דומה בכל גודל.
export default function useAutoScroll(fs) {
  const [auto, setAuto] = useState(false);
  const [level, setLevel] = useState(3);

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

  return { auto, setAuto, level, setLevel };
}
