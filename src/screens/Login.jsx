import { useState } from "react";
import { supabase } from "../lib/supabase";

const hebrewError = (msg) => {
  if (/invalid login credentials/i.test(msg)) return "מייל או סיסמה שגויים.";
  if (/email not confirmed/i.test(msg)) return "כתובת המייל עדיין לא אושרה.";
  if (/rate limit/i.test(msg)) return "בוצעו יותר מדי ניסיונות. נסה שוב בעוד כמה דקות.";
  return msg;
};

export default function Login() {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const go = async () => {
    setErr("");
    setBusy(true);
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: pw,
    });
    if (error) setErr("ההתחברות נכשלה: " + hebrewError(error.message));
    setBusy(false);
  };

  return (
    <div className="page narrow">
      <h1>ספר השירים</h1>
      <p className="empty">הכניסה למוזמנים בלבד.</p>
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
      <button className="primary" onClick={go} disabled={busy}>
        כניסה
      </button>
      {err && <p className="err">{err}</p>}
    </div>
  );
}
