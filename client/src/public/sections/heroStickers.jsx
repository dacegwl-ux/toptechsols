// Hand-drawn stickers for the homepage hero. Hovering (or tapping) a letter of the headline pops
// the sticker for that letter. Each one is about something we actually do for clients.
// Colours come from CSS: currentColor = ink, .tsh-a = brand blue, .tsh-s = light sky blue.
const svgProps = {
  viewBox: '0 0 200 140',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 4,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': 'true',
  focusable: 'false',
};

const Bulb = (
  <svg {...svgProps}>
    <path d="M30 50H14M40 20 28 8M160 20l12-12M170 50h16M36 84l-12 8M164 84l12 8" strokeWidth={3.5} />
    <path d="M100 14c-24 0-40 18-40 38 0 14 8 22 14 30 4 6 6 10 6 16h40c0-6 2-10 6-16 6-8 14-16 14-30 0-20-16-38-40-38Z" className="tsh-a" />
    <path d="M78 46q2-12 14-18" stroke="#fff" strokeWidth={5} />
    <rect x="82" y="98" width="36" height="11" rx="3" fill="#fff" />
    <rect x="86" y="109" width="28" height="11" rx="3" fill="#fff" />
    <path d="M93 130h14" />
  </svg>
);

const Globe = (
  <svg {...svgProps}>
    <ellipse cx="100" cy="70" rx="92" ry="24" transform="rotate(-14 100 70)" strokeWidth={3} strokeDasharray="2 9" />
    <circle cx="100" cy="70" r="54" className="tsh-a" />
    <ellipse cx="100" cy="70" rx="24" ry="54" stroke="#fff" strokeWidth={3.5} />
    <path d="M46 70h108M54 44h92M54 96h92" stroke="#fff" strokeWidth={3.5} />
    <circle cx="100" cy="70" r="54" />
    <circle cx="178" cy="40" r="9" fill="#fff" />
    <circle cx="22" cy="100" r="6" className="fill-current" />
  </svg>
);

const Browser = (
  <svg {...svgProps}>
    <rect x="24" y="16" width="152" height="106" rx="10" fill="#fff" />
    <path d="M24 38h152" />
    <circle cx="38" cy="27" r="3.5" className="fill-current" stroke="none" />
    <circle cx="50" cy="27" r="3.5" className="fill-current" stroke="none" />
    <circle cx="62" cy="27" r="3.5" className="fill-current" stroke="none" />
    <rect x="38" y="50" width="56" height="10" rx="2" className="fill-current" />
    <path d="M38 72h50M38 84h40" strokeWidth={3} />
    <rect x="38" y="96" width="40" height="14" rx="7" className="tsh-a" />
    <rect x="106" y="50" width="56" height="58" rx="4" className="tsh-a" />
    <circle cx="121" cy="64" r="5" fill="#fff" stroke="none" />
    <path d="m108 104 18-18 12 12 8-8 14 14" stroke="#fff" strokeWidth={3} />
    <path d="M152 90v40l10-10 8 15 8-4-8-15h14Z" fill="#fff" />
  </svg>
);

const Devices = (
  <svg {...svgProps}>
    <rect x="30" y="18" width="114" height="76" rx="6" fill="#fff" />
    <rect x="40" y="28" width="94" height="56" rx="2" className="tsh-a" />
    <path d="M54 44h40M54 56h60M54 68h30" stroke="#fff" strokeWidth={4} />
    <path d="M16 94h144l-10 16H26Z" className="fill-current" />
    <rect x="144" y="44" width="42" height="82" rx="8" fill="#fff" />
    <rect x="151" y="55" width="28" height="40" rx="2" className="tsh-s" />
    <path d="M158 108h16" strokeWidth={3} />
    <path d="M178 22l8-8M184 36h10" strokeWidth={3} />
  </svg>
);

const Code = (
  <svg {...svgProps}>
    <rect x="26" y="18" width="148" height="104" rx="12" className="fill-current" />
    <path d="m72 48-24 22 24 22M128 48l24 22-24 22" stroke="#fff" strokeWidth={7} />
    <path d="m110 40-20 60" className="tsh-sl" strokeWidth={7} />
    <path d="M182 6v16M174 14h16M14 112v12M8 118h12" strokeWidth={3} />
  </svg>
);

const Headset = (
  <svg {...svgProps}>
    <path d="M52 82V70a48 48 0 0 1 96 0v12" strokeWidth={8} />
    <rect x="36" y="72" width="28" height="44" rx="10" className="tsh-a" />
    <rect x="136" y="72" width="28" height="44" rx="10" className="tsh-a" />
    <path d="M150 116q0 14-28 14h-8" />
    <rect x="92" y="122" width="22" height="14" rx="6" className="fill-current" />
    <path d="M160 12h32v24h-16l-9 9v-9h-7Z" fill="#fff" />
    <circle cx="169" cy="24" r="2.5" className="fill-current" stroke="none" />
    <circle cx="177" cy="24" r="2.5" className="fill-current" stroke="none" />
    <circle cx="185" cy="24" r="2.5" className="fill-current" stroke="none" />
  </svg>
);

const Robot = (
  <svg {...svgProps}>
    <path d="M100 18v12" />
    <circle cx="100" cy="14" r="7" className="tsh-a" />
    <rect x="40" y="56" width="14" height="26" rx="4" className="tsh-a" />
    <rect x="146" y="56" width="14" height="26" rx="4" className="tsh-a" />
    <path d="M70 104v22h60v-22" fill="#fff" />
    <rect x="52" y="30" width="96" height="76" rx="18" fill="#fff" />
    <rect x="64" y="44" width="72" height="38" rx="10" className="fill-current" />
    <circle cx="86" cy="63" r="7" className="tsh-s" stroke="none" />
    <circle cx="114" cy="63" r="7" className="tsh-s" stroke="none" />
    <path d="M88 94h24" />
    <path d="M176 16l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" className="tsh-a" strokeWidth={2.5} />
    <path d="M24 104l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" className="fill-current" strokeWidth={2} />
  </svg>
);

