// SVG furniture components for the room canvas.
// Each item: { id, label, category, defaultWidth, defaultHeight, Component }
// Component renders a self-contained SVG.

const FurnitureItem = ({ d, fill, stroke = 'none', sw = 0, ...props }) => (
  <path d={d} fill={fill} stroke={stroke} strokeWidth={sw} {...props}/>
);

export function Couch() {
  return (
    <svg viewBox="0 0 160 80" width="160" height="80">
      <rect x="0"   y="20" width="160" height="55" rx="10" fill="#2A2A30"/>
      <rect x="0"   y="20" width="20"  height="55" rx="8"  fill="#222228"/>
      <rect x="140" y="20" width="20"  height="55" rx="8"  fill="#222228"/>
      <rect x="20"  y="35" width="53"  height="40" rx="6"  fill="#333340"/>
      <rect x="87"  y="35" width="53"  height="40" rx="6"  fill="#333340"/>
      <rect x="20"  y="20" width="120" height="20" rx="6"  fill="#1E1E24"/>
      <rect x="10"  y="72" width="20"  height="8"  rx="3"  fill="#1A1A20"/>
      <rect x="130" y="72" width="20"  height="8"  rx="3"  fill="#1A1A20"/>
    </svg>
  );
}

export function Armchair() {
  return (
    <svg viewBox="0 0 90 80" width="90" height="80">
      <rect x="0"  y="22" width="90" height="50" rx="10" fill="#2A2A30"/>
      <rect x="0"  y="22" width="16" height="50" rx="8"  fill="#222228"/>
      <rect x="74" y="22" width="16" height="50" rx="8"  fill="#222228"/>
      <rect x="16" y="36" width="58" height="36" rx="6"  fill="#333340"/>
      <rect x="16" y="22" width="58" height="18" rx="6"  fill="#1E1E24"/>
      <rect x="8"  y="69" width="14" height="7"  rx="3"  fill="#1A1A20"/>
      <rect x="68" y="69" width="14" height="7"  rx="3"  fill="#1A1A20"/>
    </svg>
  );
}

export function DJBooth() {
  return (
    <svg viewBox="0 0 200 100" width="200" height="100">
      <rect x="10" y="40" width="180" height="55" rx="8" fill="#1A1A1F"/>
      <rect x="10" y="35" width="180" height="12" rx="4" fill="#C8FF00" opacity="0.9"/>
      <rect x="20" y="48" width="70" height="40" rx="6" fill="#222228"/>
      <circle cx="55" cy="68" r="20" fill="#1A1A1F"/>
      <circle cx="55" cy="68" r="16" fill="#2A2A30"/>
      <circle cx="55" cy="68" r="4"  fill="#C8FF00"/>
      <rect x="100" y="48" width="80" height="40" rx="6" fill="#222228"/>
      {[0,1,2,3].map(i => <rect key={i} x={108+i*18} y="55" width="12" height="12" rx="3" fill="#333340"/>)}
      {[0,1,2,3,4,5].map(i => <rect key={i} x={108} y={72+i*2} width={72} height="1" rx="0.5" fill="#444"/>)}
      <rect x="0" y="0" width="200" height="40" rx="6" fill="#111114"/>
      <rect x="20" y="8" width="160" height="24" rx="4" fill="#0A0A0D"/>
      <rect x="25" y="12" width="150" height="16" rx="3" fill="#111"/>
      {[0,1,2].map(i => <circle key={i} cx={35+i*12} cy="20" r="4" fill="#C8FF00" opacity={0.3+i*0.3}/>)}
    </svg>
  );
}

export function SpeakerLarge() {
  return (
    <svg viewBox="0 0 70 110" width="70" height="110">
      <rect x="5" y="5" width="60" height="100" rx="8" fill="#1A1A1F"/>
      <rect x="8" y="8" width="54" height="94"  rx="6" fill="#222228"/>
      <circle cx="35" cy="35" r="20" fill="#1A1A1F"/>
      <circle cx="35" cy="35" r="16" fill="#2A2A30"/>
      <circle cx="35" cy="35" r="8"  fill="#333340"/>
      <circle cx="35" cy="35" r="3"  fill="#C8FF00" opacity="0.8"/>
      <rect x="20" y="62" width="30" height="2" rx="1" fill="#333"/>
      <rect x="25" y="66" width="20" height="18" rx="3" fill="#1A1A1F"/>
      <ellipse cx="35" cy="75" rx="8" ry="6" fill="#2A2A30"/>
      <circle cx="35" cy="75" r="3" fill="#333340"/>
      <rect x="20" y="95" width="30" height="6" rx="3" fill="#111"/>
    </svg>
  );
}

