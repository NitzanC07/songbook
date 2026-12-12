// שורת ניווט ברשימת נגינה: הקודם / מיקום / הבא, ומתחתיה שם השיר הבא.
export default function PlaylistBar({ index, total, nextTitle, onPrev, onNext }) {
  return (
    <div className="plbar">
      <div className="plbar-row">
        <button onClick={onPrev} disabled={index === 0}>
          <span aria-hidden="true">›</span> הקודם
        </button>
        <span className="plbar-pos">
          {index + 1}/{total}
        </span>
        <button onClick={onNext} disabled={index === total - 1}>
          הבא <span aria-hidden="true">‹</span>
        </button>
      </div>
      {nextTitle && index < total - 1 && (
        <div className="plbar-next">הבא: {nextTitle}</div>
      )}
    </div>
  );
}
