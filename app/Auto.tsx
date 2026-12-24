export default function Auto({
  city = "kn",
  reaction = "",
  beat = 0,
}: {
  city?: "bn" | "kn" | "hi";
  reaction?: string;
  beat?: number;
}) {
  return (
    <svg
      className="scene"
      data-city={city}
      viewBox="0 0 360 174"
      aria-hidden="true"
    >
      <circle className="sun" cx="240" cy="78" r="67" fill="#ffcf68" />
      <g className="cloud" stroke="#fff" strokeWidth="6" strokeLinecap="round">
        {[-360, 0, 360, 720].map((x) => (
          <path
            key={x}
            transform={`translate(${x})`}
            d="M32 39h46m-35-9h14m227 12h41"
          />
        ))}
      </g>
      <g className="skyline">
        {[-360, 0, 360, 720].map((x) => (
          <g key={x} transform={`translate(${x})`}>
            <path
              fill="var(--blocks)"
              d="M0 143V98h16V74h24v35h11V86h26V57h12V43h5v14h10v40h30V73h23v44h18V92h35v-8h28v34h20V82h24v18h15V60h31v42h22v45Z"
            />
            <path
              stroke="white"
              opacity=".65"
              strokeWidth="4"
              strokeDasharray="4 6"
              d="M19 82h21m-21 9h21m45-24h17m-17 10h17m197-6h29m-29 10h29m-29 10h29"
            />
          </g>
        ))}
      </g>
      <path fill="#a8c7bc" d="M-360 142h1080v32H-360z" />
      <path
        className="road"
        d="M-360 165h1080"
        stroke="#fffdf1"
        strokeWidth="4"
        strokeDasharray="35 37"
      />
      <ellipse fill="#71998c" cx="179" cy="154" rx="130" ry="7" />
      <g
        stroke="#173934"
        strokeWidth="4"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <g className="trees">
          {[-360, 0, 360, 720].map((x) => (
            <g key={x} transform={`translate(${x})`}>
              <path
                d="M49 146V83m-27 8q4-30 27-10-6-28 22-19-16 3-18 20 21-14 25 10-14-9-26-5-13 1-30 4Z"
                fill="#33bd89"
              />
              <path d="M302 146v-41" />
              <path d="M284 113q-4-45 18-45t18 45Z" fill="#66bd79" />
              <path d="M302 123V97m0 8 7-8" strokeWidth="3" />
            </g>
          ))}
        </g>
        <g className="vehicle">
          <g className="rickshaw">
            <g className="cab">
              {city === "bn" ? (
                <>
                  <path
                    fill="#ffbf25"
                    d="M45 135v-20q0-16 36-20l24-36q6-10 30-10h60q14 0 25 14l26 32 30 6q18 5 18 34Z"
                  />
                  <path fill="#173934" d="M93 92l22-33h91l24 33Z" />
                  <path
                    fill="#a6e2ef"
                    d="M99 91l20-31h30v31zm103-30 26 30h-26Z"
                  />
                  <path fill="#ffcf32" d="M143 49v-9h38v9Z" />
                </>
              ) : (
                <>
                  <path
                    d="M78 112V56Q78 27 109 27h96q19 0 31 26l17 47Z"
                    fill="#ffbb32"
                  />
                  <path d="M209 54h24l17 41h-35Z" fill="#b3e9ef" />
                  <path d="M82 56h46v40H82zm58 0h57l8 71h-65Z" fill="#173934" />
                </>
              )}
              <path
                fill="#fff4d3"
                strokeWidth="2"
                d="M157 120v-18q0-17 14-17 13 0 14 16l14-4 1 8-20 4-5-9v20Z"
              />
              <g className="driver" key={beat + reaction}>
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
              </g>
              {city === "bn" ? (
                <>
                  <path fill="#ffbf25" d="M140 94h68v37h-68Z" />
                  <path d="M48 111h242" stroke="#297caa" strokeWidth="6" />
                  <circle cx="285" cy="117" r="6" fill="#fff" />
                </>
              ) : (
                <>
                  <path d="M144 96h22l7 23h-29" fill="#ffbb32" />
                  <path
                    d="M76 94h63v30h63l9-29h41l6 28-19 16H82q-9 0-6-45Z"
                    fill={city === "hi" ? "#82c944" : "#20b383"}
                  />
                  <path d="M79 104h49m94 1h29" stroke="#ffe279" />
                </>
              )}
            </g>
            {[113, 245].map((x) => (
              <g className="wheel" key={x}>
                <circle cx={x} cy="139" r="18" fill="#173934" />
                <circle cx={x} cy="139" r="9" fill="#fdf7de" />
                <path d={`M${x} 131v16`} strokeWidth="2" />
              </g>
            ))}
            {city !== "bn" && (
              <>
                <path d="M218 132q22-36 52-6l-2 6Z" fill="#ffbf39" />
                <circle cx="256" cy="109" r="8" fill="#fffce6" />
              </>
            )}
            <path
              key={reaction + beat}
              className="beep"
              d={
                city === "bn"
                  ? "M290 93l12-10m-3 19 16-3"
                  : "M262 87l13-10m-6 21 19-3"
              }
              stroke="#1b6e66"
            />
          </g>
        </g>
      </g>
    </svg>
  );
}
