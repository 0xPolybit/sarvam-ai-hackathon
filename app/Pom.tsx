import { color } from "../brand/tokens";

export const moods = ["happy", "cheer", "think", "oops"] as const;
export type Mood = (typeof moods)[number];

const eyes = {
  happy: (
    <>
      <ellipse cx="45" cy="52" rx="6.5" ry="8" />
      <ellipse cx="75" cy="52" rx="6.5" ry="8" />
      <circle cx="47.5" cy="49" r="2.4" fill="#fff" />
      <circle cx="77.5" cy="49" r="2.4" fill="#fff" />
    </>
  ),
  cheer: (
    <path
      d="M37 55q8-13 16 0m14 0q8-13 16 0"
      fill="none"
      stroke={color.outline}
      strokeWidth="5"
    />
  ),
  think: (
    <>
      <ellipse cx="47" cy="50" rx="6.5" ry="8" />
      <ellipse cx="77" cy="50" rx="6.5" ry="8" />
      <circle cx="49.5" cy="46" r="2.8" fill="#fff" />
      <circle cx="79.5" cy="46" r="2.8" fill="#fff" />
    </>
  ),
  oops: (
    <>
      <circle cx="45" cy="54" r="5" />
      <circle cx="75" cy="54" r="5" />
      <path
        d="m36 45 12-4m36 4-12-4"
        fill="none"
        stroke={color.outline}
        strokeWidth="4"
      />
    </>
  ),
};
const mouth = {
  happy: <path d="M50 81q10 10 20 0" fill="none" />,
  cheer: (
    <>
      <path d="M48 79h24q-1 14-12 14t-12-14Z" fill={color.outline} />
      <path d="M54 90q6-5 12 0-6 5-12 0Z" fill="#ff7a5c" stroke="none" />
    </>
  ),
  think: <path d="M53 84h12" fill="none" />,
  oops: <ellipse cx="60" cy="85" rx="5" ry="6" fill={color.outline} />,
};

const bodies = {
  auto: (
    <>
      <path d="M19 50H9m92 0h10" fill="none" />
      <rect x="3" y="42" width="9" height="17" rx="4.5" fill={color.green} />
      <rect x="108" y="42" width="9" height="17" rx="4.5" fill={color.green} />
      <path
        d="M18 68V40Q18 8 60 8t42 32v28Z"
        fill={color.yellow}
      />
      <path d="M32 26q9-9 28-9" fill="none" stroke="#ffe79c" />
      <rect x="27" y="32" width="66" height="40" rx="14" fill="#f4fdff" />
      <path
        d="M14 74q0-6 6-6h80q6 0 6 6v14q0 14-14 14H28q-14 0-14-14Z"
        fill="#0f9d72"
      />
      <circle cx="30" cy="85" r="8" fill="#fff3c4" />
      <circle cx="90" cy="85" r="8" fill="#fff3c4" />
    </>
  ),
  taxi: (
    <>
      <rect x="44" y="8" width="32" height="15" rx="6" fill="#fff3c4" />
      <path d="M52 15h16" stroke="#2353a4" />
      <path d="M11 70 20 39Q25 20 43 20h34q18 0 23 19l9 31" fill={color.yellow} />
      <path d="M23 65 30 39q2-9 13-9h34q11 0 13 9l7 26Z" fill="#f4fdff" />
      <path d="M16 61H8q-5 0-5-6t6-6h8m86 0h8q6 0 6 6t-5 6h-8" fill={color.yellow} />
      <path d="M6 94V80q0-19 18-19l16 4h40l16-4q18 0 18 19v14q0 9-10 9H16Q6 103 6 94Z" fill={color.yellow} />
      <path d="M12 82h25m46 0h25" stroke="#2353a4" strokeWidth="9" />
      <circle cx="23" cy="81" r="11" fill="#fff3c4" />
      <circle cx="97" cy="81" r="11" fill="#fff3c4" />
      <rect x="6" y="96" width="108" height="9" rx="4.5" fill="#c5d9df" />
    </>
  ),
  toto: (
    <>
      <path d="M24 24h72v58H24Z" fill="#f4fdff" />
      <path d="M24 25v49m72-49v49" strokeWidth="7" />
      <path d="M13 50h11m72 0h11" />
      <ellipse cx="12" cy="48" rx="6" ry="9" fill="#36cbd1" />
      <ellipse cx="108" cy="48" rx="6" ry="9" fill="#36cbd1" />
      <path d="M12 24Q15 9 30 9h60q15 0 18 15v4H12Z" fill="#36cbd1" />
      <path d="M29 18h39" stroke="#a6fafa" />
      <path d="M18 67h84v28H18Z" fill="#088990" />
      <path d="M29 68h62l-9 34H38Z" fill="#36cbd1" />
      <circle cx="23" cy="81" r="7" fill="#fff3c4" />
      <circle cx="97" cy="81" r="7" fill="#fff3c4" />
      <path d="M41 106q0-10 19-10t19 10Z" fill="#ffe68a" />
    </>
  ),
  bus: (
    <>
      <path d="M6 55V36h108v19" fill="none" strokeWidth="8" />
      <rect x="14" y="6" width="92" height="100" rx="15" fill="#ff7156" />
      <rect x="21" y="30" width="78" height="38" rx="8" fill="#f4fdff" />
      <rect x="34" y="13" width="52" height="12" rx="5" fill={color.outline} />
      <path d="M43 19h16m8 0h9" stroke="#ffda70" />
      <path d="M22 83h17m42 0h17" stroke="#ffe68a" strokeWidth="12" />
      <rect x="20" y="77" width="17" height="12" rx="5" fill="#fff3c4" />
      <rect x="83" y="77" width="17" height="12" rx="5" fill="#fff3c4" />
      <path d="M17 98h86" />
    </>
  ),
};

