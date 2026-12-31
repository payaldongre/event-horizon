/**
 * Lightweight SVG cover art shared by the game panel and the timeline.
 * Known slugs get a custom cover; unknown slugs get a generated orbit motif,
 * so adding a project needs no changes here.
 */
export function ProjectArt({
  slug,
  image,
}: {
  slug: string;
  image?: string;
}) {
  if (image) {
    // Project images are local files or remote URLs supplied in content/projects.ts.
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="project-art" src={image} alt="" loading="lazy" />;
  }

  if (slug === "metasociety") {
    return (
      <svg className="project-art" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" role="presentation" aria-hidden="true" focusable="false">
        <defs>
          <radialGradient id="ms-glow" cx="72%" cy="24%" r="70%">
            <stop offset="0" stopColor="#F2A65A" stopOpacity="0.55" />
            <stop offset="1" stopColor="#0B1020" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="200" height="200" fill="#0B1020" />
        <rect width="200" height="200" fill="url(#ms-glow)" />
        <g fill="#F6E9D5" fillOpacity="0.28">
          {Array.from({ length: 54 }).map((_, i) => (
            <circle key={i} cx={22 + ((i * 47) % 160)} cy={46 + ((i * 71) % 120)} r={i % 5 === 0 ? 1.7 : 1} />
          ))}
        </g>
        <g fill="none" stroke="#5E7391" strokeOpacity="0.75" strokeWidth="1.2">
          <path d="M32 150L62 118L94 132L118 92L148 108L170 70" />
          <path d="M62 118L72 78L102 66L118 92" />
          <path d="M94 132L128 148L148 108" />
          <path d="M72 78L44 58L102 66" />
        </g>
        <g fill="#0B1020" stroke="#F2A65A" strokeWidth="2">
          <circle cx="32" cy="150" r="4.5" />
          <circle cx="62" cy="118" r="5.5" />
          <circle cx="94" cy="132" r="4.5" />
          <circle cx="118" cy="92" r="6" />
          <circle cx="148" cy="108" r="4.5" />
          <circle cx="170" cy="70" r="5" />
          <circle cx="72" cy="78" r="4" />
          <circle cx="102" cy="66" r="4" />
          <circle cx="44" cy="58" r="3.5" />
          <circle cx="128" cy="148" r="3.5" />
        </g>
        <g fill="none" stroke="#4FD18B" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="5 5">
          <path d="M12 178C50 166 78 182 112 170S164 156 190 168" />
        </g>
        <circle cx="152" cy="40" r="17" fill="#D9B48A" />
        <path d="M123 46C142 34 166 34 184 40" fill="none" stroke="#F6E9D5" strokeOpacity="0.65" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }

  if (slug === "smart-surveillance") {
    return (
      <svg className="project-art" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" role="presentation" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="ss-sky" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#16233C" />
            <stop offset="1" stopColor="#0B1020" />
          </linearGradient>
        </defs>
        <rect width="200" height="200" fill="url(#ss-sky)" />
        <g stroke="#5E7391" strokeOpacity="0.22" strokeWidth="0.8">
          <path d="M0 40H200M0 80H200M0 120H200M0 160H200M40 0V200M80 0V200M120 0V200M160 0V200" />
        </g>
        <g fill="none" stroke="#F2A65A" strokeOpacity="0.82" strokeWidth="1.2" strokeDasharray="3 5">
          <path d="M0 160C34 140 64 148 92 126S150 96 200 112" />
        </g>
        <g>
          <rect x="58" y="42" width="86" height="118" rx="8" fill="#0B1020" fillOpacity="0.72" stroke="#4FD18B" strokeWidth="1.6" />
          <path d="M66 60V52H78M124 52H136V60M136 138V146H124M78 146H66V138" fill="none" stroke="#4FD18B" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="101" cy="80" r="10" fill="#F6E9D5" fillOpacity="0.92" />
          <path d="M101 92V116M101 100L84 112M101 100L118 110M101 116L88 140M101 116L116 140" fill="none" stroke="#D9B48A" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="74" y="124" width="62" height="30" rx="4" fill="none" stroke="#F2A65A" strokeWidth="1.4" />
          <path d="M74 132H88M126 146H136" stroke="#F2A65A" strokeWidth="1.4" />
          <circle cx="136" cy="52" r="8" fill="#F2A65A" />
          <circle cx="136" cy="52" r="14" fill="none" stroke="#F2A65A" strokeOpacity="0.35" strokeWidth="2" />
        </g>
        <g fill="#4FD18B">
          <rect x="18" y="176" width="42" height="4" rx="2" />
          <rect x="66" y="176" width="20" height="4" rx="2" fillOpacity="0.55" />
        </g>
      </svg>
    );
  }

  if (slug === "ieee-college-website") {
    return (
      <svg className="project-art" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" role="presentation" aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="ie-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#1A2A46" />
            <stop offset="1" stopColor="#0B1020" />
          </linearGradient>
        </defs>
        <rect width="200" height="200" fill="url(#ie-bg)" />
        <circle cx="160" cy="42" r="24" fill="#F2A65A" fillOpacity="0.2" />
        <circle cx="160" cy="42" r="13" fill="#F2A65A" />
        <g transform="translate(24 46)">
          <rect width="152" height="112" rx="10" fill="#F6E9D5" fillOpacity="0.07" stroke="#D9B48A" strokeOpacity="0.5" />
          <rect width="152" height="20" rx="10" fill="#F6E9D5" fillOpacity="0.08" />
          <circle cx="14" cy="10" r="3" fill="#F2A65A" />
          <circle cx="24" cy="10" r="3" fill="#D9B48A" fillOpacity="0.7" />
          <circle cx="34" cy="10" r="3" fill="#4FD18B" fillOpacity="0.8" />
          <rect x="14" y="32" width="58" height="7" rx="3.5" fill="#F6E9D5" fillOpacity="0.9" />
          <rect x="14" y="46" width="86" height="4" rx="2" fill="#5E7391" />
          <rect x="14" y="55" width="66" height="4" rx="2" fill="#5E7391" fillOpacity="0.7" />
          <rect x="14" y="72" width="36" height="24" rx="5" fill="#F2A65A" />
          <rect x="58" y="72" width="36" height="24" rx="5" fill="#5E7391" fillOpacity="0.45" />
          <rect x="102" y="72" width="36" height="24" rx="5" fill="#4FD18B" fillOpacity="0.35" />
          <circle cx="32" cy="84" r="4.5" fill="#0B1020" />
          <path d="M76 82H88M76 88H84M120 82H132M120 88H128" stroke="#F6E9D5" strokeWidth="1.6" strokeLinecap="round" />
        </g>
        <g fill="none" stroke="#5E7391" strokeOpacity="0.6" strokeWidth="1.2">
          <path d="M18 176H182" />
          <path d="M42 176V154L52 148V176M62 176V142L74 136V176" />
        </g>
        <g fill="#F6E9D5" fillOpacity="0.55">
          <circle cx="28" cy="28" r="1.2" />
          <circle cx="82" cy="22" r="1.4" />
          <circle cx="110" cy="34" r="1" />
          <circle cx="18" cy="112" r="1.3" />
        </g>
      </svg>
    );
  }

  // Generated fallback: a small ringed planet and a branch, unique per slug.
  const hash = Array.from(slug).reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) >>> 0, 7);
  const accent = ["#F2A65A", "#4FD18B", "#D9B48A", "#6FE7D2", "#F5B7D3"][hash % 5];
  const hx = 100 + (hash % 30) - 15;
  return (
    <svg className="project-art" viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" role="presentation" aria-hidden="true" focusable="false">
      <rect width="200" height="200" fill="#0B1020" />
      <circle cx="150" cy="44" r="30" fill={accent} fillOpacity="0.14" />
      <circle cx={hx} cy="84" r="34" fill="#D9B48A" />
      <ellipse cx={hx} cy="84" rx="62" ry="16" fill="none" stroke={accent} strokeWidth="3" transform={`rotate(-14 ${hx} 84)`} />
      <ellipse cx={hx} cy="84" rx="48" ry="11" fill="none" stroke="#F6E9D5" strokeOpacity="0.55" strokeWidth="1.3" transform={`rotate(-14 ${hx} 84)`} />
      <path d="M24 172C56 148 92 166 122 142S166 116 184 128" fill="none" stroke="#5E7391" strokeWidth="1.5" strokeDasharray="4 5" />
      <g fill={accent}>
        <circle cx="24" cy="172" r="5" />
        <circle cx="122" cy="142" r="4" />
        <circle cx="184" cy="128" r="4" />
      </g>
    </svg>
  );
}
