// The Graspr logo: a pencil dumbbell (the "skill gym"), pencil yellow.
// Ink parts use currentColor, so it follows the text colour around it.
// The same drawing is in client/public/favicon.svg and
// docs/logo-options/graspr-mark.svg; change all three together.
export default function LogoMark({ className, title }) {
  return (
    <svg
      className={className}
      viewBox="0 0 64 64"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <g transform="rotate(-35 32 32)">
      <rect x="4" y="28.0" width="6" height="8" rx="2.2" fill="#E9878A" stroke="currentColor" strokeWidth="2.2"/>
      <rect x="9.5" y="28.0" width="4.5" height="8" fill="#A8ADB6" stroke="currentColor" strokeWidth="2.2"/>
      <rect x="14" y="28.0" width="35" height="8" fill="#F4C430" stroke="currentColor" strokeWidth="2.2"/>
      <path d="M15 32 H48" stroke="#D9A514" strokeWidth="1.6"/>
      <path d="M49 28.0 L58 32 L49 36.0 Z" fill="#E4CB91" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round"/>
      <path d="M54.8 30.6 L58 32 L54.8 33.4 Z" fill="currentColor"/>
      <rect x="15" y="17.0" width="7.5" height="30" rx="3" fill="currentColor"/>
      <rect x="22.5" y="24.0" width="3" height="16" rx="3" fill="currentColor"/>
      <rect x="37.5" y="24.0" width="3" height="16" rx="3" fill="currentColor"/>
      <rect x="40.5" y="17.0" width="7.5" height="30" rx="3" fill="currentColor"/>
      </g>
    </svg>
  );
}
