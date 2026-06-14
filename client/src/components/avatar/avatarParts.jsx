// Avatar SVG parts — viewBox "0 0 100 220"
// All parts render as SVG elements to be stacked inside AvatarRenderer.
// Coordinate reference:
//   Head: circle cx=50 cy=40 r=28
//   Neck: x=43 y=65 w=14 h=12
//   Torso: x=27 y=74 w=46 h=70 rx=10
//   L arm: x=8 y=74 w=20 h=52 rx=10  /  R arm: x=72 y=74 w=20 h=52 rx=10
//   L leg: x=29 y=148 w=18 h=56 rx=8  /  R leg: x=53 y=148 w=18 h=56 rx=8
//   Eye L: cx=37 cy=40  /  Eye R: cx=63 cy=40
//   Brow L: cx=37 cy=31  /  Brow R: cx=63 cy=31
//   Mouth: cx=50 cy=53

export const HAIR_COLORS = {
  black:        '#111111',
  dark_brown:   '#3B1F0A',
  brown:        '#6B3A2A',
  auburn:       '#8B3A1A',
  dirty_blonde: '#A07840',
  blonde:       '#C8A020',
  platinum:     '#E8E0D0',
  red:          '#C82010',
  copper:       '#B05010',
  grey:         '#888888',
  white:        '#E8E8E8',
  blue:         '#1040C0',
  pink:         '#E040A0',
  purple:       '#7020C0',
  green:        '#106030',
};
export const getHairColor = (hairColorKey) => HAIR_COLORS[hairColorKey] ?? HAIR_COLORS.black;

export const SKIN_TONES = {
  skin_1: '#FDDBB4',
  skin_2: '#E8B88A',
  skin_3: '#C68642',
  skin_4: '#8D5524',
  skin_5: '#6B3A2A',
  skin_6: '#3D1C02',
};

export const getSkinColor = (bodyBase) => SKIN_TONES[bodyBase] ?? SKIN_TONES.skin_3;

export const DEFAULT_AVATAR_CONFIG = {
  body_base: 'skin_3',
  hair_color: 'black',
  body_outfit: 'hoodie_black',
  legs: 'jeans_blue',
  shoes: 'sneakers_white',
  hair_back: 'long_straight_black',
  eyes: 'almond_brown',
  eyebrows: 'thick_arched',
  mouth: 'smile',
  hair_front: 'none',
  hat: 'none',
  accessory_face: 'none',
  accessory_hand: 'headphones',
};

// Layer render order — index 0 is drawn first (bottom)
export const LAYER_ORDER = [
  'hair_back', 'body_base', 'body_outfit', 'legs', 'shoes',
  'head', 'eyes', 'eyebrows', 'mouth',
  'hair_front', 'hat', 'accessory_face', 'accessory_hand',
];

// ─── Body Base (skin-colored torso + arms) ────────────────────────────────────
const bodyBase = (c) => (
  <g>
    <rect x="27" y="74" width="46" height="72" rx="10" fill={c}/>
    <rect x="8"  y="74" width="20" height="54" rx="10" fill={c}/>
    <rect x="72" y="74" width="20" height="54" rx="10" fill={c}/>
    <ellipse cx="18" cy="131" rx="10" ry="7" fill={c}/>
    <ellipse cx="82" cy="131" rx="10" ry="7" fill={c}/>
    <rect x="43" y="65" width="14" height="13" fill={c}/>
  </g>
);

// ─── Head (skin-colored face) ─────────────────────────────────────────────────
const headShape = (c) => (
  <g>
    <circle cx="50" cy="40" r="28" fill={c}/>
    <ellipse cx="22" cy="43" rx="4" ry="5" fill={c}/>
    <ellipse cx="78" cy="43" rx="4" ry="5" fill={c}/>
  </g>
);

// ─── Eyes ────────────────────────────────────────────────────────────────────
const eyePair = (irisColor, shapeProps = {}) => {
  const { rx = 7, ry = 5.5 } = shapeProps;
  return (
    <g>
      {[37, 63].map(cx => (
        <g key={cx}>
          <ellipse cx={cx} cy="40" rx={rx} ry={ry} fill="white"/>
          <circle cx={cx} cy="40" r="4" fill={irisColor}/>
          <circle cx={cx} cy="40" r="2" fill="#111"/>
          <circle cx={cx - 1.5} cy="38.5" r="1.2" fill="white"/>
        </g>
      ))}
      <path d="M30 37 Q37 34 44 37" stroke="#333" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
      <path d="M56 37 Q63 34 70 37" stroke="#333" strokeWidth="1.2" fill="none" strokeLinecap="round"/>
    </g>
  );
};

