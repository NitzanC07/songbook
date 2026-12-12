import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

// השירים ברשימה אחת, לפי סדר: טעינה, הוספה, הסרה והזזה למעלה או למטה.
export default function usePlaylistItems(playlistId) {
  const [items, setItems] = useState(null);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("playlist_items")
      .select("id, position, song_id, songs(id, title, performer)")
      .eq("playlist_id", playlistId)
      .order("position");
    setItems(data || []);
  }, [playlistId]);

  useEffect(() => {
    load();
  }, [load]);

  // songIds: לפי סדר הבחירה. השירים נוספים בסוף הרשימה.
  const add = async (songIds) => {
    const start = (items || []).reduce((m, it) => Math.max(m, it.position), 0);
    const rows = songIds.map((song_id, i) => ({
      playlist_id: playlistId,
      song_id,
      position: start + i + 1,
    }));
    const { error } = await supabase.from("playlist_items").insert(rows);
    if (error) {
      alert("ההוספה נכשלה: " + error.message);
      return false;
    }
    await load();
    return true;
  };

  const remove = async (id) => {
    setItems((cur) => cur.filter((it) => it.id !== id));
    const { error } = await supabase
      .from("playlist_items")
      .delete()
      .eq("id", id);
    if (error) {
      alert("ההסרה נכשלה: " + error.message);
      load();
    }
  };

  // dir: -1 למעלה, 1 למטה. מחליף מיקום עם השיר השכן, בבקשה אחת.
  const move = async (index, dir) => {
    const j = index + dir;
    if (!items || j < 0 || j >= items.length) return;
    const a = items[index];
    const b = items[j];
    const next = [...items];
    next[index] = { ...b, position: a.position };
    next[j] = { ...a, position: b.position };
    setItems(next);
    const { error } = await supabase.from("playlist_items").upsert([
      { id: a.id, playlist_id: playlistId, song_id: a.song_id, position: b.position },
      { id: b.id, playlist_id: playlistId, song_id: b.song_id, position: a.position },
    ]);
    if (error) {
      alert("שינוי הסדר נכשל: " + error.message);
      load();
    }
  };

  return { items, add, remove, move };
}
