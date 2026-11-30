/**
 * The room off the clock: a film poster and a moonlit window on the wall,
 * and below them the desk, as a lit still life: a monitor whose screen glows with code and
 * throws its light onto the desk, a ceramic mug of coffee, and a wooden
 * guitar leaning past the end of the desk. Solid materials with their own
 * shading, lit from the screen and from above.
 *
 * Three parts carry `data-part` (film, night, guitar) so About can light one
 * and let the rest fall back. The room around them keeps living on its own
 * (CSS, see "Off the clock, alive"): the lamp's glow breathes and dust drifts
 * up through it, the plant sways, clouds cross the moon, stars twinkle and
 * now and then one falls.
 */
export function DeskFigure() {
  return (
    <svg
      className="desk-figure"
      viewBox="0 0 720 570"
      role="img"
      aria-label="A room at night: a film poster and a moonlit window on the wall, a monitor showing code on the desk, a mug of coffee, and a guitar leaning against the desk"
      focusable="false"
    >
      <defs>
        <linearGradient id="df-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a5a33" />
          <stop offset="1" stopColor="#4a2a16" />
        </linearGradient>
        <linearGradient id="df-leg" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2a160c" />
          <stop offset="0.5" stopColor="#4a2a16" />
          <stop offset="1" stopColor="#2a160c" />
        </linearGradient>
        <radialGradient id="df-spill" cx="0.5" cy="0" r="0.8">
          <stop offset="0" stopColor="#ffe9c4" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffe9c4" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="df-bezel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a1a22" />
          <stop offset="1" stopColor="#1a0a0e" />
        </linearGradient>
        <radialGradient id="df-screen" cx="0.5" cy="0.3" r="0.9">
          <stop offset="0" stopColor="#2a1218" />
          <stop offset="1" stopColor="#0d0507" />
        </radialGradient>
        <linearGradient id="df-mug" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b9a07c" />
          <stop offset="0.35" stopColor="#f4e8d2" />
          <stop offset="0.7" stopColor="#e2d2b6" />
          <stop offset="1" stopColor="#9c8462" />
        </linearGradient>
        <radialGradient id="df-body" cx="0.4" cy="0.35" r="0.75">
          <stop offset="0" stopColor="#e0a25a" />
          <stop offset="0.6" stopColor="#a8622b" />
          <stop offset="1" stopColor="#5a2c10" />
        </radialGradient>
        <linearGradient id="df-neck" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2a140a" />
          <stop offset="0.5" stopColor="#4a2612" />
          <stop offset="1" stopColor="#2a140a" />
        </linearGradient>
        <linearGradient id="df-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0d79c" />
          <stop offset="1" stopColor="#8a6326" />
        </linearGradient>
        <radialGradient id="df-lampglow">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity="0.45" />
          <stop offset="0.45" stopColor="#ffcf8a" stopOpacity="0.12" />
          <stop offset="1" stopColor="#ffcf8a" stopOpacity="0" />
        </radialGradient>
        <clipPath id="df-glass">
          <rect x="516" y="38" width="170" height="152" rx="3" />
        </clipPath>
      </defs>

      {/* the floor line */}
      <rect x="0" y="547" width="720" height="1.5" fill="#5a2a1c" opacity="0.6" />

      {/* a standing lamp in the corner: its glow breathes, dust drifts up
          through the light */}
      <g className="df-lamp">
        <circle className="df-lamp-glow" cx="96" cy="300" r="150" fill="url(#df-lampglow)" />
        <ellipse cx="96" cy="548" rx="26" ry="5" fill="#2a140a" />
        <rect x="94" y="284" width="4" height="264" fill="url(#df-leg)" />
        <path d="M70 284h52l-10-40H80z" fill="#e8d5b5" />
        <path d="M70 284h52l-10-40H80z" fill="#ffcf8a" opacity="0.35" />
        <ellipse cx="96" cy="284" rx="26" ry="3" fill="#fff1d6" opacity="0.9" />
        <g className="df-motes" fill="#ffe2b0">
          <circle cx="80" cy="330" r="1.4" />
          <circle cx="110" cy="360" r="1.1" />
          <circle cx="92" cy="400" r="1.6" />
          <circle cx="122" cy="320" r="1" />
          <circle cx="70" cy="380" r="1.2" />
          <circle cx="104" cy="420" r="1.3" />
        </g>
      </g>


      {/* the wall: a film poster, and a window with the moon in it */}
      <g data-part="film">
        <rect x="26" y="40" width="128" height="178" rx="4" fill="url(#df-brass)" />
        <rect x="32" y="46" width="116" height="166" rx="2" fill="#2a0c14" />
        <path d="M90 60l38 104H52z" fill="#f3eadb" opacity="0.12" />
        <circle cx="90" cy="112" r="24" fill="none" stroke="#c9a45f" strokeWidth="3" />
        <circle cx="90" cy="112" r="5" fill="#c9a45f" />
        <g fill="#c9a45f">
          <circle cx="90" cy="98" r="4" />
          <circle cx="90" cy="126" r="4" />
          <circle cx="76" cy="112" r="4" />
          <circle cx="104" cy="112" r="4" />
        </g>
        <rect x="50" y="160" width="80" height="7" rx="3.5" fill="#f3eadb" opacity="0.85" />
        <rect x="62" y="174" width="56" height="4" rx="2" fill="#f3eadb" opacity="0.4" />
        <rect x="70" y="190" width="40" height="4" rx="2" fill="#c9a45f" opacity="0.7" />
      </g>
      <g data-part="night">
        <rect x="508" y="30" width="186" height="168" rx="6" fill="#3a1f12" />
        <rect x="516" y="38" width="170" height="152" rx="3" fill="#0c0610" />
        <circle cx="640" cy="82" r="26" fill="#f6ecd6" />
        <circle cx="640" cy="82" r="44" fill="#f6ecd6" opacity="0.08" />
        <circle cx="630" cy="76" r="4" fill="#e3d4b6" />
        <circle cx="648" cy="92" r="6" fill="#e3d4b6" />
        <g clipPath="url(#df-glass)">
          <g className="df-clouds" fill="#3a2230">
            <path d="M470 96c0-8 8-12 15-9 3-9 18-10 22 0 9-2 15 4 13 11h-50z" opacity="0.85" />
            <path d="M440 150c0-6 6-9 11-7 2-7 14-8 17 0 7-1 11 3 10 8h-38z" opacity="0.7" />
          </g>
          <path className="df-shoot" d="M560 54l38 18" stroke="#f6ecd6" strokeWidth="1.4" strokeLinecap="round" />
        </g>
        <g className="df-stars" fill="#f3eadb">
          <circle cx="540" cy="62" r="1.6" />
          <circle cx="566" cy="104" r="1.2" />
          <circle cx="552" cy="150" r="1.6" />
          <circle cx="600" cy="140" r="1.2" />
          <circle cx="672" cy="160" r="1.4" />
          <circle cx="586" cy="56" r="1" />
        </g>
        <rect x="598" y="38" width="5" height="152" fill="#3a1f12" />
        <rect x="516" y="111" width="170" height="5" fill="#3a1f12" />
        <rect x="500" y="196" width="202" height="8" rx="2" fill="#5a3418" />
      </g>

      <g transform="translate(150 0)">
      {/* the desk */}
      <g>
        <rect x="60" y="440" width="12" height="110" rx="2" fill="url(#df-leg)" />
        <rect x="336" y="440" width="12" height="110" rx="2" fill="url(#df-leg)" />
        <rect x="24" y="426" width="360" height="16" rx="3" fill="url(#df-wood)" />
        <rect x="24" y="426" width="360" height="2.5" rx="1" fill="#c48a55" opacity="0.7" />
        {/* the screen's light on the desktop */}
        <ellipse cx="196" cy="428" rx="170" ry="16" fill="url(#df-spill)" />
      </g>

      {/* a wall shelf: books, and a plant that sways */}
      <g>
        <rect x="70" y="104" width="250" height="6" rx="2" fill="url(#df-wood)" />
        <rect x="70" y="104" width="250" height="1.5" fill="#c48a55" opacity="0.6" />
        <rect x="86" y="70" width="12" height="34" rx="1.5" fill="#7a2436" />
        <rect x="99" y="76" width="10" height="28" rx="1.5" fill="#c9a45f" />
        <rect x="110" y="66" width="14" height="38" rx="1.5" fill="#e8d5b5" />
        <rect x="125" y="74" width="9" height="30" rx="1.5" fill="#4a1626" />
        <rect x="138" y="80" width="11" height="24" rx="1.5" fill="#9c6a3a" transform="rotate(14 143 104)" />
        <rect x="200" y="92" width="34" height="12" rx="2" fill="#3a1a22" />
        <rect x="204" y="84" width="28" height="8" rx="2" fill="#5a2a32" />
        <g transform="translate(286 104)">
          <path d="M-12 0h24l-3-16h-18z" fill="#b9a07c" />
          <g className="df-plant" fill="none" stroke="#6f8a52" strokeWidth="2.4" strokeLinecap="round">
            <path d="M0-16c-2-10-10-16-18-18" />
            <path d="M0-16c1-12 6-20 14-24" />
            <path d="M0-16c0-8-1-16 0-24" />
            <path d="M-2-14c-6 4-12 14-14 26" />
          </g>
        </g>
      </g>

      {/* the monitor: stand, bezel, and a screen of code */}
      <g>
        <path d="M186 332h20l8 78h-36z" fill="url(#df-leg)" />
        <rect x="64" y="144" width="264" height="194" rx="10" fill="url(#df-bezel)" />
        <rect x="74" y="154" width="244" height="170" rx="4" fill="url(#df-screen)" />
        {/* a faint glare across the glass */}
        <path d="M74 154h120l-60 170H74z" fill="#ffffff" opacity="0.035" />
        <circle cx="88" cy="166" r="3" fill="#e46a6a" opacity="0.8" />
        <circle cx="99" cy="166" r="3" fill="#e8c26a" opacity="0.8" />
        <circle cx="110" cy="166" r="3" fill="#7fc07a" opacity="0.8" />
        {/* code, set like code: indents, keywords in brass, strings in rose */}
        <g opacity="0.92" className="df-typing">
          <rect x="88" y="186" width="34" height="5" rx="2.5" fill="#c9a45f" />
          <rect x="128" y="186" width="58" height="5" rx="2.5" fill="#f3eadb" opacity="0.7" />
          <rect x="102" y="200" width="22" height="5" rx="2.5" fill="#c9a45f" />
          <rect x="130" y="200" width="74" height="5" rx="2.5" fill="#e79aa8" opacity="0.85" />
          <rect x="102" y="214" width="96" height="5" rx="2.5" fill="#f3eadb" opacity="0.55" />
          <rect x="116" y="228" width="44" height="5" rx="2.5" fill="#c9a45f" />
          <rect x="166" y="228" width="52" height="5" rx="2.5" fill="#f3eadb" opacity="0.6" />
          <rect x="116" y="242" width="70" height="5" rx="2.5" fill="#e79aa8" opacity="0.75" />
          <rect x="102" y="256" width="18" height="5" rx="2.5" fill="#f3eadb" opacity="0.5" />
          <rect x="88" y="270" width="26" height="5" rx="2.5" fill="#c9a45f" />
          <rect x="120" y="270" width="64" height="5" rx="2.5" fill="#f3eadb" opacity="0.6" />
          <rect x="102" y="284" width="80" height="5" rx="2.5" fill="#f3eadb" opacity="0.45" />
          <rect className="df-caret" x="188" y="284" width="3" height="10" fill="#f3eadb" />
        </g>
      </g>

      {/* the mug, in the screen's light */}
      <g data-part="night">
        <path d="M134 382c22 0 26 30 2 32" fill="none" stroke="#d9c7a6" strokeWidth="7" strokeLinecap="round" />
        <path d="M80 372h56v38c0 12-10 18-28 18s-28-6-28-18z" fill="url(#df-mug)" />
        <ellipse cx="108" cy="372" rx="28" ry="6" fill="#eadbbf" />
        <ellipse cx="108" cy="373" rx="23" ry="4.2" fill="#3b1d12" />
        <g className="df-steam" fill="none" stroke="#f3eadb" strokeWidth="2.2" strokeLinecap="round">
          <path d="M98 362c-7-10 7-15 0-26s7-15 0-26" />
          <path d="M108 362c-7-10 7-15 0-26s7-15 0-26" />
          <path d="M118 362c-7-10 7-15 0-26s7-15 0-26" />
        </g>
      </g>

      {/* the guitar, leaning past the end of the desk */}
      <g data-part="guitar" transform="rotate(-13 470 430)">
        <rect x="459" y="250" width="22" height="98" rx="3" fill="url(#df-neck)" />
        <g fill="#c9a45f" opacity="0.7">
          <rect x="459" y="268" width="22" height="1.6" />
          <rect x="459" y="290" width="22" height="1.6" />
          <rect x="459" y="312" width="22" height="1.6" />
          <rect x="459" y="332" width="22" height="1.6" />
        </g>
        <path d="M454 252h32l-3-34h-26z" fill="#2a140a" />
        <g fill="url(#df-brass)">
          <circle cx="452" cy="228" r="3.2" />
          <circle cx="451" cy="242" r="3.2" />
          <circle cx="489" cy="228" r="3.2" />
          <circle cx="490" cy="242" r="3.2" />
        </g>
        <path
          d="M470 340c30 0 44 16 44 36 0 20-18 28-18 38 0 12 30 22 30 50 0 26-26 42-56 42s-56-16-56-42c0-28 30-38 30-50 0-10-18-18-18-38 0-20 14-36 44-36z"
          fill="url(#df-body)"
        />
        <circle cx="470" cy="420" r="19" fill="none" stroke="url(#df-brass)" strokeWidth="3" />
        <circle cx="470" cy="420" r="15" fill="#1a0b05" />
        <rect x="448" y="468" width="44" height="7" rx="2" fill="#2a140a" />
        <g stroke="#f3eadb" strokeWidth="0.8" opacity="0.6">
          <path d="M464 250v222M468 250v222M472 250v222M476 250v222" />
        </g>
      </g>
      </g>
      {/* notes rising out of the guitar and drifting off across the room */}
      <g className="df-notes" fill="#e6cfae">
        <text x="618" y="420">♪</text>
        <text x="618" y="420">♫</text>
        <text x="618" y="420">♪</text>
        <text x="618" y="420">♬</text>
        <text x="618" y="420">♪</text>
        <text x="618" y="420">♫</text>
      </g>
    </svg>
  );
}
