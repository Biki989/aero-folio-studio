export default function StudyArt() {
  return (
    <svg className="as-study-art" viewBox="0 0 530 330" aria-hidden="true">
      <defs>
        <radialGradient id="as-glass-blue" cx="32%" cy="22%" r="82%">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".13" stopColor="#e4ffff" />
          <stop offset=".32" stopColor="#9fe4ff" />
          <stop offset=".56" stopColor="#3687af" />
          <stop offset=".66" stopColor="#bbf6fa" />
          <stop offset=".84" stopColor="#67d9ed" />
          <stop offset=".95" stopColor="#4589aa" />
          <stop offset="1" stopColor="#e4ffff" />
        </radialGradient>
        <linearGradient id="as-prism" x2=".9" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="#edfefb" /><stop offset=".35" stopColor="#8ce4db" />
          <stop offset=".6" stopColor="#378a9d" /><stop offset=".72" stopColor="#b8eaea" />
          <stop offset="1" stopColor="#6fbba0" />
        </linearGradient>
        <linearGradient id="as-ring" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="#efffff" /><stop offset=".16" stopColor="#b6eefa" />
          <stop offset=".3" stopColor="#437f9f" /><stop offset=".44" stopColor="#efffff" />
          <stop offset=".58" stopColor="#7fd0ea" /><stop offset=".74" stopColor="#5289b3" />
          <stop offset=".9" stopColor="#e8ffff" /><stop offset="1" stopColor="#87dbe8" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="#eaffff" strokeWidth="1.1" opacity=".9">
        <ellipse cx="260" cy="179" rx="218" ry="67" transform="rotate(-22 260 179)" />
        <ellipse cx="260" cy="179" rx="215" ry="73" transform="rotate(9 260 179)" strokeDasharray="3 8" />
      </g>
      <g transform="translate(289 94) rotate(-28)">
        <ellipse rx="53" ry="32" fill="none" stroke="url(#as-ring)" strokeWidth="19" />
        <path d="M-45,-9 Q-22,-35 22,-28" fill="none" stroke="#eaffff" strokeLinecap="round" strokeWidth="2.2" />
      </g>
      <g transform="translate(198 150) rotate(-15)" strokeWidth=".75" stroke="#e0fff6">
        <path d="M-64,-6 -35,-50 17,-61 62,-24 59,30 14,63 -42,48Z" fill="url(#as-prism)" />
        <path d="M-64,-6 -35,-50 -17,-19Z" fill="#aeefec" />
        <path d="M-35,-50 17,-61 -17,-19Z" fill="#e1fff9" />
        <path d="M17,-61 62,-24 21,-13 -17,-19Z" fill="#9cddd9" />
        <path d="M21,-13 62,-24 59,30 27,23Z" fill="#5ab1ba" />
        <path d="M-17,-19 21,-13 27,23 -12,38 -40,12Z" fill="url(#as-prism)" />
        <path d="M-64,-6 -40,12 -12,38 -42,48Z" fill="#8cd6d3" />
        <path d="M-12,38 27,23 14,63 -42,48Z" fill="#77b6bb" />
        <path d="M27,23 59,30 14,63Z" fill="#caf9ed" />
      </g>
      <circle cx="323" cy="195" r="43" fill="url(#as-glass-blue)" stroke="#e8ffff" />
      <g transform="translate(119 213) rotate(17)" fill="url(#as-prism)" stroke="#e1ffff" strokeWidth=".75">
        <path d="M0,-23 25,2 0,31 -25,2Z" />
        <path d="M0,-23 5,6 -25,2Z" fill="#c5eff1" /><path d="M5,6 25,2 0,31Z" fill="#509d9e" />
      </g>
      <circle cx="363" cy="124" r="13" fill="url(#as-glass-blue)" stroke="#e8ffff" />
      <g transform="translate(230 248) rotate(-15)" fill="url(#as-prism)" stroke="#e9ffff" strokeWidth=".75">
        <path d="M-20,-1 -11,-17 8,-18 21,-4 17,13 0,20 -17,12Z" />
        <path d="M-11,-17 8,-18 4,-8 -8,-5Z" fill="#dcfaf0" />
        <path d="M-8,-5 4,-8 11,3 2,12 -10,6Z" />
      </g>
    </svg>
  );
}
