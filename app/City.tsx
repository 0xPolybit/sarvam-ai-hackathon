export default function City({ code }: { code: "bn" | "hi" | "kn" }) {
  return (
    <svg className="city" viewBox="0 0 116 76" aria-hidden="true">
      <circle cx="80" cy="28" r="21" fill="#ffcc65" />
      <path
        fill="#c1ddd5"
        d="M4 64V44h8v-9h11v15h8V30h8v9h14v21h17V45h16v5h9V34h10v13h7v17Z"
      />
      <g
        stroke="#163d38"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="#f5bd74"
      >
        {code === "bn" ? (
          <>
            <path
              fill="none"
              d="M3 56h110M7 52l23-30 28 8 28-8 23 30M25 65V23h8v42m49 0V23h8v42M6 52h104M16 52V41l9 11 8-28 10 28 15-22 15 22 9-28 8 28 9-12v12M33 52l10-25 15 25 15-25 9 25"
            />
            <path d="M5 66h91m-73 5h85M58 59l5 4h12l6-4Z" fill="#ed9055" />
          </>
        ) : code === "hi" ? (
          <>
            <path d="M33 64v-8h4V28h-4v-6h6v-7h38v7h6v6h-4v28h4v8H67V45a9 9 0 0 0-18 0v19Z" />
            <path
              d="M38 28h40M39 22h38M33 57h15m20 0h14M53 19h10m-19 14v15m28-15v15M47 15v-4h22v4"
              fill="none"
            />
          </>
        ) : (
          <>
            <path d="M13 64V39h90v25ZM41 39v-8h34v8M47 31q0-15 11-16 11 1 11 16ZM58 15V9M12 39q0-11 8-11t8 11m60 0q0-11 8-11t8 11" />
            <path
              d="M11 44h94M37 64V48h42v16M34 48l24-11 24 11M44 48v16m7-16v16m7-16v16m7-16v16m7-16v16M20 49v9m7-9v9m62-9v9m7-9v9"
              fill="#ffdf9e"
            />
          </>
        )}
        {code !== "bn" && (
          <path
            d="M5 64h106M21 64V50m74 14V50M14 52q-2-17 7-17t7 17Zm74 0q-2-17 7-17t7 17Z"
            fill="#56b39a"
          />
        )}
      </g>
    </svg>
  );
}
