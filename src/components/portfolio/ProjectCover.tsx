/**
 * Code-drawn cover art for each project slide. No screenshots or external art:
 * only warm lines, dots and shapes that echo the project theme and the
 * black-hole palette. The project title and facts stay as real HTML above it.
 */
export function ProjectCover({ slug }: { slug: string }) {
  if (slug === "metasociety") return <MetaSocietyArt />;
  if (slug === "smart-surveillance") return <SurveillanceArt />;
  if (slug === "ieee-college-website") return <IeeeArt />;
  return <GenericArt />;
}

function Base({ id }: { id: string }) {
  return (
    <>
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1b100a" />
          <stop offset="0.5" stopColor="#0d0806" />
          <stop offset="1" stopColor="#050403" />
        </linearGradient>
        <radialGradient id={`${id}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#E8A15C" stopOpacity="0.34" />
          <stop offset="0.55" stopColor="#8F5736" stopOpacity="0.14" />
          <stop offset="1" stopColor="#8F5736" stopOpacity="0" />
        </radialGradient>
        <pattern id={`${id}-grid`} width="38" height="38" patternUnits="userSpaceOnUse">
          <path d="M38 0H0V38" fill="none" stroke="#EDE6E0" strokeOpacity="0.045" />
        </pattern>
      </defs>
      <rect width="1000" height="560" fill={`url(#${id}-bg)`} />
      <rect width="1000" height="560" fill={`url(#${id}-grid)`} />
    </>
  );
}

function MetaSocietyArt() {
  const dots: { x: number; y: number; o: number }[] = [];
  for (let row = 0; row < 10; row += 1) {
    for (let col = 0; col < 16; col += 1) {
      const seed = (row * 7 + col * 13 + row * col) % 9;
      dots.push({
        x: 62 + col * 26,
        y: 52 + row * 24,
        o: 0.12 + (seed / 9) * 0.45,
      });
    }
  }
  const nodes = [
    [700, 168, 20],
    [826, 118, 11],
    [880, 208, 13],
    [808, 286, 10],
    [684, 300, 12],
    [606, 236, 10],
    [756, 78, 9],
    [916, 126, 8],
    [930, 288, 9],
    [634, 122, 8],
    [552, 158, 7],
  ] as const;
  return (
    <svg
      className="cover-svg"
      viewBox="0 0 1000 560"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <Base id="ms" />
      <circle cx="712" cy="188" r="300" fill="url(#ms-glow)" />

      {/* simulated population grid */}
      <g>
        {dots.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={1.7 + (i % 3) * 0.35} fill="#EDE6E0" opacity={d.o} />
        ))}
      </g>
      <path
        d="M62 330 C 190 250, 300 380, 470 268 S 690 250, 730 180"
        fill="none"
        stroke="#E8A15C"
        strokeOpacity="0.35"
        strokeWidth="1.2"
        strokeDasharray="2 7"
      />

      {/* policy network */}
      <g stroke="#E8A15C" strokeOpacity="0.42" strokeWidth="1.1" fill="none">
        <path d="M553 158 L634 122 L700 168 L756 78" />
        <path d="M634 122 L606 236 L684 300 L808 286 L700 168" />
        <path d="M700 168 L826 118 L880 208 L808 286" />
        <path d="M756 78 L826 118" />
        <path d="M880 208 L916 126" />
        <path d="M880 208 L930 288 L808 286" />
        <path d="M606 236 L552 158" />
      </g>
      <g fill="none" stroke="#E8A15C" strokeOpacity="0.24">
        <circle cx="700" cy="168" r="86" strokeDasharray="3 9" />
        <circle cx="700" cy="168" r="128" />
      </g>
      {nodes.map(([cx, cy, r], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={r + 7} fill="#E8A15C" opacity={i === 0 ? 0.16 : 0.08} />
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill={i === 0 ? "#E8A15C" : "#0b0705"}
            stroke="#E8A15C"
            strokeOpacity={i === 0 ? 1 : 0.75}
            strokeWidth="1.4"
          />
          {i === 0 && <circle cx={cx} cy={cy} r="5" fill="#FFF3E2" />}
        </g>
      ))}

      {/* small bar chart of policy outcomes */}
      <g fill="#E8A15C">
        <rect x="64" y="326" width="16" height="34" rx="3" opacity="0.3" />
        <rect x="88" y="304" width="16" height="56" rx="3" opacity="0.42" />
        <rect x="112" y="318" width="16" height="42" rx="3" opacity="0.34" />
        <rect x="136" y="284" width="16" height="76" rx="3" opacity="0.58" />
        <rect x="160" y="298" width="16" height="62" rx="3" opacity="0.46" />
      </g>
      <line x1="56" y1="364" x2="196" y2="364" stroke="#EDE6E0" strokeOpacity="0.18" />
    </svg>
  );
}