// ─── Parts Registry ───────────────────────────────────────────────────────────
export const PARTS_REGISTRY = {

  body_base: [
    { id: 'skin_1', label: 'Light',        render: (c) => bodyBase(c) },
    { id: 'skin_2', label: 'Medium Light', render: (c) => bodyBase(c) },
    { id: 'skin_3', label: 'Medium',       render: (c) => bodyBase(c) },
    { id: 'skin_4', label: 'Medium Dark',  render: (c) => bodyBase(c) },
    { id: 'skin_5', label: 'Dark',         render: (c) => bodyBase(c) },
    { id: 'skin_6', label: 'Deep',         render: (c) => bodyBase(c) },
  ],

  head: [
    { id: 'skin_1', label: 'Light',        render: (c) => headShape(c) },
    { id: 'skin_2', label: 'Medium Light', render: (c) => headShape(c) },
    { id: 'skin_3', label: 'Medium',       render: (c) => headShape(c) },
    { id: 'skin_4', label: 'Medium Dark',  render: (c) => headShape(c) },
    { id: 'skin_5', label: 'Dark',         render: (c) => headShape(c) },
    { id: 'skin_6', label: 'Deep',         render: (c) => headShape(c) },
  ],

  body_outfit: [
    {
      id: 'hoodie_black', label: 'Black Hoodie',
      render: () => (
        <g>
          <rect x="25" y="73" width="50" height="73" rx="10" fill="#1E1E1E"/>
          <rect x="6"  y="73" width="22" height="55" rx="10" fill="#1E1E1E"/>
          <rect x="72" y="73" width="22" height="55" rx="10" fill="#1E1E1E"/>
          <rect x="6"  y="120" width="22" height="9" rx="4" fill="#141414"/>
          <rect x="72" y="120" width="22" height="9" rx="4" fill="#141414"/>
          <line x1="50" y1="82" x2="50" y2="144" stroke="#141414" strokeWidth="2"/>
          <rect x="37" y="114" width="26" height="20" rx="6" fill="#141414"/>
          <line x1="46" y1="83" x2="44" y2="90" stroke="#888" strokeWidth="1.5" strokeLinecap="round"/>
          <line x1="54" y1="83" x2="56" y2="90" stroke="#888" strokeWidth="1.5" strokeLinecap="round"/>
        </g>
      ),
    },
    {
      id: 'tshirt_white', label: 'White T-Shirt',
      render: () => (
        <g>
          <rect x="27" y="74" width="46" height="60" rx="8" fill="#F0EDE8"/>
          <rect x="10" y="74" width="19" height="28" rx="8" fill="#F0EDE8"/>
          <rect x="71" y="74" width="19" height="28" rx="8" fill="#F0EDE8"/>
          <path d="M36 74 Q50 84 64 74" stroke="#DDD" strokeWidth="1" fill="none"/>
        </g>
      ),
    },
    {
      id: 'jacket_denim', label: 'Denim Jacket',
      render: () => (
        <g>
          <rect x="25" y="73" width="50" height="73" rx="10" fill="#3A5A9B"/>
          <rect x="6"  y="73" width="22" height="55" rx="10" fill="#3A5A9B"/>
          <rect x="72" y="73" width="22" height="55" rx="10" fill="#3A5A9B"/>
          <polygon points="50,73 42,90 58,90" fill="#2A4A8B"/>
          <polygon points="50,73 42,90 50,86 58,90" fill="#4A6AAB"/>
          <rect x="38" y="95" width="24" height="1.5" rx="1" fill="#2A4A8B"/>
          <rect x="38" y="102" width="24" height="1.5" rx="1" fill="#2A4A8B"/>
          <rect x="30" y="115" width="14" height="10" rx="3" fill="#2A4A8B"/>
          <rect x="56" y="115" width="14" height="10" rx="3" fill="#2A4A8B"/>
        </g>
      ),
    },
    {
      id: 'sweater_cream', label: 'Cream Sweater',
      render: () => (
        <g>
          <rect x="25" y="73" width="50" height="73" rx="10" fill="#E8DCC8"/>
          <rect x="6"  y="73" width="22" height="55" rx="10" fill="#E8DCC8"/>
          <rect x="72" y="73" width="22" height="55" rx="10" fill="#E8DCC8"/>
          {[0,3,6,9].map(i => <line key={i} x1="27" x2="73" y={135+i} stroke="#D4C8B4" strokeWidth="1.5" fill="none"/>)}
          <path d="M38 76 Q50 86 62 76" stroke="#D4C8B4" strokeWidth="2" fill="none"/>
        </g>
      ),
    },
    {
      id: 'tshirt_stripe', label: 'Stripe T-Shirt',
      render: () => (
        <g>
          <rect x="27" y="74" width="46" height="60" rx="8" fill="#F0EDE8"/>
          <rect x="10" y="74" width="19" height="28" rx="8" fill="#F0EDE8"/>
          <rect x="71" y="74" width="19" height="28" rx="8" fill="#F0EDE8"/>
          {[88,96,104,112,120,128].map(y => <rect key={y} x="27" y={y} width="46" height="3" rx="1" fill="#C8FF00" opacity="0.7"/>)}
        </g>
      ),
    },
    {
      id: 'tank_black', label: 'Black Tank',
      render: () => (
        <g>
          <rect x="30" y="74" width="40" height="70" rx="8" fill="#111"/>
          <path d="M30 74 L36 86 M70 74 L64 86" stroke="#111" strokeWidth="2" fill="none"/>
        </g>
      ),
    },
  ],

  legs: [
    {
      id: 'jeans_blue', label: 'Blue Jeans',
      render: () => (
        <g>
          <rect x="27" y="142" width="46" height="10" rx="3" fill="#4A72C4"/>
          <rect x="29" y="148" width="18" height="58" rx="8" fill="#3A5A9B"/>
          <rect x="53" y="148" width="18" height="58" rx="8" fill="#3A5A9B"/>
          <line x1="50" y1="148" x2="50" y2="176" stroke="#2A4A8B" strokeWidth="2"/>
          <rect x="38" y="142" width="24" height="6" rx="2" fill="#222" opacity="0.3"/>
        </g>
      ),
    },
    {
      id: 'jeans_black', label: 'Black Jeans',
      render: () => (
        <g>
          <rect x="27" y="142" width="46" height="10" rx="3" fill="#222"/>
          <rect x="29" y="148" width="18" height="58" rx="8" fill="#1A1A1A"/>
          <rect x="53" y="148" width="18" height="58" rx="8" fill="#1A1A1A"/>
          <line x1="50" y1="148" x2="50" y2="176" stroke="#111" strokeWidth="2"/>
        </g>
      ),
    },
    {
      id: 'sweatpants_grey', label: 'Grey Sweats',
      render: () => (
        <g>
          <rect x="27" y="142" width="46" height="10" rx="5" fill="#888"/>
          <rect x="29" y="148" width="18" height="58" rx="9" fill="#777"/>
          <rect x="53" y="148" width="18" height="58" rx="9" fill="#777"/>
          <line x1="50" y1="148" x2="50" y2="174" stroke="#666" strokeWidth="2"/>
          <line x1="38" y1="143" x2="62" y2="143" stroke="#999" strokeWidth="2" strokeLinecap="round"/>
        </g>
      ),
    },
    {
      id: 'shorts_khaki', label: 'Khaki Shorts',
      render: () => (
        <g>
          <rect x="27" y="142" width="46" height="38" rx="8" fill="#C8A96E"/>
          <line x1="50" y1="142" x2="50" y2="180" stroke="#B89858" strokeWidth="2"/>
          <rect x="38" y="142" width="24" height="5" rx="2" fill="#A88848"/>
        </g>
      ),
    },
    {
      id: 'skirt_black', label: 'Black Skirt',
      render: () => (
        <g>
          <rect x="27" y="142" width="46" height="8" rx="3" fill="#1A1A1A"/>
          <path d="M24 150 Q35 206 29 206 L71 206 Q65 206 76 150 Z" fill="#222"/>
        </g>
      ),
    },
    {
      id: 'leggings_black', label: 'Leggings',
      render: () => (
        <g>
          <rect x="27" y="142" width="46" height="10" rx="3" fill="#111"/>
          <rect x="30" y="148" width="17" height="58" rx="6" fill="#111"/>
          <rect x="53" y="148" width="17" height="58" rx="6" fill="#111"/>
        </g>
      ),
    },
  ],

  shoes: [
    {
      id: 'sneakers_white', label: 'White Sneakers',
      render: () => (
        <g>
          <rect x="22" y="202" width="26" height="11" rx="5" fill="#F0EDE8"/>
          <rect x="52" y="202" width="26" height="11" rx="5" fill="#F0EDE8"/>
          <rect x="22" y="208" width="26" height="5" rx="3" fill="#DDD"/>
          <rect x="52" y="208" width="26" height="5" rx="3" fill="#DDD"/>
          <rect x="26" y="203" width="18" height="6" rx="4" fill="#F5F5F5"/>
          <rect x="56" y="203" width="18" height="6" rx="4" fill="#F5F5F5"/>
        </g>
      ),
    },
    {
      id: 'sneakers_black', label: 'Black Sneakers',
      render: () => (
        <g>
          <rect x="22" y="202" width="26" height="11" rx="5" fill="#1A1A1A"/>
          <rect x="52" y="202" width="26" height="11" rx="5" fill="#1A1A1A"/>
          <rect x="22" y="208" width="26" height="5" rx="3" fill="#111"/>
          <rect x="52" y="208" width="26" height="5" rx="3" fill="#111"/>
          <rect x="26" y="203" width="18" height="6" rx="4" fill="#333"/>
          <rect x="56" y="203" width="18" height="6" rx="4" fill="#333"/>
        </g>
      ),
    },
    {
      id: 'boots_brown', label: 'Brown Boots',
      render: () => (
        <g>
          <rect x="23" y="192" width="24" height="22" rx="5" fill="#8B5E3C"/>
          <rect x="53" y="192" width="24" height="22" rx="5" fill="#8B5E3C"/>
          <rect x="22" y="208" width="26" height="8" rx="4" fill="#6B4428"/>
          <rect x="52" y="208" width="26" height="8" rx="4" fill="#6B4428"/>
        </g>
      ),
    },
    {
      id: 'heels_red', label: 'Red Heels',
      render: () => (
        <g>
          <path d="M24 206 Q35 202 44 206 L44 213 Q35 215 24 213 Z" fill="#C8001A"/>
          <path d="M54 206 Q65 202 74 206 L74 213 Q65 215 54 213 Z" fill="#C8001A"/>
          <line x1="24" y1="213" x2="20" y2="218" stroke="#C8001A" strokeWidth="3" strokeLinecap="round"/>
          <line x1="54" y1="213" x2="50" y2="218" stroke="#C8001A" strokeWidth="3" strokeLinecap="round"/>
        </g>
      ),
    },
    {
      id: 'sandals', label: 'Sandals',
      render: () => (
        <g>
          <rect x="23" y="207" width="24" height="7" rx="3" fill="#C8A96E"/>
          <rect x="53" y="207" width="24" height="7" rx="3" fill="#C8A96E"/>
          <line x1="26" y1="207" x2="26" y2="200" stroke="#C8A96E" strokeWidth="3" strokeLinecap="round"/>
          <line x1="33" y1="207" x2="33" y2="200" stroke="#C8A96E" strokeWidth="3" strokeLinecap="round"/>
          <line x1="56" y1="207" x2="56" y2="200" stroke="#C8A96E" strokeWidth="3" strokeLinecap="round"/>
          <line x1="63" y1="207" x2="63" y2="200" stroke="#C8A96E" strokeWidth="3" strokeLinecap="round"/>
        </g>
      ),
    },
    {
      id: 'platform_black', label: 'Platform',
      render: () => (
        <g>
          <rect x="21" y="200" width="28" height="14" rx="5" fill="#111"/>
          <rect x="51" y="200" width="28" height="14" rx="5" fill="#111"/>
          <rect x="21" y="209" width="28" height="6" rx="3" fill="#333"/>
          <rect x="51" y="209" width="28" height="6" rx="3" fill="#333"/>
        </g>
      ),
    },
  ],

  hair_back: [
    { id: 'none', label: 'None', render: () => null },
    {
      id: 'long_straight_black', label: 'Long Straight',
      render: (skinColor, hairColor = '#111111') => (
        <g>
          <rect x="22" y="18" width="56" height="160" rx="14" fill={hairColor}/>
          <rect x="22" y="18" width="56" height="30" rx="14" fill={hairColor}/>
        </g>
      ),
    },
    {
      id: 'long_curly_brown', label: 'Long Curly',
      render: (skinColor, hairColor = '#6B3A2A') => (
        <g>
          <rect x="22" y="18" width="56" height="30" rx="14" fill={hairColor}/>
          <path d="M22 48 Q14 90 20 130 Q14 160 22 180" stroke={hairColor} strokeWidth="16" fill="none" strokeLinecap="round"/>
          <path d="M78 48 Q86 90 80 130 Q86 160 78 180" stroke={hairColor} strokeWidth="16" fill="none" strokeLinecap="round"/>
        </g>
      ),
    },
    {
      id: 'medium_wavy_blonde', label: 'Medium Wavy',
      render: (skinColor, hairColor = '#D4A84B') => (
        <g>
          <rect x="22" y="18" width="56" height="30" rx="14" fill={hairColor}/>
          <path d="M22 48 Q16 70 22 90 Q16 110 24 125" stroke={hairColor} strokeWidth="16" fill="none" strokeLinecap="round"/>
          <path d="M78 48 Q84 70 78 90 Q84 110 76 125" stroke={hairColor} strokeWidth="16" fill="none" strokeLinecap="round"/>
        </g>
      ),
    },
    {
      id: 'locs_black', label: 'Locs',
      render: (skinColor, hairColor = '#111111') => (
        <g>
          <rect x="22" y="18" width="56" height="30" rx="14" fill={hairColor}/>
          {[24,30,36,42,48,54,60,66,72].map((x, i) => (
            <line key={x} x1={x} y1="48" x2={x + (i%2===0 ? -2 : 2)} y2={140 + (i%3)*20} stroke={hairColor} strokeWidth="5" strokeLinecap="round"/>
          ))}
        </g>
      ),
    },
    {
      id: 'afro', label: 'Afro',
      render: (skinColor, hairColor = '#111111') => (
        <g>
          <ellipse cx="50" cy="22" rx="38" ry="32" fill={hairColor}/>
          <ellipse cx="50" cy="38" rx="40" ry="20" fill={hairColor}/>
        </g>
      ),
    },
    {
      id: 'afro_puffs', label: 'Afro Puffs',
      render: (skinColor, hairColor = '#111111') => (
        <g>
          <ellipse cx="30" cy="18" rx="20" ry="20" fill={hairColor}/>
          <ellipse cx="70" cy="18" rx="20" ry="20" fill={hairColor}/>
        </g>
      ),
    },
    {
      id: 'bun_top', label: 'Top Bun',
      render: (skinColor, hairColor = '#111111') => (
        <g>
          <circle cx="50" cy="6" r="14" fill={hairColor}/>
          <rect x="44" y="16" width="12" height="4" rx="2" fill={hairColor} opacity="0.7"/>
        </g>
      ),
    },
    {
      id: 'bob', label: 'Bob',
      render: (skinColor, hairColor = '#111111') => (
        <g>
          <rect x="22" y="14" width="56" height="30" rx="14" fill={hairColor}/>
          <rect x="20" y="36" width="18" height="30" rx="5" fill={hairColor}/>
          <rect x="62" y="36" width="18" height="30" rx="5" fill={hairColor}/>
          <rect x="20" y="64" width="60" height="4" rx="2" fill={hairColor}/>
        </g>
      ),
    },
    {
      id: 'braids_long', label: 'Long Braids',
      render: (skinColor, hairColor = '#111111') => (
        <g>
          <rect x="22" y="14" width="56" height="30" rx="14" fill={hairColor}/>
          <rect x="18" y="36" width="14" height="96" rx="7" fill={hairColor}/>
          <rect x="68" y="36" width="14" height="96" rx="7" fill={hairColor}/>
          {[50,65,80,95,110,120].map((y, i) => (
            <line key={i} x1="18" y1={y} x2="32" y2={y} stroke={hairColor === '#111111' ? '#333' : hairColor} strokeWidth="2" opacity="0.6"/>
          ))}
          {[50,65,80,95,110,120].map((y, i) => (
            <line key={i} x1="68" y1={y} x2="82" y2={y} stroke={hairColor === '#111111' ? '#333' : hairColor} strokeWidth="2" opacity="0.6"/>
          ))}
        </g>
      ),
    },
    {
      id: 'mohawk', label: 'Mohawk',
      render: (skinColor, hairColor = '#111111') => (
        <g>
          <rect x="43" y="4" width="14" height="36" rx="5" fill={hairColor}/>
        </g>
      ),
    },
    {
      id: 'pixie', label: 'Pixie',
      render: (skinColor, hairColor = '#111111') => (
        <g>
          <rect x="22" y="14" width="56" height="28" rx="14" fill={hairColor}/>
          <rect x="20" y="32" width="16" height="18" rx="6" fill={hairColor}/>
          <rect x="64" y="32" width="16" height="18" rx="6" fill={hairColor}/>
          <path d="M22 28 Q38 38 60 30" fill={hairColor}/>
        </g>
      ),
    },
    {
      id: 'cornrows', label: 'Cornrows',
      render: (skinColor, hairColor = '#111111') => (
        <g>
          {[26,34,42,50,58,66].map((x, i) => (
            <rect key={i} x={x} y="14" width="6" height="50" rx="3" fill={hairColor} stroke={hairColor} strokeWidth="0.5"/>
          ))}
          <rect x="22" y="14" width="56" height="20" rx="10" fill={hairColor}/>
        </g>
      ),
    },
    {
      id: 'short_buzz', label: 'Buzz Cut',
      render: (skinColor, hairColor = '#111111') => (
        <g>
          <ellipse cx="50" cy="24" rx="30" ry="14" fill={hairColor}/>
        </g>
      ),
    },
    {
      id: 'curtains', label: 'Curtains',
      render: (skinColor, hairColor = '#111111') => (
        <g>
          <rect x="22" y="14" width="56" height="26" rx="14" fill={hairColor}/>
          <path d="M22 28 Q28 55 26 65 L38 65 Q36 55 38 28 Z" fill={hairColor}/>
          <path d="M78 28 Q72 55 74 65 L62 65 Q64 55 62 28 Z" fill={hairColor}/>
        </g>
      ),
    },
    {
      id: 'ponytail_high', label: 'High Ponytail',
      render: (skinColor, hairColor = '#111111') => (
        <g>
          <rect x="22" y="14" width="56" height="26" rx="14" fill={hairColor}/>
          <ellipse cx="50" cy="8" rx="12" ry="12" fill={hairColor}/>
          <ellipse cx="50" cy="-4" rx="8" ry="14" fill={hairColor}/>
          <ellipse cx="50" cy="14" rx="6" ry="4" fill={hairColor} opacity="0.8"/>
        </g>
      ),
    },
    {
      id: 'shaggy', label: 'Shaggy',
      render: (skinColor, hairColor = '#111111') => (
        <g>
          <path d="M22 38 Q18 28 22 18 Q28 8 40 10 Q44 4 50 4 Q56 4 60 10 Q72 8 78 18 Q82 28 78 38 Q72 44 60 44 Q50 46 40 44 Z" fill={hairColor}/>
          <path d="M22 32 Q14 40 18 50 Q22 55 28 52" fill={hairColor}/>
          <path d="M78 32 Q86 40 82 50 Q78 55 72 52" fill={hairColor}/>
        </g>
      ),
    },
  ],

  eyes: [
    {
      id: 'almond_brown', label: 'Almond Brown',
      render: () => eyePair('#8B4513'),
    },
    {
      id: 'round_blue', label: 'Round Blue',
      render: () => eyePair('#2E6DB4', { rx: 6.5, ry: 6.5 }),
    },
    {
      id: 'hooded_hazel', label: 'Hooded Hazel',
      render: () => (
        <g>
          {[37, 63].map(cx => (
            <g key={cx}>
              <ellipse cx={cx} cy="41" rx="7" ry="4.5" fill="white"/>
              <circle cx={cx} cy="41" r="3.5" fill="#7B6914"/>
              <circle cx={cx} cy="41" r="2" fill="#111"/>
              <circle cx={cx - 1} cy="39.5" r="1" fill="white"/>
              <path d={`M${cx-7} 39 Q${cx} 36 ${cx+7} 39`} stroke="#333" strokeWidth="1.5" fill="none"/>
            </g>
          ))}
        </g>
      ),
    },
    {
      id: 'wide_dark', label: 'Wide Dark',
      render: () => eyePair('#1A0A00', { rx: 8, ry: 6.5 }),
    },
    {
      id: 'narrow_green', label: 'Narrow Green',
      render: () => (
        <g>
          {[37, 63].map(cx => (
            <g key={cx}>
              <ellipse cx={cx} cy="40" rx="7" ry="3.5" fill="white"/>
              <circle cx={cx} cy="40" r="3" fill="#2D7A3A"/>
              <circle cx={cx} cy="40" r="1.5" fill="#111"/>
              <circle cx={cx - 1} cy="39" r="0.9" fill="white"/>
              <path d={`M${cx-7} 38.5 Q${cx} 36.5 ${cx+7} 38.5`} stroke="#555" strokeWidth="1.2" fill="none"/>
            </g>
          ))}
        </g>
      ),
    },
  ],

  eyebrows: [
    {
      id: 'thick_arched', label: 'Thick Arched',
      render: () => (
        <g>
          <path d="M29 33 Q37 28 45 32" stroke="#222" strokeWidth="3" fill="none" strokeLinecap="round"/>
          <path d="M55 32 Q63 28 71 33" stroke="#222" strokeWidth="3" fill="none" strokeLinecap="round"/>
        </g>
      ),
    },
    {
      id: 'thin_straight', label: 'Thin Straight',
      render: () => (
        <g>
          <line x1="30" y1="32" x2="44" y2="32" stroke="#444" strokeWidth="1.5" strokeLinecap="round"/>
          <line x1="56" y1="32" x2="70" y2="32" stroke="#444" strokeWidth="1.5" strokeLinecap="round"/>
        </g>
      ),
    },
    {
      id: 'bushy_natural', label: 'Bushy Natural',
      render: () => (
        <g>
          <path d="M28 33 Q37 27 46 32" stroke="#222" strokeWidth="4.5" fill="none" strokeLinecap="round"/>
          <path d="M54 32 Q63 27 72 33" stroke="#222" strokeWidth="4.5" fill="none" strokeLinecap="round"/>
        </g>
      ),
    },
    {
      id: 'tapered', label: 'Tapered',
      render: () => (
        <g>
          <path d="M29 34 Q36 30 45 32" stroke="#333" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeDasharray="none"/>
          <path d="M55 32 Q64 30 71 34" stroke="#333" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
        </g>
      ),
    },
    {
      id: 'rounded', label: 'Rounded',
      render: () => (
        <g>
          <path d="M30 33 Q37 29 44 33" stroke="#333" strokeWidth="2" fill="none" strokeLinecap="round"/>
          <path d="M56 33 Q63 29 70 33" stroke="#333" strokeWidth="2" fill="none" strokeLinecap="round"/>
        </g>
      ),
    },
  ],

  mouth: [
    {
      id: 'smile', label: 'Smile',
      render: () => (
        <path d="M43 51 Q50 59 57 51" stroke="#8B3A2A" strokeWidth="2" fill="none" strokeLinecap="round"/>
      ),
    },
    {
      id: 'neutral', label: 'Neutral',
      render: () => (
        <line x1="44" y1="54" x2="56" y2="54" stroke="#8B3A2A" strokeWidth="2" strokeLinecap="round"/>
      ),
    },
    {
      id: 'open', label: 'Open',
      render: () => (
        <g>
          <path d="M43 51 Q50 60 57 51" stroke="#8B3A2A" strokeWidth="2" fill="#C0504D" strokeLinecap="round"/>
          <ellipse cx="50" cy="55" rx="6" ry="4" fill="#C0504D"/>
          <ellipse cx="50" cy="56" rx="5" ry="2.5" fill="#8B2020"/>
        </g>
      ),
    },
    {
      id: 'smirk', label: 'Smirk',
      render: () => (
        <path d="M44 54 Q49 58 57 51" stroke="#8B3A2A" strokeWidth="2" fill="none" strokeLinecap="round"/>
      ),
    },
    {
      id: 'grin', label: 'Grin',
      render: () => (
        <g>
          <path d="M42 51 Q50 61 58 51" stroke="#8B3A2A" strokeWidth="2" fill="#C0504D" strokeLinecap="round"/>
          <ellipse cx="50" cy="55" rx="7" ry="4.5" fill="#C0504D"/>
          <rect x="44" y="53" width="12" height="3" rx="1" fill="#F0EDE8"/>
        </g>
      ),
    },
  ],

  hair_front: [
    { id: 'none', label: 'None', render: () => null },
    {
      id: 'bangs_straight', label: 'Straight Bangs',
      render: (skinColor, hairColor = '#111111') => (
        <g>
          <rect x="22" y="12" width="56" height="32" rx="14" fill={hairColor}/>
          <rect x="22" y="34" width="56" height="12" rx="2" fill={hairColor}/>
        </g>
      ),
    },
    {
      id: 'side_swept', label: 'Side Swept',
      render: (skinColor, hairColor = '#6B3A2A') => (
        <g>
          <rect x="22" y="12" width="56" height="26" rx="14" fill={hairColor}/>
          <path d="M22 28 Q40 38 70 30" fill={hairColor}/>
        </g>
      ),
    },
    {
      id: 'messy_top', label: 'Messy Top',
      render: (skinColor, hairColor = '#111111') => (
        <g>
          <rect x="22" y="12" width="56" height="22" rx="14" fill={hairColor}/>
          <path d="M30 20 Q38 8 46 18 Q50 8 54 18 Q62 8 70 20" fill={hairColor}/>
        </g>
      ),
    },
    {
      id: 'curly_volume', label: 'Curly Volume',
      render: (skinColor, hairColor = '#111111') => (
        <g>
          <circle cx="50" cy="16" r="22" fill={hairColor}/>
          <rect x="28" y="16" width="44" height="20" fill={hairColor}/>
        </g>
      ),
    },
    {
      id: 'blonde_bangs', label: 'Blonde Bangs',
      render: (skinColor, hairColor = '#D4A84B') => (
        <g>
          <rect x="22" y="12" width="56" height="22" rx="14" fill={hairColor}/>
          <rect x="28" y="28" width="44" height="10" rx="2" fill={hairColor}/>
        </g>
      ),
    },
  ],

  hat: [
    { id: 'none', label: 'None', render: () => null },
    {
      id: 'beanie_grey', label: 'Grey Beanie',
      render: () => (
        <g>
          <rect x="23" y="12" width="54" height="30" rx="14" fill="#888"/>
          <rect x="20" y="36" width="60" height="8" rx="4" fill="#999"/>
          <circle cx="50" cy="12" r="5" fill="#AAA"/>
        </g>
      ),
    },
    {
      id: 'cap_black', label: 'Black Cap',
      render: () => (
        <g>
          <rect x="22" y="14" width="56" height="26" rx="12" fill="#111"/>
          <rect x="22" y="36" width="60" height="6" rx="3" fill="#222"/>
          <ellipse cx="28" cy="40" rx="20" ry="5" fill="#111"/>
          <circle cx="50" cy="21" r="4" fill="#333"/>
        </g>
      ),
    },
    {
      id: 'crown_gold', label: 'Gold Crown',
      render: () => (
        <g>
          <rect x="26" y="22" width="48" height="18" rx="2" fill="#C8A800"/>
          <polygon points="26,22 34,8 42,22" fill="#C8A800"/>
          <polygon points="46,22 50,8 54,22" fill="#C8A800"/>
          <polygon points="58,22 66,8 74,22" fill="#C8A800"/>
          <circle cx="50" cy="15" r="3" fill="#FF3A3A"/>
          <circle cx="37" cy="18" r="2.5" fill="#3AFF6C"/>
          <circle cx="63" cy="18" r="2.5" fill="#3A8AFF"/>
        </g>
      ),
    },
    {
      id: 'bucket_white', label: 'Bucket Hat',
      render: () => (
        <g>
          <rect x="26" y="18" width="48" height="22" rx="8" fill="#F0EDE8"/>
          <rect x="18" y="36" width="64" height="8" rx="4" fill="#E0DDD8"/>
        </g>
      ),
    },
    {
      id: 'headband', label: 'Headband',
      render: () => (
        <rect x="22" y="28" width="56" height="10" rx="5" fill="#C8FF00"/>
      ),
    },
  ],

  accessory_face: [
    { id: 'none', label: 'None', render: () => null },
    {
      id: 'glasses_round', label: 'Round Glasses',
      render: () => (
        <g>
          <circle cx="37" cy="40" r="8" stroke="#888" strokeWidth="2" fill="rgba(180,220,255,0.15)"/>
          <circle cx="63" cy="40" r="8" stroke="#888" strokeWidth="2" fill="rgba(180,220,255,0.15)"/>
          <line x1="45" y1="40" x2="55" y2="40" stroke="#888" strokeWidth="2"/>
          <line x1="22" y1="38" x2="29" y2="39" stroke="#888" strokeWidth="2"/>
          <line x1="71" y1="39" x2="78" y2="38" stroke="#888" strokeWidth="2"/>
        </g>
      ),
    },
    {
      id: 'glasses_square', label: 'Square Glasses',
      render: () => (
        <g>
          <rect x="29" y="34" width="16" height="12" rx="2" stroke="#555" strokeWidth="2" fill="rgba(180,220,255,0.12)"/>
          <rect x="55" y="34" width="16" height="12" rx="2" stroke="#555" strokeWidth="2" fill="rgba(180,220,255,0.12)"/>
          <line x1="45" y1="40" x2="55" y2="40" stroke="#555" strokeWidth="2"/>
          <line x1="22" y1="38" x2="29" y2="38" stroke="#555" strokeWidth="2"/>
          <line x1="71" y1="38" x2="78" y2="38" stroke="#555" strokeWidth="2"/>
        </g>
      ),
    },
    {
      id: 'sunglasses', label: 'Sunglasses',
      render: () => (
        <g>
          <rect x="28" y="35" width="18" height="10" rx="5" fill="#111" opacity="0.9"/>
          <rect x="54" y="35" width="18" height="10" rx="5" fill="#111" opacity="0.9"/>
          <line x1="46" y1="40" x2="54" y2="40" stroke="#333" strokeWidth="2"/>
          <line x1="22" y1="37" x2="28" y2="38" stroke="#333" strokeWidth="2"/>
          <line x1="72" y1="38" x2="78" y2="37" stroke="#333" strokeWidth="2"/>
        </g>
      ),
    },
    {
      id: 'earrings_gold', label: 'Gold Earrings',
      render: () => (
        <g>
          <circle cx="22" cy="46" r="3" stroke="#C8A800" strokeWidth="1.5" fill="none"/>
          <circle cx="78" cy="46" r="3" stroke="#C8A800" strokeWidth="1.5" fill="none"/>
        </g>
      ),
    },
    {
      id: 'nose_ring', label: 'Nose Ring',
      render: () => (
        <circle cx="50" cy="48" r="2.5" stroke="#C8A800" strokeWidth="1.5" fill="none"/>
      ),
    },
  ],

  accessory_hand: [
    { id: 'none', label: 'None', render: () => null },
    {
      id: 'headphones', label: 'Headphones',
      render: () => (
        <g>
          <path d="M22 40 Q22 10 50 10 Q78 10 78 40" stroke="#333" strokeWidth="5" fill="none" strokeLinecap="round"/>
          <rect x="16" y="38" width="12" height="18" rx="6" fill="#222"/>
          <rect x="72" y="38" width="12" height="18" rx="6" fill="#222"/>
          <rect x="17" y="40" width="10" height="14" rx="5" fill="#C8FF00" opacity="0.8"/>
          <rect x="73" y="40" width="10" height="14" rx="5" fill="#C8FF00" opacity="0.8"/>
        </g>
      ),
    },
    {
      id: 'microphone', label: 'Microphone',
      render: () => (
        <g>
          <rect x="77" y="105" width="10" height="22" rx="5" fill="#AAA"/>
          <ellipse cx="82" cy="103" rx="7" ry="10" fill="#DDD"/>
          <ellipse cx="82" cy="103" rx="5" ry="8" fill="#CCC"/>
          {[97,101,105,109].map(y => <line key={y} x1="78" y1={y} x2="86" y2={y} stroke="#AAA" strokeWidth="0.8"/>)}
        </g>
      ),
    },
    {
      id: 'vinyl_record', label: 'Vinyl Record',
      render: () => (
        <g>
          <circle cx="15" cy="120" r="16" fill="#111"/>
          <circle cx="15" cy="120" r="5" fill="#333"/>
          <circle cx="15" cy="120" r="2" fill="#111"/>
          {[9,12,15].map(r => <circle key={r} cx="15" cy="120" r={r} stroke="#222" strokeWidth="0.8" fill="none"/>)}
        </g>
      ),
    },
    {
      id: 'coffee_cup', label: 'Coffee Cup',
      render: () => (
        <g>
          <rect x="72" y="112" width="16" height="20" rx="4" fill="#F0EDE8"/>
          <rect x="73" y="113" width="14" height="18" rx="3" fill="#6B3A2A"/>
          <path d="M88 118 Q94 118 94 124 Q94 130 88 130" stroke="#DDD" strokeWidth="2" fill="none"/>
          <rect x="74" y="113" width="12" height="5" rx="2" fill="#8B5A2A"/>
        </g>
      ),
    },
    {
      id: 'spray_can', label: 'Spray Can',
      render: () => (
        <g>
          <rect x="76" y="108" width="12" height="24" rx="4" fill="#C8FF00"/>
          <rect x="78" y="105" width="8" height="6" rx="2" fill="#AAA"/>
          <rect x="78" y="104" width="8" height="3" rx="1" fill="#DDD"/>
          <circle cx="82" cy="103" r="2" fill="#555"/>
        </g>
      ),
    },
  ],
};
