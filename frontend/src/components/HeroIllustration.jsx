/**
 * Custom 3D-styled illustration matching the reference hero composition:
 * cross-legged person with laptop in blue attire, potted green plant,
 * floating financial bar chart card, calendar widget, and golden INR (₹) coins.
 */
function HeroIllustration() {
  return (
    <div className="hero-float relative mx-auto w-full max-w-[430px] select-none sm:max-w-[470px]">
      <svg
        viewBox="0 0 520 440"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full drop-shadow-[0_18px_36px_rgba(37,99,235,0.12)]"
        role="img"
        aria-label="Person managing finances on a laptop surrounded by an analytics chart, calendar, indoor plant, and golden Rupee coin"
      >
        <defs>
          {/* Ambient ground shadow */}
          <radialGradient id="groundShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1E3A8A" stopOpacity="0.18" />
            <stop offset="65%" stopColor="#6366F1" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#6366F1" stopOpacity="0" />
          </radialGradient>

          {/* Shirt 3D gradient */}
          <linearGradient id="shirtGrad" x1="210" y1="205" x2="345" y2="335" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="55%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>

          {/* Pants 3D gradient */}
          <linearGradient id="pantsGrad" x1="165" y1="305" x2="365" y2="385" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1E293B" />
            <stop offset="50%" stopColor="#111827" />
            <stop offset="100%" stopColor="#090D16" />
          </linearGradient>

          {/* Skin tone 3D gradient */}
          <linearGradient id="skinGrad" x1="255" y1="125" x2="295" y2="210" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FCD3B8" />
            <stop offset="65%" stopColor="#F3B895" />
            <stop offset="100%" stopColor="#E69E76" />
          </linearGradient>

          {/* Laptop lid gradient */}
          <linearGradient id="laptopGrad" x1="220" y1="265" x2="330" y2="345" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#E0E7FF" />
            <stop offset="55%" stopColor="#C7D2FE" />
            <stop offset="100%" stopColor="#A5B4FC" />
          </linearGradient>

          {/* Golden Rupee coin gradient */}
          <linearGradient id="coinOuter" x1="335" y1="70" x2="405" y2="145" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="50%" stopColor="#FACC15" />
            <stop offset="100%" stopColor="#CA8A04" />
          </linearGradient>
          <linearGradient id="coinInner" x1="342" y1="78" x2="395" y2="136" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="50%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>

          {/* Chart floating card */}
          <linearGradient id="chartCardGrad" x1="110" y1="90" x2="205" y2="195" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#DBEAFE" stopOpacity="0.88" />
          </linearGradient>
          <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>

          {/* Plant pot & leaves */}
          <linearGradient id="potGrad" x1="90" y1="322" x2="138" y2="376" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#1E40AF" />
          </linearGradient>
          <linearGradient id="leafGradLight" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#84CC16" />
            <stop offset="100%" stopColor="#16A34A" />
          </linearGradient>
          <linearGradient id="leafGradDark" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4ADE80" />
            <stop offset="100%" stopColor="#15803D" />
          </linearGradient>

          {/* Soft card filter */}
          <filter id="softCardShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#1E3A8A" floodOpacity="0.14" />
          </filter>
        </defs>

        {/* Ground soft shadows */}
        <ellipse cx="272" cy="382" rx="150" ry="20" fill="url(#groundShadow)" />
        <ellipse cx="114" cy="376" rx="44" ry="8" fill="url(#groundShadow)" />

        {/* ======================== */}
        {/* Potted Green Plant (Left)*/}
        {/* ======================== */}
        <g>
          {/* Back leaves */}
          <path
            d="M114 324 C104 295 85 275 93 255 C103 265 117 288 117 324 Z"
            fill="url(#leafGradDark)"
          />
          <path
            d="M116 324 C126 292 145 274 148 258 C136 266 121 292 118 324 Z"
            fill="url(#leafGradDark)"
          />
          {/* Center tall leaf */}
          <path
            d="M115 324 C103 282 108 242 117 224 C128 246 130 286 118 324 Z"
            fill="url(#leafGradLight)"
          />
          {/* Left & right forward leaves */}
          <path
            d="M112 325 C94 306 72 294 68 278 C84 280 103 298 114 325 Z"
            fill="url(#leafGradLight)"
          />
          <path
            d="M119 325 C135 304 156 292 158 278 C144 282 127 298 119 325 Z"
            fill="url(#leafGradLight)"
          />
          {/* Blue ceramic pot */}
          <path
            d="M90 326 L138 326 L130 374 C129 377 125 379 121 379 L107 379 C103 379 99 377 98 374 Z"
            fill="url(#potGrad)"
          />
          <rect x="86" y="320" width="56" height="9" rx="4.5" fill="#2563EB" />
          <rect x="92" y="322" width="44" height="2" rx="1" fill="#93C5FD" opacity="0.55" />
        </g>

        {/* ================================= */}
        {/* Floating Analytics Chart (Top-Left)*/}
        {/* ================================= */}
        <g className="hero-float-slow" filter="url(#softCardShadow)">
          <rect
            x="114"
            y="96"
            width="86"
            height="86"
            rx="20"
            fill="url(#chartCardGrad)"
            stroke="#FFFFFF"
            strokeWidth="1.5"
          />
          {/* 4 ascending bars */}
          <rect x="131" y="148" width="9" height="18" rx="3" fill="url(#barGrad)" />
          <rect x="145" y="138" width="9" height="28" rx="3" fill="url(#barGrad)" />
          <rect x="159" y="128" width="9" height="38" rx="3" fill="url(#barGrad)" />
          <rect x="173" y="114" width="9" height="52" rx="3" fill="url(#barGrad)" />
          {/* Subtle base line */}
          <rect x="128" y="168" width="58" height="2" rx="1" fill="#93C5FD" opacity="0.7" />
        </g>

        {/* ==================================== */}
        {/* Floating Golden Rupee Coin (Top-Right)*/}
        {/* ==================================== */}
        <g className="hero-float-delayed" filter="url(#softCardShadow)">
          <circle cx="370" cy="108" r="36" fill="url(#coinOuter)" />
          <circle cx="370" cy="108" r="29" fill="url(#coinInner)" stroke="#FEF9C3" strokeWidth="1.5" />
          <text
            x="370"
            y="120"
            textAnchor="middle"
            fontSize="34"
            fontWeight="800"
            fill="#FEF9C3"
            fontFamily="system-ui, -apple-system, sans-serif"
          >
            ₹
          </text>
          {/* Specular coin glint */}
          <path
            d="M349 87 A28 28 0 0 1 384 82"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.65"
          />
        </g>

        {/* Secondary soft gold coin peeking bottom-right near knee */}
        <g opacity="0.9">
          <circle cx="426" cy="316" r="19" fill="url(#coinOuter)" />
          <circle cx="426" cy="316" r="15" fill="url(#coinInner)" />
          <text
            x="426"
            y="322"
            textAnchor="middle"
            fontSize="16"
            fontWeight="800"
            fill="#FEF9C3"
            fontFamily="system-ui, sans-serif"
          >
            ₹
          </text>
        </g>

        {/* ================================= */}
        {/* Floating Calendar Card (Mid-Right)*/}
        {/* ================================= */}
        <g className="hero-float-slow" filter="url(#softCardShadow)">
          <rect
            x="398"
            y="172"
            width="86"
            height="92"
            rx="16"
            fill="#FFFFFF"
            stroke="#E0E7FF"
            strokeWidth="1.5"
          />
          {/* Blue calendar header */}
          <path
            d="M398 188 C398 179.163 405.163 172 414 172 H468 C476.837 172 484 179.163 484 188 V199 H398 V188 Z"
            fill="#2563EB"
          />
          {/* Calendar binder rings */}
          <rect x="418" y="164" width="7" height="15" rx="3.5" fill="#1E40AF" />
          <rect x="457" y="164" width="7" height="15" rx="3.5" fill="#1E40AF" />
          {/* Header dots */}
          <circle cx="412" cy="186" r="2.2" fill="#93C5FD" />
          <circle cx="470" cy="186" r="2.2" fill="#93C5FD" />
          {/* Calendar inner grid */}
          <rect x="412" y="211" width="11" height="9" rx="2.5" fill="#CBD5E1" />
          <rect x="428" y="211" width="11" height="9" rx="2.5" fill="#CBD5E1" />
          <rect x="444" y="211" width="11" height="9" rx="2.5" fill="#93C5FD" />
          <rect x="460" y="211" width="11" height="9" rx="2.5" fill="#CBD5E1" />

          <rect x="412" y="226" width="11" height="9" rx="2.5" fill="#CBD5E1" />
          <rect x="428" y="226" width="11" height="9" rx="2.5" fill="#3B82F6" />
          <rect x="444" y="226" width="11" height="9" rx="2.5" fill="#CBD5E1" />
          <rect x="460" y="226" width="11" height="9" rx="2.5" fill="#CBD5E1" />

          <rect x="412" y="241" width="26" height="9" rx="2.5" fill="#E2E8F0" />
          <rect x="444" y="241" width="27" height="9" rx="2.5" fill="#DBEAFE" />
        </g>

        {/* ================================= */}
        {/* Central Cross-Legged Character    */}
        {/* ================================= */}
        <g>
          {/* Crossed legs (dark navy/charcoal pants) */}
          {/* Left knee & calf */}
          <path
            d="M214 316 C172 316 146 332 150 354 C154 374 194 380 245 376 C268 374 282 365 276 350 C268 332 246 316 214 316 Z"
            fill="url(#pantsGrad)"
          />
          {/* Right knee & calf */}
          <path
            d="M332 316 C374 316 402 332 398 354 C394 374 352 380 301 376 C278 374 264 365 270 350 C278 332 300 316 332 316 Z"
            fill="url(#pantsGrad)"
          />
          {/* Folded shoes / feet */}
          <rect x="210" y="362" width="46" height="21" rx="10.5" fill="#0F172A" />
          <rect x="288" y="362" width="46" height="21" rx="10.5" fill="#1E293B" />

          {/* Left & right arms / sleeves */}
          <path
            d="M215 215 C196 226 184 262 192 292 C197 308 214 316 226 306 C234 299 224 272 228 250 Z"
            fill="url(#shirtGrad)"
          />
          <path
            d="M333 215 C352 226 364 262 356 292 C351 308 334 316 322 306 C314 299 324 272 320 250 Z"
            fill="url(#shirtGrad)"
          />

          {/* Main torso (royal blue t-shirt) */}
          <path
            d="M215 214 C232 204 252 202 274 202 C296 202 316 204 333 214 L328 320 C296 327 252 327 220 320 Z"
            fill="url(#shirtGrad)"
          />
          {/* Subtle shirt collar shadow */}
          <path
            d="M250 203 C260 219 288 219 298 203 C286 200 262 200 250 203 Z"
            fill="#1D4ED8"
            opacity="0.45"
          />

          {/* Neck */}
          <path
            d="M261 182 H287 V204 C287 212 261 212 261 204 Z"
            fill="url(#skinGrad)"
          />
          {/* Chin shadow on neck */}
          <ellipse cx="274" cy="188" rx="12" ry="5" fill="#D98B64" opacity="0.45" />

          {/* Ears */}
          <ellipse cx="244" cy="157" rx="5.5" ry="8" fill="#F3B895" />
          <ellipse cx="304" cy="157" rx="5.5" ry="8" fill="#F3B895" />

          {/* Head / Face */}
          <rect x="246" y="124" width="56" height="64" rx="26" fill="url(#skinGrad)" />

          {/* Hair */}
          <path
            d="M244 152 C240 132 250 112 274 111 C298 110 308 130 304 152 C302 140 294 132 280 132 C264 132 252 136 244 152 Z"
            fill="#0F172A"
          />
          {/* Styled top hair wave */}
          <path
            d="M252 119 C258 106 286 104 299 117 C292 124 268 124 252 119 Z"
            fill="#1E293B"
          />

          {/* Facial features */}
          {/* Eyebrows */}
          <path d="M255 147 Q261 144 266 146" stroke="#1E293B" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M282 146 Q287 144 293 147" stroke="#1E293B" strokeWidth="2.3" strokeLinecap="round" />
          {/* Eyes */}
          <circle cx="261" cy="154" r="2.6" fill="#0F172A" />
          <circle cx="287" cy="154" r="2.6" fill="#0F172A" />
          {/* Soft cheeks */}
          <ellipse cx="255" cy="162" rx="4.5" ry="2.5" fill="#F87171" opacity="0.22" />
          <ellipse cx="293" cy="162" rx="4.5" ry="2.5" fill="#F87171" opacity="0.22" />
          {/* Nose */}
          <path d="M274 154 L272 163 L276 164" stroke="#D98B64" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          {/* Warm gentle smile */}
          <path d="M266 171 Q274 176 282 171" stroke="#B45309" strokeWidth="2" strokeLinecap="round" />

          {/* Forearms & hands resting behind laptop */}
          <path
            d="M204 295 C208 286 226 286 232 296"
            stroke="#F3B895"
            strokeWidth="11"
            strokeLinecap="round"
          />
          <path
            d="M344 295 C340 286 322 286 316 296"
            stroke="#F3B895"
            strokeWidth="11"
            strokeLinecap="round"
          />

          {/* Laptop */}
          <g filter="url(#softCardShadow)">
            {/* Laptop base rim */}
            <rect x="218" y="340" width="112" height="7" rx="3.5" fill="#94A3B8" />
            {/* Laptop back lid */}
            <rect
              x="218"
              y="266"
              width="112"
              height="76"
              rx="8"
              fill="url(#laptopGrad)"
              stroke="#FFFFFF"
              strokeWidth="1.4"
            />
            {/* Top specular sheen on laptop lid */}
            <path
              d="M224 270 H324"
              stroke="#FFFFFF"
              strokeWidth="1.5"
              strokeLinecap="round"
              opacity="0.7"
            />
            {/* Center circular laptop logo */}
            <circle cx="274" cy="304" r="7.5" fill="#FFFFFF" opacity="0.92" />
          </g>
        </g>
      </svg>
    </div>
  )
}

export default HeroIllustration
