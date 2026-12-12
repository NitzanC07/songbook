// חיפוש חופשי בשיר: שם השיר, המבצע, המחבר והמלחין (בלי הבדל בין אותיות גדולות וקטנות)
export const matchesQuery = (song, q) => {
  const query = q.trim().toLowerCase();
  if (!query) return true;
  return [song.title, song.performer, song.author, song.composer].some((v) =>
    (v || "").toLowerCase().includes(query),
  );
};
