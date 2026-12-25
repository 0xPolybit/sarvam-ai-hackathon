const roadSpeed = 90; // SVG units per second
const ground = 157;

function Wheel({ x, r }: { x: number; r: number }) {
  return (
    <g transform={`translate(${x} ${ground - r})`} stroke="none">
      <circle r={r} fill="#192d30" />
      <circle r={r * 0.72} fill="#38494b" />
      <g
        className="wheel"
        style={{ animationDuration: `${(2 * Math.PI * r) / roadSpeed}s` }}
      >
        <circle r={r * 0.59} fill="#e3e8db" />
        {[0, 72, 144, 216, 288].map((a) => (
          <circle
            key={a}
            transform={`rotate(${a})`}
            cy={-r * 0.43}
            r={r * 0.088}
            fill="#495e60"
          />
        ))}
      </g>
      <circle r={r * 0.24} fill="#95a7a5" stroke="#374d50" strokeWidth="1.5" />
      <path d="M-2 0q0-2 3-2" stroke="white" strokeWidth="1.2" fill="none" />
    </g>
  );
}

function Driver({ taxi }: { taxi: boolean }) {
  return (
    <g
      transform={taxi ? "translate(78 25) scale(.67)" : "translate(22 -10)"}
      strokeWidth="2"
    >
      <path fill="#fff3d6" d="M154 117V96q1-12 15-14l8 2q8 6 10 16l-6 16Z" />
      <path fill="#ce7543" d="M176 97l11 5 12-8q6-1 5 5l-16 11-15-6Z" />
      <path d="M163 99l5-9 13 6-5 11Z" fill="#ffefc7" />
      <g className="driver">
        <path
          fill="#d98753"
          d="M162 72q0-13 15-11 9 1 9 13l3 5h-4q-1 10-13 8l-7-3Z"
        />
        <path
          fill="#173934"
          stroke="none"
          d="M163 82q-13-20 4-23 13-4 20 8l-14 4-1 7-4-2v6Zm13-2q6-5 11 0l-1 3Z"
        />
        <circle cx="181" cy="74" r="1.5" fill="#173934" stroke="none" />
      </g>
    </g>
  );
}

function Rickshaw({ delhi }: { delhi: boolean }) {
  const paint = delhi ? "#74bd36" : "#06966b";
  return (
    <>
      <path d="M235 99l22 42" strokeWidth="7" />
      <path d="M243 114l11 22" stroke="#b4c6be" strokeWidth="3" />
      <path d="M236 125q25-23 45 3l-4 2q-22-11-38 2Z" fill={paint} />
      <path fill="#263c38" d="M81 122V44h137l23 67-12 22H91Z" />
      <path fill="#8ac2bd" d="M129 45h45v46h-45zm53 1h34l13 40h-47Z" />
      <path
        fill="#ffc235"
        d="M72 89l3-46q1-16 17-17 56-4 124 3 11 1 16 14l14 33h-17l-13-31-87-4v48Z"
      />
      <path
        d="M82 40q1-8 13-8 58-3 120 3"
        stroke="#ffe394"
        fill="none"
        strokeWidth="3"
      />
      <path fill="#658981" d="M86 48h32v16H85Z" />
      <path fill="#b9e5ea" d="M224 41q8 3 20 31h-10Z" />
      <path d="M133 55v34m38-44v45" strokeWidth="4" />
      <path d="M131 79h25q6 0 6 7v6h-31Z" fill="#b65934" />
      <path d="M177 85h5v26h21v9h-26Z" fill="#98552e" />
      <path d="M233 82l-14 6m4-5 3 10" strokeWidth="4" />
      <Driver taxi={false} />
      <g strokeWidth="1.6">
        <path fill="#5678a2" d="M178 104h23l11-3q6-1 7 5l3 13-9 1-5-10-20 4q-11 1-10-10Z"/>
        <path fill="#fff3d6" d="M213 117h9v5h-9Z"/>
        <path fill="#b86838" d="M212 120h9l6 2v3h-15Z"/>
        <path d="M182 108h15l11-3" fill="none" stroke="#92b3ce"/>
      </g>
      <path
        fill={paint}
        d="M72 85h86l17 8v32h53V76h19q10 13 4 29l-13 27h-87l-14-13h-31l-9 12H73Z"
      />
      <path
        d="M77 92h50l9 18q6 14 18 14h15m65-41h12"
        fill="none"
        stroke="#fff4ab"
        strokeWidth="2.5"
      />
      <path
        d="M84 101h28m-28 6h24m26-18 9 22q3 7 13 7h13V98"
        stroke="#173934"
        opacity=".55"
        strokeWidth="2"
        fill="none"
      />
      <path d="M234 78l12-15" fill="none" />
      <rect x="243" y="54" width="8" height="14" rx="4" fill="#244346" />
      <path d="M246 89h8v13h-8Z" fill="#fff6d1" />
      <path className="tail" fill="#fa664c" d="M71 95h6v13h-6Z" />
    </>
  );
}