export function SpeakerSmall() {
  return (
    <svg viewBox="0 0 50 70" width="50" height="70">
      <rect x="3" y="3" width="44" height="64" rx="7" fill="#1A1A1F"/>
      <rect x="6" y="6" width="38" height="58" rx="5" fill="#222228"/>
      <circle cx="25" cy="26" r="14" fill="#1A1A1F"/>
      <circle cx="25" cy="26" r="10" fill="#2A2A30"/>
      <circle cx="25" cy="26" r="4"  fill="#C8FF00" opacity="0.7"/>
      <ellipse cx="25" cy="50" rx="7" ry="5" fill="#1A1A1F"/>
      <circle cx="25" cy="50" r="2.5" fill="#2A2A30"/>
    </svg>
  );
}

export function VinylPlayer() {
  return (
    <svg viewBox="0 0 100 70" width="100" height="70">
      <rect x="5" y="10" width="90" height="55" rx="6" fill="#1A1A1F"/>
      <rect x="10" y="14" width="50" height="47" rx="4" fill="#111"/>
      <circle cx="35" cy="38" r="20" fill="#0A0A0D"/>
      <circle cx="35" cy="38" r="16" fill="#111"/>
      {[8,11,14,17].map(r => <circle key={r} cx="35" cy="38" r={r} stroke="#222" strokeWidth="1" fill="none"/>)}
      <circle cx="35" cy="38" r="4" fill="#C8FF00" opacity="0.9"/>
      <line x1="55" y1="18" x2="82" y2="28" stroke="#AAA" strokeWidth="2.5" strokeLinecap="round"/>
      <circle cx="82" cy="24" r="5" fill="#888"/>
      <rect x="68" y="44" width="18" height="12" rx="3" fill="#1E1E24"/>
      {[0,1,2].map(i => <rect key={i} x={70} y={46+i*3} width={14} height="1.5" rx="0.5" fill="#333"/>)}
    </svg>
  );
}

export function MixingBoard() {
  return (
    <svg viewBox="0 0 160 80" width="160" height="80">
      <rect x="0" y="10" width="160" height="65" rx="8" fill="#1A1A1F"/>
      <rect x="8" y="16" width="144" height="53" rx="5" fill="#111"/>
      {[0,1,2,3,4,5,6,7].map(i => (
        <g key={i}>
          <rect x={12+i*18} y="20" width="10" height="30" rx="3" fill="#1E1E24"/>
          <rect x={14+i*18} y={30+Math.sin(i)*8} width="6" height="8" rx="2" fill="#C8FF00" opacity="0.7"/>
          <circle cx={17+i*18} cy="56" r="4" fill="#2A2A30"/>
          <circle cx={17+i*18} cy="56" r="2" fill={i%3===0 ? '#C8FF00' : '#333'}/>
        </g>
      ))}
    </svg>
  );
}

export function FloorLamp() {
  return (
    <svg viewBox="0 0 40 120" width="40" height="120">
      <ellipse cx="20" cy="116" rx="16" ry="5" fill="#1A1A1F"/>
      <rect x="18" y="30" width="4" height="88" rx="2" fill="#888"/>
      <path d="M4 30 Q20 10 36 30 Z" fill="#C8A800" opacity="0.9"/>
      <circle cx="20" cy="28" r="4" fill="#FFFDE0" opacity="0.9"/>
      <ellipse cx="20" cy="20" rx="18" ry="4" fill="#C8A800" opacity="0.3"/>
    </svg>
  );
}

export function NeonSign() {
  return (
    <svg viewBox="0 0 120 50" width="120" height="50">
      <rect x="0" y="0" width="120" height="50" rx="6" fill="#0A0A0D" opacity="0.8"/>
      <text x="60" y="34" textAnchor="middle" fontFamily="Space Grotesk, sans-serif" fontSize="22" fontWeight="700" fill="#C8FF00" filter="url(#glow)">SOUND</text>
      <defs>
        <filter id="glow">
          <feGaussianBlur stdDeviation="2" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
    </svg>
  );
}

export function DiscoBall() {
  return (
    <svg viewBox="0 0 60 80" width="60" height="80">
      <line x1="30" y1="0" x2="30" y2="20" stroke="#888" strokeWidth="2"/>
      <circle cx="30" cy="44" r="24" fill="#888"/>
      {[-3,-1,1,3].map(row =>
        [-3,-1,1,3].map(col => (
          <rect
            key={`${row}-${col}`}
            x={30 + col*10 - 4}
            y={44 + row*10 - 4}
            width="7" height="7" rx="1"
            fill="white" opacity="0.6"
            transform={`rotate(${row*col*10} 30 44)`}
          />
        ))
      )}
      <circle cx="30" cy="44" r="24" fill="none" stroke="#AAA" strokeWidth="1" opacity="0.5"/>
    </svg>
  );
}

