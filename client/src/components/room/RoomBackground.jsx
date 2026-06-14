// RoomBackground — illustrated SVG scene 1200×520px
// Floor line at y=395 (76% of 520).

function StudioBackground() {
  return (
    <svg viewBox="0 0 1200 520" width="1200" height="520" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
      <defs>
        {/* Brick pattern */}
        <pattern id="sb-brick" x="0" y="0" width="80" height="32" patternUnits="userSpaceOnUse">
          <rect width="80" height="32" fill="#1A1A1F"/>
          <rect x="0" y="0" width="76" height="14" rx="1" fill="#1E1E24" stroke="#161618" strokeWidth="0.5"/>
          <rect x="40" y="16" width="76" height="14" rx="1" fill="#1E1E24" stroke="#161618" strokeWidth="0.5"/>
          <rect x="-40" y="16" width="76" height="14" rx="1" fill="#1E1E24" stroke="#161618" strokeWidth="0.5"/>
        </pattern>
        {/* Pendant light glow */}
        <radialGradient id="sb-glow1" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFB347" stopOpacity="0.55"/>
          <stop offset="100%" stopColor="#FFB347" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id="sb-glow2" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFB347" stopOpacity="0.55"/>
          <stop offset="100%" stopColor="#FFB347" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id="sb-glow3" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFB347" stopOpacity="0.55"/>
          <stop offset="100%" stopColor="#FFB347" stopOpacity="0"/>
        </radialGradient>
        {/* Floor ambient glow */}
        <radialGradient id="sb-floor-glow1" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFB347" stopOpacity="0.18"/>
          <stop offset="100%" stopColor="#FFB347" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id="sb-floor-glow2" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFB347" stopOpacity="0.18"/>
          <stop offset="100%" stopColor="#FFB347" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id="sb-floor-glow3" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFB347" stopOpacity="0.18"/>
          <stop offset="100%" stopColor="#FFB347" stopOpacity="0"/>
        </radialGradient>
      </defs>

      {/* Back wall — brick pattern */}
      <rect x="0" y="0" width="1200" height="395" fill="url(#sb-brick)"/>

      {/* Ceiling bar */}
      <rect x="0" y="0" width="1200" height="18" fill="#111114"/>

      {/* Pendant cords */}
      <line x1="250" y1="0" x2="250" y2="60" stroke="#555" strokeWidth="2"/>
      <line x1="600" y1="0" x2="600" y2="60" stroke="#555" strokeWidth="2"/>
      <line x1="950" y1="0" x2="950" y2="60" stroke="#555" strokeWidth="2"/>

      {/* Pendant lights */}
      <circle cx="250" cy="68" r="14" fill="#C8902A"/>
      <circle cx="250" cy="68" r="10" fill="#FFD060"/>
      <circle cx="600" cy="68" r="14" fill="#C8902A"/>
      <circle cx="600" cy="68" r="10" fill="#FFD060"/>
      <circle cx="950" cy="68" r="14" fill="#C8902A"/>
      <circle cx="950" cy="68" r="10" fill="#FFD060"/>

      {/* Pendant glow halos */}
      <ellipse cx="250" cy="80" rx="80" ry="60" fill="url(#sb-glow1)"/>
      <ellipse cx="600" cy="80" rx="80" ry="60" fill="url(#sb-glow2)"/>
      <ellipse cx="950" cy="80" rx="80" ry="60" fill="url(#sb-glow3)"/>

      {/* Gold record frames left */}
      <rect x="60" y="120" width="90" height="110" rx="6" fill="#2A2520" stroke="#C8A800" strokeWidth="3"/>
      <ellipse cx="105" cy="175" rx="36" ry="36" fill="#1A1510" stroke="#C8A800" strokeWidth="2"/>
      <ellipse cx="105" cy="175" rx="20" ry="20" fill="#0D0D0F" stroke="#C8A800" strokeWidth="1"/>
      <ellipse cx="105" cy="175" rx="8" ry="8" fill="#C8A800" opacity="0.7"/>
      <circle cx="105" cy="175" r="3" fill="#1A1510"/>

      {/* Gold record frames right */}
      <rect x="1050" y="120" width="90" height="110" rx="6" fill="#2A2520" stroke="#C8A800" strokeWidth="3"/>
      <ellipse cx="1095" cy="175" rx="36" ry="36" fill="#1A1510" stroke="#C8A800" strokeWidth="2"/>
      <ellipse cx="1095" cy="175" rx="20" ry="20" fill="#0D0D0F" stroke="#C8A800" strokeWidth="1"/>
      <ellipse cx="1095" cy="175" rx="8" ry="8" fill="#C8A800" opacity="0.7"/>
      <circle cx="1095" cy="175" r="3" fill="#1A1510"/>

      {/* Floor — dark hardwood */}
      <rect x="0" y="395" width="1200" height="125" fill="#2A1F14"/>
      {/* Plank lines */}
      {[408,421,434,447,460,473,486,499].map((y, i) => (
        <line key={i} x1="0" y1={y} x2="1200" y2={y} stroke={i % 2 === 0 ? '#241A10' : '#2E2318'} strokeWidth="1.5"/>
      ))}
      {/* Wood grain lines */}
      {[100,250,400,600,750,900,1050,1150].map((x, i) => (
        <line key={i} x1={x} y1="395" x2={x + 60} y2="520" stroke="#241A10" strokeWidth="0.8" opacity="0.5"/>
      ))}

      {/* Floor ambient pools under pendant lights */}
      <ellipse cx="250" cy="400" rx="160" ry="28" fill="url(#sb-floor-glow1)"/>
      <ellipse cx="600" cy="400" rx="160" ry="28" fill="url(#sb-floor-glow2)"/>
      <ellipse cx="950" cy="400" rx="160" ry="28" fill="url(#sb-floor-glow3)"/>

      {/* Baseboard */}
      <rect x="0" y="388" width="1200" height="10" fill="#111114"/>
    </svg>
  );
}

