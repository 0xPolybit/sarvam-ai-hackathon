import { chapters, moduleCount, type Chapter } from "../content/chapters";
import type { translate } from "../content/ui";

const artwork = {
  "Getting around": (
    <>
      <path d="M80 96V15" strokeWidth="7" />
      <g className="sign-right">
        <path fill="#ffc42e" d="M40 22h77l16 15-16 15H40Z" />
        <path d="M68 37h36m-9-8 9 8-9 8" strokeWidth="5" />
      </g>
      <g className="sign-left">
        <path fill="#0a7a5a" d="M118 57H43L28 71l15 14h75Z" />
        <path d="M91 71H56m8-7-8 7 8 7" strokeWidth="5" />
      </g>
    </>
  ),
  "Local sayings": (
    <>
      <g className="answer-bubble">
        <path
          fill="#fff"
          d="M93 38h20q25 0 25 23 0 15-12 21l3 14-20-10H92q-25 0-25-24t26-24Z"
        />
        <path d="M110 61h8" strokeWidth="5" />
      </g>
      <g className="hello-bubble">
        <path
          fill="#ffc42e"
          d="M51 14h25q28 0 28 27T76 68H61L38 82l4-16Q24 61 24 41q0-27 27-27Z"
        />
        <path d="M48 39v4m30-4v4m-21 5q6 8 13 0" strokeWidth="5" />
      </g>
    </>
  ),
  "Family relations": (
    <>
      {[48, 112, 80].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i === 2 ? 66 : 44})`}>
          <g className="relative">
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
      <path d="M36 96h84" />
      {[57, 75, 93].map((x, i) => (
        <path
          key={x}
          className="steam"
          style={{ animationDelay: -i * 0.6 + "s" }}
          d={`M${x} 33c-10-9 9-11 0-20`}
        />
      ))}
    </>
  ),
};

export function ChapterScene({ chapter }: { chapter: Chapter }) {
  return (
    <div className="journey">
      <svg
        className="scene chapter-scene"
        data-chapter={chapter}
        viewBox="0 0 360 158"
        aria-hidden="true"
      >
        <circle cx="283" cy="53" r="32" fill="#ffcf68" />
        <g
          className="cloud"
          stroke="#fff"
          strokeWidth="6"
          strokeLinecap="round"
        >
          {[0, 360].map((x) => (
            <path
              key={x}
              transform={`translate(${x})`}
              d="M23 45h49m-36-9h17m226 24h44"
            />
          ))}
        </g>
        <path
          fill="var(--blocks)"
          d="M0 134V86h18V65h21v23h14V75h26v26h24V87h19v42h124V91h25V76h19v23h16V71h31v17h23v46Z"
        />
        <path
          stroke="white"
          opacity=".7"
          strokeWidth="4"
          strokeDasharray="4 6"
          d="M22 73h16m-16 9h16m272-2h25m-25 9h25"
        />
        <path fill="var(--ground)" d="M0 100Q70 96 138 119T360 96v62H0Z" />
        <ellipse
          cx="180"
          cy="135"
          rx="80"
          ry="7"
          fill="var(--outline)"
          opacity=".12"
        />
        <g
          stroke="var(--outline)"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="3"
        >
          {[35, 320].map((x, i) => (
            <g key={x} transform={`translate(${x} ${i ? 121 : 130})`}>
              <path fill="#58be85" d="M-17-14q1-42 17-42t17 42Z" />
              <path d="M0 0v-27l7-7" fill="none" />
            </g>
          ))}
          <g
            transform="translate(80 14) scale(1.25)"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
          >
            {chapter === "Family relations" && (
              <g className="wave" fill="#ffbb84">
                <path d="M31 66 14 54l-6 6 14 17" fill="#0a7a5a" />
                <path d="M7 60Q-5 53 0 50l4 2-3-10q0-5 4-2l4 8 1-9q3-3 4 1l1 12q1 8-8 8Z" />
              </g>
            )}
            {artwork[chapter]}
          </g>
        </g>
      </svg>
    </div>
  );
}

export function ChapterGrid({
  chapterDone,
  t,
  onSelect,
}: {
  chapterDone: (chapter: Chapter) => number;
  t: (key: Parameters<typeof translate>[1]) => string;
  onSelect: (chapter: Chapter) => void;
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
                {chapterDone(topic)}/{moduleCount(topic)} · {percent}%
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
