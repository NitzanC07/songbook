import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import { exportSongs } from "./lib/backup";
import useIsAdmin from "./hooks/useIsAdmin";
import useSongs from "./hooks/useSongs";
import useSongFilter from "./hooks/useSongFilter";
import Login from "./screens/Login";
import SongList from "./screens/SongList";
import Player from "./screens/Player";
import Editor from "./screens/Editor";

// המנהל: זוכר מי מחובר ואיזה מסך מוצג, ומעביר מידע בין המסכים.
export default function App() {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState("list");
  const [cur, setCur] = useState(null);
  const { songs, load } = useSongs(session);
  const filter = useSongFilter();

  const isAdmin = useIsAdmin(session);
  if (view === "edit" && isAdmin);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!ready) return null;
  if (!session) return <Login />;
  if (view === "play")
    return (
      <Player
        song={cur}
        onBack={() => setView("list")}
        onEdit={() => setView("edit")}
        isAdmin={isAdmin}
      />
    );
  if (view === "edit")
    return (
      <Editor
        song={cur}
        onDone={(reload) => {
          if (reload) load();
          setView("list");
        }}
      />
    );
  return (
    <SongList
      songs={songs}
      isAdmin={isAdmin}
      filter={filter}
      onNew={() => {
        setCur({ title: "", lyrics: "", chords: "" });
        setView("edit");
      }}
      onOpen={(song) => {
        setCur(song);
        setView("play");
      }}
      onExport={() => exportSongs(songs)}
      onSignOut={() => supabase.auth.signOut()}
    />
  );
}