function SurveillanceArt() {
  return (
    <svg
      className="cover-svg"
      viewBox="0 0 1000 560"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <Base id="sv" />
      <circle cx="520" cy="190" r="300" fill="url(#sv-glow)" />

      {/* camera view floor grid */}
      <g stroke="#E8A15C" strokeOpacity="0.16" fill="none">
        {[0, 1, 2, 3, 4].map((i) => (
          <path key={`h${i}`} d={`M40 ${210 + i * 34} H960`} opacity={0.8 - i * 0.13} />
        ))}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <path key={`v${i}`} d={`M${500 + (i - 3) * 130} 330 L${500 + (i - 3) * 230} 80`} opacity="0.55" />
        ))}
      </g>

      {/* viewfinder corners */}
      <g stroke="#EDE6E0" strokeOpacity="0.36" strokeWidth="2" fill="none">
        <path d="M76 116 V70 H122" />
        <path d="M924 116 V70 H878" />
        <path d="M76 252 V298 H122" />
        <path d="M924 252 V298 H878" />
      </g>

      {/* person pose skeleton */}
      <g>
        <circle cx="520" cy="128" r="30" fill="#E8A15C" fillOpacity="0.1" stroke="#E8A15C" strokeWidth="1.8" />
        <g stroke="#EDE6E0" strokeOpacity="0.85" strokeWidth="2" strokeLinecap="round" fill="none">
          <path d="M520 160 L520 236" />
          <path d="M520 180 L468 212 L450 252" />
          <path d="M520 180 L574 150 L612 166" />
          <path d="M520 236 L484 300 L476 350" />
          <path d="M520 236 L566 288 L596 330" />
        </g>
        <g fill="#E8A15C">
          {[
            [520, 160],
            [520, 180],
            [468, 212],
            [450, 252],
            [574, 150],
            [612, 166],
            [520, 236],
            [484, 300],
            [476, 350],
            [566, 288],
            [596, 330],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="4.6" stroke="#0b0705" strokeWidth="1.6" />
          ))}
        </g>
      </g>

      {/* detection boxes */}
      <g fill="none" stroke="#E8A15C" strokeWidth="2">
        <rect x="414" y="86" width="214" height="280" rx="6" strokeOpacity="0.9" />
        <path d="M414 118 V86 H446" strokeWidth="4" />
        <path d="M628 118 V86 H596" strokeWidth="4" />
        <path d="M414 334 V366 H446" strokeWidth="4" />
        <path d="M628 334 V366 H596" strokeWidth="4" />
        <rect x="700" y="194" width="112" height="96" rx="5" strokeOpacity="0.55" strokeDasharray="6 5" />
      </g>
      <rect x="414" y="72" width="58" height="15" rx="3" fill="#E8A15C" opacity="0.9" />
      <rect x="480" y="76" width="28" height="7" rx="3.5" fill="#EDE6E0" opacity="0.45" />

      {/* scan line */}
      <rect x="78" y="212" width="844" height="2" fill="#FFF3E2" opacity="0.3" />
      <rect x="78" y="204" width="844" height="18" fill="url(#sv-scan)" opacity="0.5" />
      <defs>
        <linearGradient id="sv-scan" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E8A15C" stopOpacity="0" />
          <stop offset="1" stopColor="#E8A15C" stopOpacity="0.4" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function IeeeArt() {
  return (
    <svg
      className="cover-svg"
      viewBox="0 0 1000 560"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <Base id="ie" />
      <circle cx="250" cy="120" r="330" fill="url(#ie-glow)" />

      {/* browser frame */}
      <rect x="120" y="44" width="760" height="300" rx="14" fill="#0a0705" fillOpacity="0.72" stroke="#EDE6E0" strokeOpacity="0.24" />
      <line x1="120" y1="82" x2="880" y2="82" stroke="#EDE6E0" strokeOpacity="0.16" />
      <g fill="#EDE6E0" fillOpacity="0.3">
        <circle cx="148" cy="63" r="4.6" />
        <circle cx="166" cy="63" r="4.6" />
        <circle cx="184" cy="63" r="4.6" />
      </g>
      <rect x="372" y="55" width="256" height="16" rx="8" fill="#EDE6E0" fillOpacity="0.09" />
      <circle cx="392" cy="63" r="3.4" fill="#E8A15C" fillOpacity="0.8" />

      {/* masthead */}
      <text
        x="156"
        y="160"
        fill="none"
        stroke="#E8A15C"
        strokeWidth="1.4"
        strokeOpacity="0.92"
        fontSize="62"
        fontWeight="700"
        letterSpacing="4"
      >
        IEEE
      </text>
      <rect x="158" y="180" width="150" height="7" rx="3.5" fill="#EDE6E0" fillOpacity="0.34" />
      <rect x="158" y="196" width="102" height="7" rx="3.5" fill="#EDE6E0" fillOpacity="0.2" />
      <rect x="158" y="234" width="146" height="34" rx="5" fill="#E8A15C" fillOpacity="0.86" />
      <rect x="176" y="248" width="66" height="6" rx="3" fill="#1a0f0a" fillOpacity="0.8" />
      <rect x="252" y="248" width="30" height="6" rx="3" fill="#1a0f0a" fillOpacity="0.5" />

      {/* event cards */}
      <g>
        {[
          [356, 104],
          [520, 104],
          [684, 104],
        ].map(([x, y], i) => (
          <g key={i}>
            <rect x={x} y={y} width="146" height="92" rx="8" fill="#EDE6E0" fillOpacity="0.055" stroke="#EDE6E0" strokeOpacity="0.16" />
            <rect x={x + 12} y={y + 12} width="122" height="36" rx="5" fill="#E8A15C" fillOpacity={0.26 + i * 0.14} />
            <rect x={x + 12} y={y + 60} width="84" height="6" rx="3" fill="#EDE6E0" fillOpacity="0.4" />
            <rect x={x + 12} y={y + 73} width="58" height="5" rx="2.5" fill="#EDE6E0" fillOpacity="0.2" />
          </g>
        ))}
      </g>
      <g>
        <rect x="356" y="214" width="310" height="100" rx="8" fill="#EDE6E0" fillOpacity="0.05" stroke="#EDE6E0" strokeOpacity="0.15" />
        <rect x="372" y="230" width="128" height="68" rx="5" fill="#8F5736" fillOpacity="0.55" />
        <rect x="516" y="236" width="120" height="8" rx="4" fill="#EDE6E0" fillOpacity="0.38" />
        <rect x="516" y="254" width="132" height="6" rx="3" fill="#EDE6E0" fillOpacity="0.2" />
        <rect x="516" y="268" width="96" height="6" rx="3" fill="#EDE6E0" fillOpacity="0.2" />
        <rect x="516" y="286" width="52" height="12" rx="6" fill="#E8A15C" fillOpacity="0.8" />
      </g>
      <g>
        <rect x="684" y="214" width="146" height="100" rx="8" fill="#EDE6E0" fillOpacity="0.05" stroke="#EDE6E0" strokeOpacity="0.15" />
        <rect x="700" y="230" width="70" height="8" rx="4" fill="#E8A15C" fillOpacity="0.75" />
        {[252, 268, 284].map((y, i) => (
          <g key={i}>
            <circle cx="706" cy={y} r="3.4" fill="#E8A15C" fillOpacity="0.7" />
            <rect x="718" y={y - 3} width={92 - i * 14} height="6" rx="3" fill="#EDE6E0" fillOpacity="0.26" />
          </g>
        ))}
      </g>
      <line x1="120" y1="300" x2="880" y2="300" stroke="#EDE6E0" strokeOpacity="0.1" />
    </svg>
  );
}

function GenericArt() {
  return (
    <svg
      className="cover-svg"
      viewBox="0 0 1000 560"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <Base id="gen" />
      <circle cx="780" cy="140" r="320" fill="url(#gen-glow)" />
      <g fill="none" stroke="#E8A15C" strokeOpacity="0.5">
        <circle cx="780" cy="150" r="110" />
        <circle cx="780" cy="150" r="160" strokeOpacity="0.25" strokeDasharray="4 10" />
      </g>
      <g fill="#EDE6E0" fillOpacity="0.35">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <rect key={i} x={90 + i * 34} y={270 - (i % 3) * 26} width="10" height={70 + (i % 3) * 26} rx="3" />
        ))}
      </g>
    </svg>
  );
}
