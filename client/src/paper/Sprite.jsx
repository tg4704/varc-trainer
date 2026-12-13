// The SVG sprite: icons, pen shapes and the printed spot art (MVP_PLAN.md
// §3.18 "Spot art"). Rendered once by PaperLayout; everything else draws
// from it with <use href="#id">. Converted from design/graspr-concept.html.
// Kept as width/height 0 rather than display:none, because a hidden sprite
// breaks the patterns, masks and filters the art uses.
const MULTIPLY = { mixBlendMode: "multiply" };

export default function Sprite() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
      <symbol id="i-scissors" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><circle cx="6" cy="6.5" r="3"/><circle cx="6" cy="17.5" r="3"/><path d="M8.5 8.2 21 15.6M8.5 15.8 21 8.4"/></g></symbol>
      <symbol id="i-ring" viewBox="0 0 100 64" preserveAspectRatio="none"><path pathLength="100" d="M71 8C41 0 8 9 5 30c-3 19 24 30 50 29 27-1 42-12 39-29C91 12 66 2 33 5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" vectorEffect="non-scaling-stroke"/></symbol>
      <filter id="rough" x="-8%" y="-8%" width="116%" height="116%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G"/></filter>
      <pattern id="ht-ink" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="2.5" cy="2.5" r="1.15" fill="#1A2131"/></pattern>
      <pattern id="ht-sepia" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="2.5" cy="2.5" r="1.2" fill="#3B291A"/></pattern>
      <pattern id="dots-ink" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="6" cy="6" r="1" fill="#1A2131"/></pattern>
      <mask id="m-watch" maskUnits="userSpaceOnUse" x="0" y="0" width="200" height="220"><circle cx="100" cy="128" r="67" fill="#fff"/><circle cx="84" cy="111" r="66" fill="#000"/></mask>
      <symbol id="art-watch" viewBox="0 0 200 220">
      <g fill="#DCEF5E" style={MULTIPLY}><circle cx="108" cy="135" r="71"/><rect x="85" y="31" width="46" height="15" rx="7"/></g>
      <rect x="25" y="55" width="150" height="150" fill="url(#ht-ink)" mask="url(#m-watch)" opacity=".55"/>
      <path d="M100 91A37 37 0 0 1 136.2 120.3" fill="none" stroke="#AE2329" strokeWidth="8" strokeLinecap="round" style={MULTIPLY}/>
      <g fill="none" stroke="#1A2131" strokeLinecap="round" strokeLinejoin="round" filter="url(#rough)">
      <circle cx="100" cy="128" r="70" strokeWidth="6"/>
      <circle cx="100" cy="128" r="60" strokeWidth="2"/>
      <rect x="91" y="40" width="18" height="18" rx="3" strokeWidth="5"/>
      <rect x="77" y="25" width="46" height="15" rx="6.5" strokeWidth="5"/>
      <path d="M149 79 160 68M155 61l12 12" strokeWidth="6"/>
      <path d="M100.0 72.0L100.0 84.0 M128.0 79.5L124.5 85.6 M148.5 100.0L142.4 103.5 M156.0 128.0L144.0 128.0 M148.5 156.0L142.4 152.5 M128.0 176.5L124.5 170.4 M100.0 184.0L100.0 172.0 M72.0 176.5L75.5 170.4 M51.5 156.0L57.6 152.5 M44.0 128.0L56.0 128.0 M51.5 100.0L57.6 103.5 M72.0 79.5L75.5 85.6" strokeWidth="3.6"/>
      <path d="M100 128L133.9 101.5" strokeWidth="5.5"/>
      </g>
      <circle cx="100" cy="128" r="7" fill="#1A2131"/>
      </symbol>
      <symbol id="art-lens" viewBox="0 0 230 200">
      <g transform="rotate(-7 86 104)">
      <rect x="20" y="50" width="132" height="100" rx="2" fill="#FFFDF7"/>
      <rect x="20" y="50" width="132" height="100" rx="2" fill="url(#dots-ink)" opacity=".5"/>
      <g fill="none" stroke="#23201B" strokeLinecap="round" filter="url(#rough)">
      <rect x="20" y="50" width="132" height="100" rx="2" strokeWidth="2.6" strokeDasharray="8 5"/>
      <path d="M36 72h74M36 86h90M36 100h58" strokeWidth="3.8" opacity=".5"/>
      <path d="M36 116h18v18H36zM60 116h18v18H60zM84 116h18v18H84zM108 116h18v18h-18z" strokeWidth="2.6"/>
      <path d="M39.5 125.5l4 4.5 8-10" stroke="#2342A0" strokeWidth="3"/>
      </g>
      </g>
      <circle cx="148" cy="99" r="40" fill="#DCEF5E" style={MULTIPLY}/>
      <g fill="none" strokeLinecap="round" filter="url(#rough)">
      <path d="M129 76h22v22h-22z" stroke="#23201B" strokeWidth="3.4" transform="rotate(-7 140 87)"/>
      <path d="M134.5 92.5 140 82l5.5 10.5M136.6 88.6h6.8" stroke="#23201B" strokeWidth="3" transform="rotate(-7 140 87)"/>
      <path d="M160 74c-16-8-36 0-37 13-1 14 19 21 33 15 13-6 13-21 1-27" stroke="#AE2329" strokeWidth="3.6"/>
      <circle cx="142" cy="92" r="42" stroke="#23201B" strokeWidth="7.5"/>
      <path d="M112 84a31 31 0 0 1 16-21" stroke="#fff" strokeWidth="4.5"/>
      <path d="M173 124 204 159" stroke="#23201B" strokeWidth="14"/>
      </g>
      <path d="M178 132 197 153" stroke="#DCEF5E" strokeWidth="3.6" strokeLinecap="round"/>
      </symbol>
      <symbol id="art-book" viewBox="0 0 240 196">
      <path d="M20 150v9c34-9 76-7 100 6 24-13 66-15 100-6v-9" fill="#EFE3C6" stroke="#3B291A" strokeWidth="3.6" strokeLinejoin="round"/>
      <g fill="#FFFBF0" stroke="#3B291A" strokeWidth="4.4" strokeLinejoin="round" filter="url(#rough)">
      <path d="M120 46C96 34 54 32 20 42V150c34-9 76-7 100 6z"/>
      <path d="M120 46c24-12 66-14 100-4V150c-34-9-76-7-100 6z"/>
      </g>
      <path d="M120 46C112 41 104 39 95 39V150c9 .5 17 2 25 6z" fill="url(#ht-sepia)" opacity=".42"/>
      <path d="M150 77Q178 70 207 76" stroke="#DCEF5E" strokeWidth="10" fill="none" style={MULTIPLY}/>
      <g fill="none" stroke="#3B291A" strokeWidth="3" strokeLinecap="round" opacity=".55" filter="url(#rough)">
      <path d="M33 64Q70 59 106 65 M33 76Q70 71 106 77 M33 88Q70 83 106 89 M33 100Q70 95 106 101 M33 112Q56 107 80 113 M33 124Q70 119 106 125 M33 136Q70 131 106 137"/>
      <path d="M148 65Q178 59 208 64 M148 77Q178 71 208 76 M148 89Q163 83 178 88 M148 101Q178 95 208 100 M148 113Q178 107 208 112 M148 125Q178 119 208 124 M148 137Q178 131 208 136"/>
      </g>
      <ellipse cx="62" cy="99" rx="17" ry="9.5" transform="rotate(-5 62 99)" fill="none" stroke="#5E5A53" strokeWidth="2.2"/>
      <path d="M127 43V186l6.5-7.5 6.5 7.5V43" fill="#6A2321" opacity=".92"/>
      </symbol>
      <symbol id="i-bolt" viewBox="0 0 24 24"><path d="M13.6 2 4.8 13.4h6.3L9.9 22l9.2-11.9h-6.4z"/></symbol>
      <symbol id="i-x" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"/></symbol>
      <symbol id="i-back" viewBox="0 0 24 24"><path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></symbol>
      <symbol id="i-lock" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></g></symbol>
      <symbol id="i-flame" viewBox="0 0 24 24"><path d="M12.2 2.8c.5 3 3.3 4.9 4.6 7.7 1.7 3.7-.3 9-5 9.8-4.4.8-7.7-2.3-7.7-6 0-2.5 1.3-4.1 2.7-5.4.2 1.6.8 2.8 2 3.4-.3-3.6 1.6-6.7 3.4-9.5Z"/></symbol>
      {/* a streak freeze: a snowflake drawn in pen */}
      <symbol id="i-snow" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round"><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.6 4.6 12 6.6l2.4-2M9.6 19.4l2.4-2 2.4 2"/></g></symbol>
      {/* a repaired day: a stitched patch */}
      <symbol id="i-patch" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><rect x="4.5" y="4.5" width="15" height="15" rx="2.5" transform="rotate(-8 12 12)"/><path d="M8 9.5l2 1.5M11 8.5l2 1.5M14 7.5l2 1.5M8 15l2 1.5M11 14l2 1.5M14 13l2 1.5"/></g></symbol>
      {/* the Sprint: its clock, a saved answer, a row to open, a link onward */}
      <symbol id="i-clock" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4.2l2.6 1.6M9.5 2.8h5"/></g></symbol>
      <symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.4 4.3L19 7.2" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></symbol>
      <symbol id="i-chev" viewBox="0 0 24 24"><path d="M6.5 9.5 12 15l5.5-5.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/></symbol>
      <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h13M13 6.5l5.5 5.5-5.5 5.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></symbol>
      </defs>
    </svg>
  );
}