function NeonBackground() {
  return (
    <svg viewBox="0 0 1200 520" width="1200" height="520" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
      <defs>
        <filter id="nb-glow-pink" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="nb-glow-cyan" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="nb-glow-yellow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <linearGradient id="nb-led" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#A020F0"/>
          <stop offset="50%" stopColor="#FF20C0"/>
          <stop offset="100%" stopColor="#A020F0"/>
        </linearGradient>
        <radialGradient id="nb-spot-pink" cx="50%" cy="0%" r="80%">
          <stop offset="0%" stopColor="#FF20C0" stopOpacity="0.3"/>
          <stop offset="100%" stopColor="#FF20C0" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id="nb-spot-cyan" cx="50%" cy="0%" r="80%">
          <stop offset="0%" stopColor="#20D0FF" stopOpacity="0.3"/>
          <stop offset="100%" stopColor="#20D0FF" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id="nb-spot-yellow" cx="50%" cy="0%" r="80%">
          <stop offset="0%" stopColor="#FFE020" stopOpacity="0.3"/>
          <stop offset="100%" stopColor="#FFE020" stopOpacity="0"/>
        </radialGradient>
      </defs>

      {/* Wall */}
      <rect x="0" y="0" width="1200" height="395" fill="#08000F"/>

      {/* Ceiling bar */}
      <rect x="0" y="0" width="1200" height="30" fill="#0C0015"/>
      {/* Spotlight bar mount */}
      <rect x="0" y="26" width="1200" height="8" fill="#111"/>

      {/* Spotlights — cones */}
      {/* Pink */}
      <polygon points="270,30 230,395 310,395" fill="url(#nb-spot-pink)" opacity="0.7"/>
      <rect x="252" y="16" width="36" height="18" rx="4" fill="#FF20C0" filter="url(#nb-glow-pink)"/>
      {/* Cyan */}
      <polygon points="600,30 560,395 640,395" fill="url(#nb-spot-cyan)" opacity="0.7"/>
      <rect x="582" y="16" width="36" height="18" rx="4" fill="#20D0FF" filter="url(#nb-glow-cyan)"/>
      {/* Yellow */}
      <polygon points="930,30 890,395 970,395" fill="url(#nb-spot-yellow)" opacity="0.7"/>
      <rect x="912" y="16" width="36" height="18" rx="4" fill="#FFE020" filter="url(#nb-glow-yellow)"/>

      {/* Neon music note shape — ♫ approximation */}
      <g filter="url(#nb-glow-pink)">
        <path d="M180 180 L180 260 M180 260 Q178 272 188 272 Q198 272 198 260 Q198 250 188 252" stroke="#FF20C0" strokeWidth="5" fill="none" strokeLinecap="round"/>
        <path d="M210 168 L210 248 M210 248 Q208 260 218 260 Q228 260 228 248 Q228 238 218 240" stroke="#FF20C0" strokeWidth="5" fill="none" strokeLinecap="round"/>
        <line x1="180" y1="180" x2="228" y2="168" stroke="#FF20C0" strokeWidth="5" strokeLinecap="round"/>
      </g>

      {/* LIVE lettering as neon rects */}
      <g filter="url(#nb-glow-cyan)" opacity="0.9">
        {/* L */}
        <rect x="480" y="160" width="7" height="60" rx="3" fill="#20D0FF"/>
        <rect x="480" y="213" width="30" height="7" rx="3" fill="#20D0FF"/>
        {/* I */}
        <rect x="524" y="160" width="7" height="60" rx="3" fill="#20D0FF"/>
        {/* V */}
        <polygon points="542,160 556,220 570,160" fill="none" stroke="#20D0FF" strokeWidth="7" strokeLinejoin="round"/>
        {/* E */}
        <rect x="584" y="160" width="7" height="60" rx="3" fill="#20D0FF"/>
        <rect x="584" y="160" width="30" height="7" rx="3" fill="#20D0FF"/>
        <rect x="584" y="188" width="22" height="7" rx="3" fill="#20D0FF"/>
        <rect x="584" y="213" width="30" height="7" rx="3" fill="#20D0FF"/>
      </g>

      {/* Lightning bolt neon */}
      <g filter="url(#nb-glow-yellow)">
        <polygon points="900,150 880,210 900,200 880,270 930,195 905,205 930,150" fill="#FFE020" opacity="0.9"/>
      </g>

      {/* Floor — tile grid */}
      <rect x="0" y="395" width="1200" height="125" fill="#0C0018"/>
      {/* Tile grid */}
      {[0,1,2,3,4,5,6,7].map(row => (
        [0,1,2,3,4,5,6,7,8,9,10].map(col => (
          <rect key={`${row}-${col}`} x={col * 120} y={395 + row * 16} width="120" height="16" fill="none" stroke="#1A0030" strokeWidth="0.8"/>
        ))
      ))}

      {/* LED baseboard strip */}
      <rect x="0" y="390" width="1200" height="6" fill="url(#nb-led)" opacity="0.7"/>
    </svg>
  );
}

