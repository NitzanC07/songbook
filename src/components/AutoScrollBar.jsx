// פס הכפתורים של הגלילה האוטומטית (בתחתית מסך הנגינה)
export default function AutoScrollBar({ auto, setAuto, level, setLevel }) {
  return (
    <div className="autobar">
      <button onClick={() => setLevel(Math.max(1, level - 1))}>לאט</button>
      <span className="kval">{level}</span>
      <button onClick={() => setLevel(Math.min(10, level + 1))}>מהר</button>
      <button
        className={auto ? "danger" : "primary"}
        onClick={() => setAuto(!auto)}
      >
        {auto ? "עצור" : "גלילה"}
      </button>
      <button
        onClick={() => {
          setAuto(false);
          window.scrollTo({ top: 0 });
        }}
      >
        להתחלה
      </button>
    </div>
  );
}
