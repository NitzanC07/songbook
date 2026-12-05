import { useState } from "react";

// מצב החיפוש והסינון ברשימת השירים. נשמר ב-App, כדי שיישאר גם אחרי כניסה לשיר וחזרה.
export default function useSongFilter() {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState([]);
  const [showF, setShowF] = useState(false);
  const toggleSel = (t) =>
    setSel((cur) =>
      cur.includes(t) ? cur.filter((x) => x !== t) : [...cur, t],
    );
  return { q, setQ, sel, setSel, showF, setShowF, toggleSel };
}
