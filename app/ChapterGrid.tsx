import { chapters, moduleCount, type Chapter } from "../content/chapters";
import type { translate } from "../content/ui";

const artwork = {
  "Getting around": (
    <>
      <path d="M80 96V15" strokeWidth="7" />
      <path fill="#ffc42e" d="M40 22h77l16 15-16 15H40Z" />
      <path fill="#0a7a5a" d="M118 57H43L28 71l15 14h75Z" />
      <path d="M68 37h36m-9-8 9 8-9 8M91 71H56m8-7-8 7 8 7" strokeWidth="5" />
    </>
  ),
  "Local sayings": (
    <>
      <path
        fill="#fff"
        d="M93 38h20q25 0 25 23 0 15-12 21l3 14-20-10H92q-25 0-25-24t26-24Z"
      />
      <path
        fill="#ffc42e"
        d="M51 14h25q28 0 28 27T76 68H61L38 82l4-16Q24 61 24 41q0-27 27-27Z"
      />
      <path d="M48 39v4m30-4v4m-21 5q6 8 13 0m40 13h8" strokeWidth="5" />
    </>
  ),
  "Family relations": (
    <>
      {[48, 112, 80].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i === 2 ? 66 : 44})`}>
          <path
            fill={["#0a7a5a", "#f67b62", "#ffc42e"][i]}
            d="M-27 36q1-25 27-25t27 25Z"
          />
          <circle r="23" fill={i === 1 ? "#d58b55" : "#ffbb84"} />
          <path
            fill="currentColor"
            d="M-23-2q0-22 23-22T23-2Q9-4 6-12-3-3-23-2Z"
          />
          <path d="M-9 1v2M9 1v2M-4 9q4 5 8 0" />
        </g>
      ))}
    </>
  ),
  Customs: (
    <>
      <path
        fill="#fff"
        d="M31 43h87v17q0 35-42 35H71q-40 0-40-35Zm87 8q34-5 17 18-6 7-19 7"
      />
      <path fill="#f67b62" d="M74 83 59 69c-9-12 8-19 15-8 7-11 24-4 15 8Z" />
      <path d="M57 33c-10-9 9-11 0-20m18 20c-10-9 9-11 0-23m18 23c-10-9 9-11 0-20M36 96h84" />
    </>
  ),
};

export function ChapterGrid({
  chapterDone,
  rideTitle,
  t,
  onSelect,
}: {
  chapterDone: (chapter: Chapter) => number;
  rideTitle: string;
  t: (key: Parameters<typeof translate>[1]) => string;
  onSelect: (chapter: Chapter | null) => void;
}) {
  return (
    <div className="chapter-library">
      <h1>{t("Chapters")}</h1>
      <p>{t("Three lessons, then a test")}</p>
      <div className="chapter-grid">
        {(Object.keys(chapters) as Chapter[]).map((topic) => {
          const percent = Math.round(
            (100 * chapterDone(topic)) / moduleCount(topic),
          );
          return (
            <button
              className="chapter-card"
              key={topic}
              onClick={() => onSelect(topic)}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 160 112"
                fill="none"
                stroke="currentColor"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {artwork[topic]}
              </svg>
              <strong>{t(topic)}</strong>
              <span className="chapter-progress">
                <span>
                  <span style={{ width: percent + "%" }} />
                </span>
                {percent}%
              </span>
            </button>
          );
        })}
      </div>
      <button className="key ride-link" onClick={() => onSelect(null)}>
        {rideTitle}
      </button>
    </div>
  );
}
