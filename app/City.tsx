import type { ReactNode } from "react";
import type { LanguageCode } from "../content/languages";

const sandstone = "#f5bd74";
const cream = "#ffdf9e";
const mint = "#c1ddd5";
const sea = "#8bcabb";
const ink = "#163d38";

const landmarks = {
  // Delhi: India Gate
  hi: (
    <>
      <path d="M27 63v-7h5V27h-4v-6h7v-6h7V9h32v6h7v6h7v6h-4v29h5v7H69V46a11 11 0 0 0-22 0v17Z" />
      <path d="M32 27h52M35 21h46M42 15h32M32 56h15m22 0h15M42 33v15m32-15v15" fill="none" />
      <path d="M9 63h98" fill="none" />
      <path d="M17 63V51m82 12V51M11 53q0-15 6-15t6 15Zm82 0q0-15 6-15t6 15Z" fill="#56b39a" />
    </>
  ),
  // Kolkata: Howrah Bridge over the Hooghly
  bn: (
    <>
      <path d="M5 55h106v14H5Z" fill={sea} stroke="none" />
      <path d="M5 49h106v6H5Z" fill={cream} />
      <path d="M6 49l23-27 29 10 29-10 23 27H6Zm23-27v38m58-38v38M15 39l14 10 14-21 15 21 15-21 14 21 14-10" fill="none" />
      <path d="M13 64h21m44 2h24m-57 1h16" fill="none" />
    </>
  ),
  // Mumbai: Gateway of India on the Apollo Bunder waterfront
  mr: (
    <>
      <path d="M7 62h102v9H7Z" fill={sea} stroke="none" />
      <path d="M16 62V36h14V26h9V18h38v8h9v10h14v26H73V49c0-8-7-13-15-17-8 4-15 9-15 17v13Z" />
      <path d="M29 36V23m9 8V22m40 9v-9m9 14V23M24 27v-7q0-4 5-7 5 3 5 7v7Zm10-5v-7q0-4 4-6 4 2 4 6v7Zm40 0v-7q0-4 4-6 4 2 4 6v7Zm8 5v-7q0-4 5-7 5 3 5 7v7Z" fill={cream} />
      <path d="M17 42h23m36 0h23M28 48q-4 2-4 5v3h8v-3q0-3-4-5Zm60 0q-4 2-4 5v3h8v-3q0-3-4-5ZM11 62h94m-82 6h20m27 0h22" fill="none" />
    </>
  ),
  // Hyderabad: Charminar, with four corner minarets
  te: (
    <>
      <path d="M35 40V16q-2-5 5-9 7 4 5 9v24m26 0V16q-2-5 5-9 7 4 5 9v24" fill={cream} />
      <path d="M28 63V34h60v29H70V51q0-8-12-14-12 6-12 14v12Z" />
      <path d="M29 35h58m-42-6h26v6H45Zm4 0v-6m9 6v-6m9 6v-6" fill="none" />
      <path d="M21 63V22h-3v-5h3v-3q-2-4 5-9 7 5 5 9v3h3v5h-3v41Zm64 0V22h-3v-5h3v-3q-2-4 5-9 7 5 5 9v3h3v5h-3v41Z" fill={cream} />
      <path d="M19 30h14m-14 12h14m-14 11h14m50-23h14m-14 12h14m-14 11h14M15 63h86" fill="none" />
    </>
  ),
  // Chennai: Chennai Central railway station
  ta: (
    <>
      <path d="M10 63V40h5V31l6-7 6 7v7h18V24h4V17l9-11 9 11v7h4v14h18v-7l6-7 6 7v9h5v23Z" fill="#df8d77" />
      <path d="M14 44h30m28 0h30M46 31h24M46 19h24" fill="none" />
      <circle cx="58" cy="25" r="5.5" fill="#fff1d8" />
      <path d="M58 22v3l2 1" fill="none" />
      <path d="M49 63V49l9-9 9 9v14Zm-30-4v-7l3-4 3 4v7Zm12 0v-7l3-4 3 4v7Zm48 0v-7l3-4 3 4v7Zm12 0v-7l3-4 3 4v7Z" fill={cream} />
      <path d="M6 63h104" fill="none" />
    </>
  ),
  // Ahmedabad: Sidi Saiyyed Mosque's Tree of Life stone jali
  gu: (
    <>
      <path d="M23 63V43Q23 18 58 9q35 9 35 34v20Z" />
      <path d="M30 59V43q0-19 28-27 28 8 28 27v16Z" fill={cream} />
      <path d="M57 58q-5-13 1-28m-2 24Q38 52 36 42q10-1 19 8m0-1Q43 43 44 32q9 2 13 12m0-6q-5-6 1-13 5 7-1 13m0 10q3-14 14-17-1 10-14 17m1 5q11-14 22-11-5 11-22 11m0 5q11-7 20-4m-35 0q7-2 14 4M19 63h78" fill="none" />
    </>
  ),
  // Lucknow: Rumi Darwaza
  ur: (
    <>
      <path d="M10 63V43l8-4 8 3 3-9 8 2q0-12 15-17h12q15 5 15 17l8-2 3 9 8-3 8 4v20H73V48Q73 37 58 28 43 37 43 48v15Z" />
      <path d="M50 18v-6q8-9 16 0v6Zm-6 3h28M19 61V49l5-4 5 4v12Zm68 0V49l5-4 5 4v12Z" fill={cream} />
      <path d="M34 59V48q0-11 8-17m40 28V48q0-11-8-17M6 63h104" fill="none" />
      <circle cx="41" cy="42" r="2" fill={cream} />
      <circle cx="75" cy="42" r="2" fill={cream} />
    </>
  ),
  // Bengaluru: Vidhana Soudha
  kn: (
    <>
      <path d="M9 63V38h9V27q5-6 10 0v11h15V26h5V21q0-9 10-12 10 3 10 12v5h5v12h15V27q5-6 10 0v11h9v25Z" fill={cream} />
      <path d="M49 22h18M58 9V6M10 45h29m38 0h29M38 40h40l-5-6H43Zm3 0h34v23H41Z" />
      <path d="M47 43v15m7-15v15m8-15v15m7-15v15M39 58h38m-41 5h44M17 50v7m8-7v7m8-7v7m50-7v7m8-7v7m8-7v7M5 64h106" fill="none" />
    </>
  ),
  // Bhubaneswar: Mukteswara Temple, its curving tower and carved torana
  or: (
    <>
      <path d="M49 61V40q0-14 11-25h15q12 11 12 25v21Zm11-46v-5h15v5Zm7-5V6" />
      <path d="M55 30h25m-28 8h32m-25 0q0-8 5-21m12 21q0-8-5-21" fill="none" />
      <path d="M59 61V46h3v-5h5v-5h6v-5h10v5h6v5h5v5h3v15Z" fill={cream} />
      <path d="M73 61V51h11v10M63 46h30m-26-5h22" fill="none" />
      <path d="M17 63V45h-3v-6q0-6 7-5 4-10 13-10t13 10q7-1 7 5v6h-3v18h-7V45q0-11-10-14-10 3-10 14v18Z" />
      <path d="M15 63h87" fill="none" />
    </>
  ),
  // Kochi: Fort Kochi's shore-mounted Chinese fishing nets
  ml: (
    <>
      <path d="M4 55q12-3 25 0t27 0q14-3 29 0t27 0v15H4Z" fill={sea} stroke="none" />
      <path d="M37 51l36-9 29 10-24 12q-25-1-41-13Z" fill="#fce0a0" />
      <path d="M37 51l41 13m-5-22 5 22m-26-17 32 14m-4-16-20 14" fill="none" opacity=".55" />
      <path d="M21 60V21m-9 39 9-39 12 39M8 59h27M7 38l15-17 53 17m-38 13 38-13 27 14m-29-10 2-4 3 26M15 30v13m-5-8v12" fill="none" />
      <circle cx="10" cy="49" r="2" />
      <circle cx="15" cy="45" r="2" />
      <path d="M6 67h22m63-1h18" fill="none" />
    </>
  ),
} satisfies Record<LanguageCode, ReactNode>;

export default function City({ code }: { code: LanguageCode }) {
  return (
    <svg className="city" viewBox="0 0 116 76" aria-hidden="true">
      <circle cx="80" cy="27" r="21" fill="#ffcc65" />
      <path
        fill={mint}
        d="M4 64V44h8v-9h11v15h8V30h8v9h14v21h17V45h16v5h9V34h10v13h7v17Z"
      />
      <g stroke={ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill={sandstone}>
        {landmarks[code]}
      </g>
    </svg>
  );
}
