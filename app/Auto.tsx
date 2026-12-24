export default function Auto() {
  return (
    <svg className="scene" viewBox="0 0 360 174" aria-hidden="true">
      <circle className="sun" cx="240" cy="78" r="67" fill="#ffcf68" />
      <path
        fill="#c1ddd5"
        d="M5 143V98h16V74h24v35h11V86h26V57h12V43h5v14h10v86h137V82h24v18h15V60h31v42h22v41Z"
      />
      <path
        className="cloud"
        stroke="#fff"
        strokeWidth="6"
        strokeLinecap="round"
        d="M32 39h46m-35-9h14m227 12h41"
      />
      <ellipse fill="#a8cbbf" cx="179" cy="154" rx="130" ry="7" />
      <g
        stroke="#173934"
        strokeWidth="4"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path
          d="M49 146V83m-27 8q4-30 27-10-6-28 22-19-16 3-18 20 21-14 25 10-14-9-26-5-13 1-30 4Z"
          fill="#33bd89"
        />
        <g className="rickshaw">
          <path
            d="M78 112V56Q78 27 109 27h96q19 0 31 26l17 47Z"
            fill="#ffbb32"
          />
          <path d="M209 54h24l17 41h-35Z" fill="#b3e9ef" />
          <path d="M82 56h46v40H82zm58 0h57l8 71h-65Z" fill="#173934" />
          <path
            fill="#fff4d3"
            strokeWidth="2"
            d="M157 120v-18q0-17 14-17 13 0 14 16l14-4 1 8-20 4-5-9v20Z"
          />
          <path
            fill="#ce7543"
            strokeWidth="2"
            d="M162 72q0-13 15-11 9 1 9 13l3 5h-4q-1 10-13 8l-7-3Z"
          />
          <path
            stroke="none"
            fill="#173934"
            d="M163 82q-13-20 4-23 13-4 20 8l-14 4-1 7-4-2v6Zm13-2q6-5 11 0l-1 3Z"
          />
          <circle cx="181" cy="74" r="1.5" fill="#173934" stroke="none" />
          <path d="M144 96h22l7 23h-29" fill="#ffbb32" />
          <path
            d="M76 94h63v30h63l9-29h41l6 28-19 16H82q-9 0-6-45Z"
            fill="#20b383"
          />
          <path d="M79 104h49m94 1h29" stroke="#ffe279" />
          {[113, 245].map((x) => (
            <g className="wheel" key={x}>
              <circle cx={x} cy="139" r="18" fill="#173934" />
              <circle cx={x} cy="139" r="9" fill="#fdf7de" />
              <path d={`M${x} 131v16`} strokeWidth="2" />
            </g>
          ))}
          <path d="M218 132q22-36 52-6l-2 6Z" fill="#ffbf39" />
          <circle cx="256" cy="109" r="8" fill="#fffce6" />
          <path
            className="beep"
            d="M262 87l13-10m-6 21 19-3"
            stroke="#1b6e66"
          />
        </g>
      </g>
    </svg>
  );
}