const Rocket = (
  <svg {...svgProps}>
    <circle cx="38" cy="122" r="14" fill="#fff" />
    <circle cx="60" cy="128" r="10" fill="#fff" />
    <circle cx="22" cy="106" r="9" fill="#fff" />
    <g transform="rotate(35 100 70)">
      <path d="M90 96q10 34 10 34t10-34Z" className="tsh-s" />
      <path d="M82 72 62 100l22-2ZM118 72l20 28-22-2Z" className="tsh-a" />
      <path d="M100 6c22 16 28 54 20 90H80c-8-36-2-74 20-90Z" fill="#fff" />
      <circle cx="100" cy="50" r="12" className="tsh-a" />
      <path d="M86 80h28" strokeWidth={3} />
    </g>
    <path d="M172 16l8-8M178 34h12" strokeWidth={3} />
  </svg>
);

const Cart = (
  <svg {...svgProps}>
    <rect x="94" y="12" width="40" height="38" rx="4" className="tsh-a" />
    <path d="M104 20v-5a10 10 0 0 1 20 0v5" />
    <path d="M48 44h118l-14 50H60Z" fill="#fff" />
    <path d="M84 44v50M118 44v50M54 68h106" strokeWidth={3} />
    <path d="M16 26h24l20 68h92" />
    <circle cx="72" cy="114" r="9" className="fill-current" />
    <circle cx="140" cy="114" r="9" className="fill-current" />
  </svg>
);

const Mail = (
  <svg {...svgProps}>
    <path d="M6 70h18M2 88h22M10 106h14" strokeWidth={3.5} />
    <path d="M34 40h130v84H34Z" fill="#fff" />
    <path d="m34 40 65 48 65-48" />
    <path d="m34 124 48-40M164 124l-48-40" strokeWidth={3} />
    <circle cx="164" cy="40" r="20" className="tsh-a" />
    <text x="164" y="47" textAnchor="middle" stroke="none" fill="#fff" fontFamily="'Archivo Variable', Archivo, sans-serif" fontWeight={900} fontSize={19}>+1</text>
  </svg>
);

const Search = (
  <svg {...svgProps}>
    <rect x="24" y="96" width="20" height="32" rx="3" fill="#fff" />
    <rect x="52" y="78" width="20" height="50" rx="3" className="fill-current" />
    <rect x="80" y="58" width="20" height="70" rx="3" className="tsh-a" />
    <path d="M14 128h104" />
    <path d="m160 82 26 26" strokeWidth={13} />
    <circle cx="138" cy="58" r="34" fill="#fff" strokeWidth={7} />
    <path d="m120 70 12-12 10 8 14-16" className="tsh-sl" strokeWidth={5} />
    <path d="m148 50 8 0 0 8" className="tsh-sl" strokeWidth={5} />
  </svg>
);

const Shield = (
  <svg {...svgProps}>
    <path d="M100 8 156 28v38c0 34-24 56-56 66-32-10-56-32-56-66V28Z" className="tsh-a" />
    <path d="M100 26l38 14v26c0 24-16 40-38 48-22-8-38-24-38-48V40Z" fill="#fff" />
    <path d="m80 68 14 14 28-28" strokeWidth={8} />
    <path d="M24 30l-10-6M20 52H8M176 30l10-6M180 52h12" strokeWidth={3} />
  </svg>
);

const Stopwatch = (
  <svg {...svgProps}>
    <path d="M10 62h26M4 82h28M14 102h22" strokeWidth={3.5} />
    <rect x="88" y="8" width="24" height="12" rx="3" className="fill-current" />
    <path d="M100 20v6M146 36l10-10" strokeWidth={6} />
    <circle cx="100" cy="80" r="52" fill="#fff" />
    <path d="M100 80V38a42 42 0 0 1 40 30Z" className="tsh-a" />
    <path d="m100 80 26-24" strokeWidth={6} />
    <circle cx="100" cy="80" r="7" className="fill-current" />
    <path d="M100 124v-6M58 80h6M142 80h-6" strokeWidth={3} />
  </svg>
);

// caption style: 'ink' = dark label, 'accent' = blue label, 'plain' = handwriting only
export const STICKERS = {
  Y: { art: Bulb, caption: 'Your idea, built.', style: 'ink' },
  O: { art: Globe, caption: 'Online worldwide.', style: 'accent' },
  U: { art: Browser, caption: 'UI people enjoy.', style: 'plain' },
  R: { art: Devices, caption: 'Responsive everywhere.', style: 'ink' },
  C: { art: Code, caption: 'Clean, solid code.', style: 'accent' },
  H: { art: Headset, caption: 'Help when you need it.', style: 'plain' },
  A: { art: Robot, caption: 'AI & automation.', style: 'ink' },
  L: { art: Rocket, caption: 'Launch day.', style: 'accent' },
  E: { art: Cart, caption: 'E-commerce ready.', style: 'plain' },
  N: { art: Mail, caption: 'New enquiries in.', style: 'ink' },
  G: { art: Search, caption: 'Get found in search.', style: 'accent' },
  T: { art: Shield, caption: 'Tested & secure.', style: 'plain' },
  S: { art: Stopwatch, caption: 'Speedy pages.', style: 'ink' },
};