function CrateBackground() {
  return (
    <svg viewBox="0 0 1200 520" width="1200" height="520" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
      <defs>
        <radialGradient id="cb-bulb-glow1" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFA020" stopOpacity="0.4"/>
          <stop offset="100%" stopColor="#FFA020" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id="cb-bulb-glow2" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFA020" stopOpacity="0.4"/>
          <stop offset="100%" stopColor="#FFA020" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id="cb-bulb-glow3" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFA020" stopOpacity="0.4"/>
          <stop offset="100%" stopColor="#FFA020" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id="cb-floor-glow1" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFA020" stopOpacity="0.15"/>
          <stop offset="100%" stopColor="#FFA020" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id="cb-floor-glow2" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFA020" stopOpacity="0.15"/>
          <stop offset="100%" stopColor="#FFA020" stopOpacity="0"/>
        </radialGradient>
        <radialGradient id="cb-floor-glow3" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFA020" stopOpacity="0.15"/>
          <stop offset="100%" stopColor="#FFA020" stopOpacity="0"/>
        </radialGradient>
      </defs>

      {/* Wall — warm wood panels */}
      <rect x="0" y="0" width="1200" height="395" fill="#3D2B1F"/>
      {/* Vertical wood panel lines */}
      {[200, 400, 600, 800, 1000].map((x, i) => (
        <line key={i} x1={x} y1="0" x2={x} y2="395" stroke="#2E1F14" strokeWidth="3"/>
      ))}
      {/* Subtle wood grain */}
      {[50,150,250,350,450,550,650,750,850,950,1050,1150].map((x, i) => (
        <path key={i} d={`M${x} 0 Q${x+10} 80 ${x-5} 160 Q${x+8} 260 ${x} 395`} stroke="#341E12" strokeWidth="0.8" fill="none" opacity="0.4"/>
      ))}

      {/* Ceiling — wooden beams */}
      <rect x="0" y="0" width="1200" height="12" fill="#2A1A10"/>
      <rect x="80" y="0" width="120" height="35" rx="5" fill="#2A1A10"/>
      <rect x="600" y="0" width="120" height="35" rx="5" fill="#2A1A10"/>

      {/* Edison bulb cords */}
      <line x1="200" y1="0" x2="200" y2="55" stroke="#8B6B4A" strokeWidth="2"/>
      <line x1="600" y1="0" x2="600" y2="55" stroke="#8B6B4A" strokeWidth="2"/>
      <line x1="1000" y1="0" x2="1000" y2="55" stroke="#8B6B4A" strokeWidth="2"/>

      {/* Edison bulb shapes */}
      <ellipse cx="200" cy="68" rx="12" ry="16" fill="#C8A050"/>
      <rect x="195" y="52" width="10" height="8" rx="2" fill="#8B6B4A"/>
      <ellipse cx="200" cy="68" rx="8" ry="10" fill="#FFD080" opacity="0.9"/>

      <ellipse cx="600" cy="68" rx="12" ry="16" fill="#C8A050"/>
      <rect x="595" y="52" width="10" height="8" rx="2" fill="#8B6B4A"/>
      <ellipse cx="600" cy="68" rx="8" ry="10" fill="#FFD080" opacity="0.9"/>

      <ellipse cx="1000" cy="68" rx="12" ry="16" fill="#C8A050"/>
      <rect x="995" y="52" width="10" height="8" rx="2" fill="#8B6B4A"/>
      <ellipse cx="1000" cy="68" rx="8" ry="10" fill="#FFD080" opacity="0.9"/>

      {/* Bulb glow halos */}
      <ellipse cx="200" cy="90" rx="90" ry="70" fill="url(#cb-bulb-glow1)"/>
      <ellipse cx="600" cy="90" rx="90" ry="70" fill="url(#cb-bulb-glow2)"/>
      <ellipse cx="1000" cy="90" rx="90" ry="70" fill="url(#cb-bulb-glow3)"/>

      {/* Vintage poster frames */}
      <rect x="100" y="140" width="110" height="150" rx="4" fill="#2A1A0E" stroke="#8B6B4A" strokeWidth="3"/>
      <rect x="108" y="148" width="94" height="134" rx="2" fill="#1A0E08"/>
      {/* Abstract content */}
      <rect x="112" y="152" width="86" height="50" rx="2" fill="#C83020"/>
      <rect x="112" y="206" width="86" height="35" rx="2" fill="#FFB020"/>
      <rect x="112" y="245" width="86" height="35" rx="2" fill="#2050A0"/>

      <rect x="990" y="140" width="110" height="150" rx="4" fill="#2A1A0E" stroke="#8B6B4A" strokeWidth="3"/>
      <rect x="998" y="148" width="94" height="134" rx="2" fill="#1A0E08"/>
      <rect x="1002" y="152" width="86" height="60" rx="2" fill="#204080"/>
      <rect x="1002" y="216" width="86" height="30" rx="2" fill="#C06020"/>
      <rect x="1002" y="250" width="86" height="30" rx="2" fill="#608020"/>

      {/* Chalkboard */}
      <rect x="530" y="110" width="140" height="100" rx="5" fill="#1A3020" stroke="#5A4030" strokeWidth="3"/>
      <rect x="536" y="116" width="128" height="88" rx="3" fill="#1E3824"/>
      {/* Chalk lines */}
      {[130,145,160,175,190].map((y, i) => (
        <line key={i} x1="544" y1={y} x2="656" y2={y} stroke="#FFFFFF" strokeWidth="1.2" opacity="0.3"/>
      ))}

      {/* Floor — worn oak */}
      <rect x="0" y="395" width="1200" height="125" fill="#4A3520"/>
      {/* Plank lines */}
      {[407,419,431,443,455,467,479,491,503,515].map((y, i) => (
        <line key={i} x1="0" y1={y} x2="1200" y2={y} stroke="#3A2812" strokeWidth="1.5"/>
      ))}
      {/* Nail dots at plank ends */}
      {[407,419,431,443,455,467,479,491,503,515].map((y, ri) => (
        [60,260,460,660,860,1060].map((x, ci) => (
          <circle key={`${ri}-${ci}`} cx={x} cy={y} r="2.5" fill="#2E1E0E"/>
        ))
      ))}

      {/* Floor ambient pools */}
      <ellipse cx="200" cy="400" rx="140" ry="22" fill="url(#cb-floor-glow1)"/>
      <ellipse cx="600" cy="400" rx="140" ry="22" fill="url(#cb-floor-glow2)"/>
      <ellipse cx="1000" cy="400" rx="140" ry="22" fill="url(#cb-floor-glow3)"/>

      {/* Baseboard */}
      <rect x="0" y="387" width="1200" height="10" fill="#2E1A0E"/>
    </svg>
  );
}

