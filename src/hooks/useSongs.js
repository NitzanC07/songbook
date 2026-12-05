import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

// טעינת רשימת השירים מ-Supabase (מתבצעת כשיש משתמש מחובר)
export default function useSongs(session) {
  const [songs, setSongs] = useState([]);
  const load = useCallback(async () => {
    const { data } = await supabase.from("songs").select("*").order("title");
    setSongs(data || []);
  }, []);
  useEffect(() => {
    if (session) load();
  }, [session, load]);
  return { songs, load };
}