export function PlantLarge() {
  return (
    <svg viewBox="0 0 60 100" width="60" height="100">
      <ellipse cx="30" cy="92" rx="18" ry="10" fill="#8B5E3C"/>
      <rect x="22" y="60" width="16" height="36" rx="5" fill="#8B5E3C"/>
      <ellipse cx="30" cy="62" rx="22" ry="28" fill="#2D6A2D"/>
      <ellipse cx="15" cy="55" rx="14" ry="18" fill="#268526" transform="rotate(-20 15 55)"/>
      <ellipse cx="45" cy="55" rx="14" ry="18" fill="#268526" transform="rotate(20 45 55)"/>
      <ellipse cx="30" cy="40" rx="12" ry="16" fill="#3A8A3A"/>
    </svg>
  );
}

export function PlantSmall() {
  return (
    <svg viewBox="0 0 40 60" width="40" height="60">
      <ellipse cx="20" cy="55" rx="12" ry="7" fill="#8B5E3C"/>
      <rect x="15" y="38" width="10" height="20" rx="4" fill="#8B5E3C"/>
      <ellipse cx="20" cy="40" rx="16" ry="18" fill="#2D6A2D"/>
      <ellipse cx="10" cy="36" rx="10" ry="12" fill="#268526" transform="rotate(-15 10 36)"/>
      <ellipse cx="30" cy="36" rx="10" ry="12" fill="#268526" transform="rotate(15 30 36)"/>
    </svg>
  );
}

export function CoffeTable() {
  return (
    <svg viewBox="0 0 130 50" width="130" height="50">
      <rect x="10" y="10" width="110" height="20" rx="6" fill="#6B4428"/>
      <rect x="5"  y="12" width="120" height="6"  rx="3" fill="#7A5030"/>
      <rect x="18" y="28" width="8"  height="18" rx="3" fill="#5A3820"/>
      <rect x="104" y="28" width="8" height="18" rx="3" fill="#5A3820"/>
    </svg>
  );
}

export function RecordCrateStack() {
  return (
    <svg viewBox="0 0 70 80" width="70" height="80">
      {[0,1,2].map(i => (
        <g key={i}>
          <rect x="5" y={10+i*22} width="60" height="20" rx="4" fill={['#2A2A30','#1E1E24','#222228'][i]}/>
          {[0,1,2,3,4].map(j => (
            <rect key={j} x={8+j*11} y={12+i*22} width="10" height="16" rx="2" fill={['#333','#2A2A30','#1E1E24'][i]} stroke="#444" strokeWidth="0.5"/>
          ))}
        </g>
      ))}
      <rect x="10" y="76" width="50" height="6" rx="2" fill="#1A1A1F"/>
    </svg>
  );
}

