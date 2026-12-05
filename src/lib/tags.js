export const TAG_GROUPS = [
  {
    name: "סוגה מוזיקלית",
    tags: ["רוק", "בלוז", "פופ", "לטיני", "קאנטרי", "מוסיקה קלאסית", "מזרחית"],
  },
  {
    name: "גיל",
    any: "כל הגילאים",
    tags: ["קטנטנים", "ילדים", "נוער", "כל הגילאים"],
  },
  { name: "אופי", tags: ["רגוע", "שמח", "תנועה והפעלה", "שירה משותפת"] },
  { name: "נושא", tags: ["טבע וחיות", "חברות ומשפחה", "ימי הולדת"] },
  {
    name: "חגים ומועדים",
    tags: [
      "חנוכה",
      "פורים",
      "פסח",
      "שבועות",
      "יום העצמאות",
      "ימי זיכרון",
      "ראש השנה",
      "יום כיפור",
      "סוכות",
    ],
  },
];

// בתוך קבוצה: מספיקה התאמה לאחת התגיות שנבחרו. בין קבוצות: צריך התאמה בכולן.
// שיר שמסומן "כל הגילאים" מתאים לכל סינון לפי גיל.
export const matchesTags = (song, selected) => {
  const has = (t) => (song.tags || []).includes(t);
  return TAG_GROUPS.every((g) => {
    const picked = g.tags.filter((t) => selected.includes(t));
    if (picked.length === 0) return true;
    return picked.some(has) || (g.any ? has(g.any) : false);
  });
};