function CloudBackground() {
  return (
    <svg viewBox="0 0 1200 520" width="1200" height="520" xmlns="http://www.w3.org/2000/svg" style={{ display: 'block' }}>
      <defs>
        <linearGradient id="clb-wall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1A2535"/>
          <stop offset="100%" stopColor="#2D1B4E"/>
        </linearGradient>
        <radialGradient id="clb-floor-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8040C0" stopOpacity="0.25"/>
          <stop offset="100%" stopColor="#8040C0" stopOpacity="0"/>
        </radialGradient>
      </defs>

      {/* Wall gradient */}
      <rect x="0" y="0" width="1200" height="395" fill="url(#clb-wall)"/>

      {/* Stars */}
      {[
        [80,30,0.7],[160,55,0.5],[300,20,0.9],[450,45,0.6],[520,18,0.8],
        [680,38,0.5],[750,12,0.9],[840,50,0.4],[920,22,0.7],[1020,40,0.6],
        [1100,15,0.8],[130,80,0.5],[370,72,0.7],[600,65,0.4],[900,75,0.6],
      ].map(([x, y, op], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 2.5 : 1.8} fill="white" opacity={op}/>
      ))}

      {/* Soft clouds — overlapping ellipses */}
      {/* Cloud 1 */}
      <g opacity="0.15">
        <ellipse cx="150" cy="90" rx="80" ry="35" fill="white"/>
        <ellipse cx="110" cy="95" rx="55" ry="28" fill="white"/>
        <ellipse cx="190" cy="95" rx="55" ry="28" fill="white"/>
        <ellipse cx="150" cy="105" rx="85" ry="25" fill="white"/>
      </g>
      {/* Cloud 2 */}
      <g opacity="0.12">
        <ellipse cx="580" cy="75" rx="100" ry="40" fill="white"/>
        <ellipse cx="530" cy="82" rx="65" ry="32" fill="white"/>
        <ellipse cx="630" cy="82" rx="65" ry="32" fill="white"/>
        <ellipse cx="580" cy="95" rx="105" ry="28" fill="white"/>
      </g>
      {/* Cloud 3 */}
      <g opacity="0.14">
        <ellipse cx="1030" cy="85" rx="90" ry="38" fill="white"/>
        <ellipse cx="980" cy="92" rx="60" ry="30" fill="white"/>
        <ellipse cx="1080" cy="92" rx="60" ry="30" fill="white"/>
        <ellipse cx="1030" cy="102" rx="92" ry="26" fill="white"/>
      </g>

      {/* Floating music notes */}
      <text x="200" y="200" fontSize="32" fill="white" opacity="0.35" fontFamily="serif">♩</text>
      <text x="420" y="280" fontSize="28" fill="white" opacity="0.25" fontFamily="serif">♩</text>
      <text x="700" y="170" fontSize="36" fill="white" opacity="0.30" fontFamily="serif">♩</text>
      <text x="880" y="320" fontSize="30" fill="white" opacity="0.22" fontFamily="serif">♩</text>
      <text x="1050" y="240" fontSize="34" fill="white" opacity="0.28" fontFamily="serif">♩</text>

      {/* Floor — stage-like */}
      <rect x="0" y="395" width="1200" height="125" fill="#1E2840"/>
      {/* Subtle floor planks */}
      {[408,421,434,447,460,473,486,499,512].map((y, i) => (
        <line key={i} x1="0" y1={y} x2="1200" y2={y} stroke="#172030" strokeWidth="1"/>
      ))}

      {/* Lavender floor ambient glow */}
      <ellipse cx="600" cy="397" rx="700" ry="50" fill="url(#clb-floor-glow)"/>

      {/* Baseboard */}
      <rect x="0" y="388" width="1200" height="8" fill="#151E32"/>
    </svg>
  );
}

export default function RoomBackground({ theme }) {
  switch (theme) {
    case 'theme-studio': return <StudioBackground/>;
    case 'theme-neon':   return <NeonBackground/>;
    case 'theme-crate':  return <CrateBackground/>;
    case 'theme-cloud':  return <CloudBackground/>;
    default:             return <StudioBackground/>;
  }
}
