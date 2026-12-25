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

/** Pom, the auto who rides along. Named after the horn. */
export function Pom({ mood = "happy", size = 96 }: { mood?: Mood; size?: number }) {
  return (
    <svg
      className="pom"
      data-mood={mood}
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
          <rect x="53" y="98" width="14" height="19" rx="6" />
        </g>
        <g className="pom-body">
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
          {mouth[mood]}
          <g className="pom-eyes" fill={color.outline} stroke="none">
            {eyes[mood]}
          </g>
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
