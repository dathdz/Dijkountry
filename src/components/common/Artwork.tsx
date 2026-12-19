export function GameArt() {
  return (
    <svg viewBox="0 0 146 140" aria-hidden="true">
      <defs>
        <linearGradient id="plastic" x1="0" y1="0" x2=".2" y2="1">
          <stop stopColor="#66dca7" />
          <stop offset=".5" stopColor="#2dc788" />
          <stop offset="1" stopColor="#0b9a6b" />
        </linearGradient>
        <linearGradient id="grip" x1="0" y1="0" x2=".3" y2="1">
          <stop stopColor="#139465" />
          <stop offset="1" stopColor="#006647" />
        </linearGradient>
      </defs>
      <circle cx="73" cy="70" r="58" fill="#c7f0d9" />
      <ellipse cx="72" cy="113" rx="37" ry="4" fill="#197553" opacity=".12" />
      <g transform="rotate(-13 73 72)">
        <path
          d="M22 79Q28 37 48 38H94Q116 36 124 76C134 121 110 119 99 102L91 91H54L40 108C20 121 17 102 22 79Z"
          fill="url(#grip)"
        />
        <path
          d="M22 78C26 48 37 35 51 35L69 37 92 35C111 33 119 51 124 78C131 105 117 115 105 100L93 84H53L40 101C28 114 16 104 22 78Z"
          fill="url(#plastic)"
          stroke="#088961"
          strokeWidth="1.6"
        />
        <path
          d="M28 69Q35 36 54 40L71 42 94 40Q105 39 111 51"
          fill="none"
          stroke="#b5f9d1"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="48" cy="62" r="17" fill="#08865a" opacity=".38" />
        <path
          d="M44 50h8v8h8v8h-8v8h-8v-8h-8v-8h8z"
          fill="#153e39"
          stroke="#123535"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <g strokeWidth="1.5">
          <circle cx="96" cy="51" r="5" fill="#ffdd59" stroke="#dc971f" />
          <circle cx="107" cy="61" r="5" fill="#ff775b" stroke="#cb5040" />
          <circle cx="85" cy="61" r="5" fill="#f5ffed" stroke="#49a382" />
          <circle cx="96" cy="71" r="5" fill="#5199fa" stroke="#2672ba" />
        </g>
        <rect x="63" y="74" width="8" height="3.5" rx="2" fill="#086248" />
        <rect x="75" y="74" width="8" height="3.5" rx="2" fill="#086248" />
      </g>
      <path
        d="M18 35h12m-6-6v12m92 56h10m-5-5v10"
        stroke="#069768"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path d="M109 11q1 10 9 11-8 2-9 12-2-10-10-12 8-1 10-11" fill="#ffa91a" />
      <circle cx="15" cy="84" r="3.5" fill="#f9b536" />
    </svg>
  )
}

export function MapArt() {
  return (
    <svg viewBox="0 0 146 140" aria-hidden="true">
      <defs>
        <linearGradient id="fold" x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#b6ebfd" />
          <stop offset=".34" stopColor="#80c9f3" />
          <stop offset=".345" stopColor="#57a5dd" />
          <stop offset=".668" stopColor="#9ad9fe" />
          <stop offset=".675" stopColor="#bdedff" />
          <stop offset="1" stopColor="#8dd5fc" />
        </linearGradient>
        <linearGradient id="ruby" x1="0" y1="0" x2=".6" y2="1">
          <stop stopColor="#ff9476" />
          <stop offset=".63" stopColor="#ff5948" />
          <stop offset="1" stopColor="#cc3733" />
        </linearGradient>
      </defs>
      <circle cx="73" cy="70" r="58" fill="#d7e9ff" />
      <ellipse cx="70" cy="116" rx="44" ry="4" fill="#276885" opacity=".13" />
      <g transform="rotate(9 74 76)">
        <path
          d="m24 51 32-14 34 10 31-15 3 68-34 16-34-10-33 14z"
          stroke="#599bc0"
          strokeWidth="3"
          fill="#538fb2"
          strokeLinejoin="round"
        />
        <path
          d="m24 48 32-14 34 10 31-15 3 68-34 16-34-10-33 14z"
          stroke="white"
          strokeWidth="3"
          fill="url(#fold)"
          strokeLinejoin="round"
        />
        <path d="m26 51 29-13v26l-12-2-3 10-15 7zm0 48 13-8 17 6v4l-30 12z" fill="#7ac97b" />
        <path d="m57 38 20 6-3 10-17 10zm0 58 11-9 21 6v17l-32-9z" fill="#65b574" />
        <path d="m91 92 13-13 10 3 7-6v19l-30 15zm0-46 28-13 1 14-15 9-7-5-7 6z" fill="#99d27b" />
        <path d="M56 35v68m34-58v67" stroke="#fff" opacity=".75" strokeWidth="2" />
        <path
          d="M39 87c10-6 6-22 25-12s19 4 28-6"
          fill="none"
          stroke="#1c5374"
          strokeWidth="2.7"
          strokeLinecap="round"
          strokeDasharray="3 5"
        />
        <circle cx="39" cy="87" r="5" fill="#137d5a" stroke="white" strokeWidth="2" />
      </g>
      <g transform="translate(88 66) rotate(9)">
        <ellipse rx="10" ry="3" fill="#235578" opacity=".35" />
        <path
          d="M0 1Q-19-20-19-31a19 19 0 1 1 38 0Q19-20 0 1"
          fill="url(#ruby)"
          stroke="#cc493e"
          strokeWidth="1.2"
        />
        <circle cy="-31" r="8" fill="white" />
        <path
          d="M-14-32Q-13-42-4-45"
          fill="none"
          stroke="#ffbaa5"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </g>
      <path
        d="M30 23h12m-6-6v12m85 72h10m-5-5v10"
        stroke="#3784cf"
        strokeWidth="3.3"
        strokeLinecap="round"
      />
      <path d="M128 44q1 10 9 11-8 2-9 11-2-9-10-11 8-1 10-11" fill="#faae20" />
      <circle cx="14" cy="66" r="3.5" fill="#f9b536" />
    </svg>
  )
}
