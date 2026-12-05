// גיבוי כל השירים לקובץ JSON. כאן ייכנס גם הייבוא מקובץ גיבוי.
export function exportSongs(songs) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify(songs, null, 1)], { type: "application/json" }),
  );
  a.download = "songs-backup.json";
  a.click();
}