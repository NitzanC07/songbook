import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import { exportSongs } from "./lib/backup";
import useSongs from "./hooks/useSongs";
import useSongFilter from "./hooks/useSongFilter";
import useIsAdmin from "./hooks/useIsAdmin";
import usePlaylists from "./hooks/usePlaylists";
import TopBar from "./components/TopBar";
import Login from "./screens/Login";
import SongList from "./screens/SongList";
import Player from "./screens/Player";
import Editor from "./screens/Editor";
import Playlists from "./screens/Playlists";
import PlaylistView from "./screens/PlaylistView";

// המנהל: זוכר מי מחובר ואיזה מסך מוצג, ומעביר מידע בין המסכים.
// view: list (שירים) | play | edit | playlists | playlist
export default function App() {
  const [session, setSession] = useState(null);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState("list");
  const [cur, setCur] = useState(null);
  const [curList, setCurList] = useState(null);
  const [queue, setQueue] = useState(null); // { songs, index } כשמנגנים מתוך רשימה
  const { songs, load } = useSongs(session);
  const filter = useSongFilter();
  const isAdmin = useIsAdmin(session);
  const pl = usePlaylists(session);

  const playFromList = (items, index) => {
  const order = items
    .map((it) => songs.find((s) => s.id === it.song_id))
    .filter(Boolean);
  if (!order.length) return;
  setQueue({ songs: order, index });
  setCur(order[index]);
  setView("play");
};

  useEffect(() => {
  if (session && view === "playlists") pl.load();
}, [session, view, pl.load]);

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
  
  if (view === "play") {
  const q = queue
    ? {
        ...queue,
        onPrev: () => {
          const i = queue.index - 1;
          setQueue({ ...queue, index: i });
          setCur(queue.songs[i]);
        },
        onNext: () => {
          const i = queue.index + 1;
          setQueue({ ...queue, index: i });
          setCur(queue.songs[i]);
        },
      }
    : null;
  return (
    <Player
      song={cur}
      isAdmin={isAdmin}
      queue={q}
      onBack={() => {
        setView(queue ? "playlist" : "list");
        setQueue(null);
      }}
      onEdit={() => setView("edit")}
    />
  );
}

  if (view === "edit" && isAdmin)
    return (
      <Editor
        song={cur}
        onDone={(reload) => {
          if (reload) load();
          setView("list");
        }}
      />
    );

  const newSong = () => {
    setCur({ title: "", lyrics: "", chords: "" });
    setView("edit");
  };
  const inLists = view === "playlists" || view === "playlist";
  const menu = [
    { label: "שירים", active: !inLists, onClick: () => setView("list") },
    { label: "רשימות", active: inLists, onClick: () => setView("playlists") },
    ...(isAdmin
      ? [
          { separator: true },
          { label: "שיר חדש", onClick: newSong },
          { label: "גיבוי לקובץ", onClick: () => exportSongs(songs) },
        ]
      : []),
    { separator: true },
    {
      label: "יציאה",
      danger: true,
      onClick: () => {
        supabase.auth.signOut();
        setView("list");
      },
    },
  ];
  const title =
    view === "playlists"
      ? "הרשימות שלי"
      : view === "playlist" && curList
        ? curList.name
        : "ספר השירים";

  return (
    <div className="page">
      <TopBar title={title} items={menu} />
      {view === "playlists" && (
        <Playlists
          playlists={pl.playlists}
          onCreate={pl.create}
          onOpen={(p) => {
            setCurList(p);
            setView("playlist");
          }}
        />
      )}
      {view === "playlist" && curList && (
        <PlaylistView
          key={curList.id}
          playlist={curList}
          songs={songs}
          onPlay={playFromList}
          onBack={() => setView("playlists")}
          onRename={async (name) => {
            const ok = await pl.rename(curList.id, name);
            if (ok) setCurList({ ...curList, name });
            return ok;
          }}
          onDelete={async () => {
            if (await pl.remove(curList.id)) setView("playlists");
          }}
        />
      )}
      {!inLists && (
        <SongList
          songs={songs}
          filter={filter}
          isAdmin={isAdmin}
          onOpen={(song) => {
            setQueue(null);
            setCur(song);
            setView("play");
          }}
        />
      )}
    </div>
  );
}
