import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

// האם המשתמש המחובר רשום בטבלת admins (יכול להוסיף ולערוך שירים).
// זה משמש רק להצגת הכפתורים. ההרשאה האמיתית נאכפת במסד הנתונים.
export default function useIsAdmin(session) {
  const uid = session?.user?.id;
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!uid) {
      setIsAdmin(false);
      return;
    }
    let alive = true;
    supabase
      .from("admins")
      .select("user_id")
      .eq("user_id", uid)
      .maybeSingle()
      .then(({ data }) => {
        if (alive) setIsAdmin(!!data);
      });
    return () => {
      alive = false;
    };
  }, [uid]);

  return isAdmin;
}
