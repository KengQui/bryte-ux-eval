export function RobotWorking({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 8 200 142"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <g stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <g className="robot-head">
          <line x1="62" y1="20" x2="62" y2="32" />
          <circle cx="62" cy="16" r="5" fill="currentColor" />
          <rect x="40" y="34" width="44" height="30" rx="10" />
          <path d="M52 48 q5 -5 10 0" />
          <path d="M66 48 q5 -5 10 0" />
          <path d="M57 56 q5 4 10 0" />
          <rect x="34" y="44" width="8" height="14" rx="4" />
          <rect x="82" y="44" width="8" height="14" rx="4" />
        </g>

        <rect x="44" y="68" width="36" height="32" rx="6" />
        <rect x="52" y="76" width="10" height="10" rx="2" />
        <circle cx="70" cy="80" r="2" fill="currentColor" />

        <path d="M44 78 L34 84" />
        <rect x="28" y="82" width="10" height="14" rx="3" />
        <line x1="28" y1="86" x2="38" y2="86" />
        <line x1="28" y1="90" x2="38" y2="90" />
        <line x1="28" y1="93" x2="38" y2="93" />
        <path d="M30 96 L26 104" />
        <path d="M33 96 L33 104" />
        <path d="M36 96 L40 104" />

        <path d="M80 76 L90 70" />
        <rect x="88" y="60" width="10" height="14" rx="3" />
        <line x1="88" y1="64" x2="98" y2="64" />
        <line x1="88" y1="68" x2="98" y2="68" />
        <line x1="88" y1="71" x2="98" y2="71" />
        <path d="M90 60 L87 54" />
        <path d="M93 60 L93 52" />
        <path d="M96 60 L99 54" />
        <rect x="83" y="46" width="20" height="10" rx="2" fill="currentColor" opacity="0.4" />

        <rect x="46" y="102" width="14" height="18" rx="3" />
        <rect x="64" y="102" width="14" height="18" rx="3" />
        <path d="M46 120 L44 134 Q42 138 48 138 L58 138" />
        <path d="M78 120 L80 134 Q82 138 76 138 L66 138" />
      </g>

      <g stroke="currentColor" strokeWidth="2.5">
        <rect x="96" y="116" width="32" height="16" rx="1" fill="currentColor" opacity="0.3" />
        <rect x="130" y="116" width="22" height="16" rx="1" fill="currentColor" opacity="0.3" />
        <rect x="154" y="116" width="26" height="16" rx="1" fill="currentColor" opacity="0.3" />

        <rect x="106" y="100" width="32" height="16" rx="1" fill="currentColor" opacity="0.3" />
        <rect x="140" y="100" width="32" height="16" rx="1" fill="currentColor" opacity="0.3" />

        <rect x="96" y="84" width="22" height="16" rx="1" fill="currentColor" opacity="0.3" />
        <rect x="120" y="84" width="32" height="16" rx="1" fill="currentColor" opacity="0.3" />
        <rect x="154" y="84" width="22" height="16" rx="1" fill="currentColor" opacity="0.3" />

        <rect x="106" y="68" width="32" height="16" rx="1" fill="currentColor" opacity="0.3" />
        <rect x="140" y="68" width="32" height="16" rx="1" fill="currentColor" opacity="0.3" />
      </g>

      <rect
        className="falling-brick"
        x="118"
        y="52"
        width="28"
        height="16"
        rx="1"
        stroke="currentColor"
        strokeWidth="2.5"
        fill="currentColor"
        opacity="0.35"
      />

      <line x1="92" y1="132" x2="184" y2="132" stroke="currentColor" strokeWidth="3" />

      <g fill="currentColor" opacity="0.5">
        <path d="M20 38 l3 -3 l3 3 l-3 3z" />
        <path d="M180 50 l2 -2 l2 2 l-2 2z" />
      </g>

      <ellipse cx="90" cy="142" rx="55" ry="5" fill="currentColor" opacity="0.1" />
    </svg>
  );
}