function Taxi() {
  return (
    <>
      <path d="M149 48l5-10h25l5 10" fill="#fff7c9" />
      <path
        fill="#ffc332"
        d="M41 129l-2-25q0-11 12-13l36-6 19-23q13-16 43-17 52-3 66 10l31 33 46 6q18 2 20 18l-1 19-19 3q-5-25-28-25t-27 26H131q-4-26-27-26t-27 24Z"
      />
      <path
        fill="#ffe485"
        stroke="none"
        d="M48 97l7-3 35-5 23-26q16-18 84-13-60 2-73 14L95 94Zm197-6 46 6 10 4-55-4Z"
      />
      <path
        fill="#254544"
        d="M106 87q11-32 42-32h17v33Zm67-32q28-1 36 5l26 29h-62Z"
      />
      <path
        fill="#9ed6db"
        stroke="none"
        d="M111 84l14-18v18zm17-20q8-7 34-6v27h-34zm48-6q24-1 31 4l21 24h-52Z"
      />
      <path
        d="M137 60l-5 14m14-14-7 21m77-15 15 18"
        stroke="white"
        strokeWidth="2"
        opacity=".65"
      />
      <path d="M210 89l6-8m-3-2 8 6" strokeWidth="3" />
      <Driver taxi />
      <path fill="#ffc332" stroke="none" d="M172 89h56v12h-56Z" />
      <path d="M173 88h49" strokeWidth="2" />
      <path
        d="M42 103q123-4 267 2"
        stroke="#175579"
        strokeWidth="7"
        fill="none"
      />
      <path
        d="M105 91l4 13q19 1 25 25h94l2-36m-61-39v75"
        stroke="#986524"
        fill="none"
        strokeWidth="1.5"
      />
      <path d="M117 95h13m52 0h13" strokeWidth="3" />
      <path d="M133 133h102" stroke="#fff1b2" strokeWidth="2" />
      <path d="M37 126h37v7H37Zm258 0h22v7h-22Z" fill="#d7e2df" />
      <ellipse cx="309" cy="108" rx="5" ry="9" fill="#fffee4" />
      <path className="tail" d="M39 105h6v12h-6Z" fill="#fa664c" />
      <ellipse cx="226" cy="87" rx="6" ry="4" fill="#ffc332" />
    </>
  );
}

export default function Auto({
  city = "kn",
  reaction = "",
  beat = 0,
}: {
  city?: "bn" | "kn" | "hi";
  reaction?: string;
  beat?: number;
}) {
  const taxi = city === "bn";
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
      <path fill="#4b5557" d="M-360 142h1080v32H-360z" />
      <path
        className="road"
        style={{ animationDuration: `${72 / roadSpeed}s` }}
        d="M-360 165h1080"
        stroke="#fffdf1"
        strokeWidth="4"
        strokeDasharray="35 37"
      />
      <ellipse fill="#394244" cx="179" cy="155" rx={taxi ? 144 : 110} ry="5" />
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
        <g className="vehicle" strokeWidth="3">
          {taxi && (
            <path
              fill="#293c3e"
              stroke="none"
              d="M74 135a30 30 0 0 1 60 0Zm160 0a30 30 0 0 1 60 0Z"
            />
          )}
          <g className="chassis">
            <g className="cab">
              {taxi ? <Taxi /> : <Rickshaw delhi={city === "hi"} />}
              <path
                key={reaction + beat}
                className="beep"
                d={
                  taxi ? "M322 97l12-10m-8 20 16-3" : "M260 86l12-10m-8 20 16-3"
                }
                stroke="#1b6e66"
              />
            </g>
          </g>
          {(taxi ? [104, 264] : [121, 257]).map((x) => (
            <Wheel key={x} x={x} r={taxi ? 21 : 16} />
          ))}
        </g>
      </g>
    </svg>
  );
}