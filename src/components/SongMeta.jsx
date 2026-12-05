// שורת פרטי השיר (מקצב, מחבר, מלחין, מבצע). כל פרט מופיע רק אם מולא.
export default function SongMeta({ song }) {
  return (
    <div className="meta">
      {song.meter && (
        <span className="chip" dir="ltr">
          {song.meter}
        </span>
      )}
      {song.author && <span>מחבר: {song.author}</span>}
      {song.composer && <span>מלחין: {song.composer}</span>}
      {song.performer && <span>מבצע: {song.performer}</span>}
    </div>
  );
}
