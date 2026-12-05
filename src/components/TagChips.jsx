import { TAG_GROUPS } from "../lib/tags";

export default function TagChips({ selected, onToggle }) {
  return (
    <div className="taggroups">
      {TAG_GROUPS.map((g) => (
        <div className="taggroup" key={g.name}>
          <div className="taglabel">{g.name}</div>
          <div className="tagrow">
            {g.tags.map((t) => (
              <button
                type="button"
                key={t}
                aria-pressed={selected.includes(t)}
                className={"tag" + (selected.includes(t) ? " on" : "")}
                onClick={() => onToggle(t)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