export function Bookshelf() {
  return (
    <svg viewBox="0 0 90 120" width="90" height="120">
      <rect x="2" y="2" width="86" height="116" rx="4" fill="#3A2810"/>
      {[0,1,2,3].map(shelf => (
        <g key={shelf}>
          <rect x="6" y={26+shelf*26} width="78" height="4" rx="1" fill="#2A1E0C"/>
          {[0,1,2,3,4,5,6].map((book, i) => (
            <rect
              key={i}
              x={8+i*11}
              y={6+shelf*26}
              width="9"
              height="22"
              rx="2"
              fill={['#C8001A','#3A7BD5','#C8A800','#2D6A2D','#8B3A8B','#C8601A','#888'][i]}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}

export function TVScreen() {
  return (
    <svg viewBox="0 0 140 100" width="140" height="100">
      <rect x="5" y="5" width="130" height="78" rx="8" fill="#111"/>
      <rect x="10" y="10" width="120" height="68" rx="5" fill="#0A2A4A"/>
      <rect x="15" y="15" width="110" height="58" rx="3" fill="#0D3A6A"/>
      <text x="70" y="50" textAnchor="middle" fontFamily="Space Grotesk" fontSize="14" fill="#C8FF00" opacity="0.5">SOUNDMUSIC</text>
      <rect x="55" y="83" width="30" height="12" rx="3" fill="#1A1A1F"/>
      <rect x="30" y="93" width="80" height="5" rx="2" fill="#222"/>
    </svg>
  );
}

export function ArcadeMachine() {
  return (
    <svg viewBox="0 0 80 140" width="80" height="140">
      <rect x="10" y="20" width="60" height="115" rx="6" fill="#1A1A1F"/>
      <rect x="14" y="24" width="52" height="111" rx="5" fill="#222228"/>
      <rect x="18" y="28" width="44" height="30" rx="4" fill="#0A2A4A"/>
      <rect x="20" y="30" width="40" height="26" rx="3" fill="#0D3A6A"/>
      <rect x="18" y="62" width="44" height="30" rx="4" fill="#1A1A1F"/>
      <circle cx="32" cy="80" r="10" fill="#111"/>
      <circle cx="32" cy="80" r="6" fill="#C8FF00" opacity="0.8"/>
      {[0,1,2,3].map(i => <circle key={i} cx={50+((i%2)*12)} cy={72+(Math.floor(i/2)*14)} r="5" fill={['#C8001A','#3A7BD5','#C8A800','#2D6A2D'][i]}/>)}
      <rect x="20" y="100" width="40" height="30" rx="3" fill="#1E1E24"/>
    </svg>
  );
}

export function BarStool() {
  return (
    <svg viewBox="0 0 40 80" width="40" height="80">
      <ellipse cx="20" cy="12" rx="18" ry="8" fill="#8B5E3C"/>
      <line x1="20" y1="20" x2="20" y2="70" stroke="#6B4428" strokeWidth="5" strokeLinecap="round"/>
      <ellipse cx="20" cy="70" rx="16" ry="5" fill="#5A3820"/>
      <line x1="8" y1="50" x2="32" y2="50" stroke="#6B4428" strokeWidth="3" strokeLinecap="round"/>
    </svg>
  );
}

export function Rug() {
  return (
    <svg viewBox="0 0 180 80" width="180" height="80">
      <ellipse cx="90" cy="40" rx="88" ry="38" fill="#C8001A" opacity="0.8"/>
      <ellipse cx="90" cy="40" rx="72" ry="30" fill="#A80015" opacity="0.7"/>
      <ellipse cx="90" cy="40" rx="56" ry="22" fill="#C8001A" opacity="0.5"/>
      <ellipse cx="90" cy="40" rx="36" ry="14" fill="#A80015" opacity="0.5"/>
      <ellipse cx="90" cy="40" rx="16" ry="6" fill="#C8A800" opacity="0.8"/>
    </svg>
  );
}

// ─── Catalog registry ─────────────────────────────────────────────────────────
export const FURNITURE_CATALOG = {
  Seating: [
    { id: 'couch',        label: 'Couch',         Component: Couch,       w: 160, h: 80  },
    { id: 'armchair',     label: 'Armchair',       Component: Armchair,    w: 90,  h: 80  },
    { id: 'bar_stool',    label: 'Bar Stool',      Component: BarStool,    w: 40,  h: 80  },
  ],
  Tables: [
    { id: 'coffee_table', label: 'Coffee Table',   Component: CoffeTable,  w: 130, h: 50  },
    { id: 'record_crate', label: 'Record Crates',  Component: RecordCrateStack, w: 70, h: 80 },
  ],
  Audio: [
    { id: 'dj_booth',     label: 'DJ Booth',       Component: DJBooth,     w: 200, h: 100 },
    { id: 'vinyl_player', label: 'Vinyl Player',   Component: VinylPlayer, w: 100, h: 70  },
    { id: 'mixing_board', label: 'Mixing Board',   Component: MixingBoard, w: 160, h: 80  },
    { id: 'speaker_large',label: 'Speaker',        Component: SpeakerLarge,w: 70,  h: 110 },
    { id: 'speaker_small',label: 'Monitor',        Component: SpeakerSmall,w: 50,  h: 70  },
  ],
  Lighting: [
    { id: 'floor_lamp',   label: 'Floor Lamp',     Component: FloorLamp,   w: 40,  h: 120 },
    { id: 'neon_sign',    label: 'Neon Sign',      Component: NeonSign,    w: 120, h: 50  },
    { id: 'disco_ball',   label: 'Disco Ball',     Component: DiscoBall,   w: 60,  h: 80  },
  ],
  Decor: [
    { id: 'plant_large',  label: 'Plant (Large)',  Component: PlantLarge,  w: 60,  h: 100 },
    { id: 'plant_small',  label: 'Plant (Small)',  Component: PlantSmall,  w: 40,  h: 60  },
    { id: 'bookshelf',    label: 'Bookshelf',      Component: Bookshelf,   w: 90,  h: 120 },
    { id: 'rug',          label: 'Rug',            Component: Rug,         w: 180, h: 80  },
  ],
  Tech: [
    { id: 'tv_screen',    label: 'TV Screen',      Component: TVScreen,    w: 140, h: 100 },
    { id: 'arcade',       label: 'Arcade Machine', Component: ArcadeMachine, w: 80, h: 140 },
  ],
};

// Flat lookup by id
export const FURNITURE_BY_ID = Object.values(FURNITURE_CATALOG)
  .flat()
  .reduce((acc, item) => { acc[item.id] = item; return acc; }, {});
