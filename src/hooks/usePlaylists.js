import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

// רשימות הנגינה של המשתמש המחובר: טעינה, יצירה, שינוי שם ומחיקה.
export default function usePlaylists(session) {
  const [playlists, setPlaylists] = useState([]);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("playlists")
      .select("id, name, notes, playlist_items(count)")
      .order("name");
    setPlaylists(
      (data || []).map((p) => ({
        ...p,
        count: p.playlist_items?.[0]?.count ?? 0,
      })),
    );
  }, []);

  useEffect(() => {
    if (session) load();
  }, [session, load]);

  const create = async (name) => {
    const { data, error } = await supabase
      .from("playlists")
      .insert({ name })
      .select("id, name, notes")
      .single();
    if (error) {
      alert("יצירת הרשימה נכשלה: " + error.message);
      return null;
    }
    await load();
    return data;
  };

  const rename = async (id, name) => {
    const { error } = await supabase
      .from("playlists")
      .update({ name })
      .eq("id", id);
    if (error) {
      alert("שינוי השם נכשל: " + error.message);
      return false;
    }
    await load();
    return true;
  };

  const remove = async (id) => {
    const { error } = await supabase.from("playlists").delete().eq("id", id);
    if (error) {
      alert("המחיקה נכשלה: " + error.message);
      return false;
    }
    await load();
    return true;
  };

  return { playlists, load, create, rename, remove };
}