const signatures = {
  auto: null,
  taxi: <path d="m36 40 15 3m18 0 15-3" />,
  toto: (
    <>
      <path d="M38 38q6-6 12-2m21 3q5-3 10 0" fill="none" strokeWidth="3" />
      <path d="M34 61h6m40 0h6" stroke="#ff9277" />
    </>
  ),
  bus: (
    <g fill="none" strokeWidth="3">
      <circle cx="45" cy="51" r="12" />
      <circle cx="75" cy="51" r="12" />
      <path d="M57 51q3-3 6 0M33 49l-10-3m64 3 10-3" />
    </g>
  ),
};

export function Pom({
  mood = "happy",
  size = 96,
  vehicle = "auto",
  wink = false,
}: {
  mood?: Mood;
  size?: number;
  vehicle?: keyof typeof bodies;
  wink?: boolean;
}) {
  const winking = wink && vehicle === "toto" && mood === "cheer";
  return (
    <svg
      className="pom"
      data-mood={mood}
      data-vehicle={vehicle}
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden="true"
    >
      <g
        stroke={color.outline}
        strokeWidth="4"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <g fill="#38494b">
          <rect x="18" y="96" width="14" height="18" rx="5" />
          <rect x="88" y="96" width="14" height="18" rx="5" />
          {(vehicle === "auto" || vehicle === "toto") && (
            <rect x="53" y="98" width="14" height="19" rx="6" />
          )}
        </g>
        <g className="pom-body">
          {bodies[vehicle]}
          {winking ? (
            <path d="M56 76c11-2 12 6 4 7 8 1 7 9-4 7" fill="none" />
          ) : vehicle === "taxi" && (mood === "happy" || mood === "think") ? (
            <path d="M51 86q7-6 18-2" fill="none" />
          ) : (
            mouth[mood]
          )}
          <g className="pom-eyes" fill={color.outline} stroke="none">
            {winking ? (
              <>
                <ellipse cx="45" cy="52" rx="6.5" ry="8" />
                <circle cx="47.5" cy="49" r="2.4" fill="#fff" />
                <path d="M68 55q7-10 15-3" fill="none" stroke={color.outline} strokeWidth="5" />
              </>
            ) : (
              eyes[mood]
            )}
          </g>
          {(mood !== "oops" || vehicle === "bus") && signatures[vehicle]}
        </g>
      </g>
    </svg>
  );
}

export function Logo({ size = 26 }: { size?: number }) {
  return (
    <span className="logo" style={{ fontSize: size }}>
      <img src="/icon.svg" alt="" width={size * 1.15} height={size * 1.15} />
      parley
    </span>
  );
}
