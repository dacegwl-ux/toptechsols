import {
  BadgeDollarSign,
  CalendarDays,
  Cloud,
  Target,
  Check,
  CircleHelp,
  Clock,
  CodeXml,
  FileText,
  Globe,
  Handshake,
  Headset,
  Layers,
  Lock,
  Mail,
  MapPin,
  MessageSquareMore,
  MessagesSquare,
  PenTool,
  Phone,
  RefreshCw,
  Rocket,
  Search,
  ShieldCheck,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Star,
  User,
  Wrench,
  Zap,
} from 'lucide-react';

// Monitor with a </> mark, drawn in the same 24px / 2px-stroke style as Lucide.
function MonitorCode({ size = 24, strokeWidth = 2, ...rest }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
    >
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 17v4" />
      <path d="m9.5 8-2 2 2 2M14.5 8l2 2-2 2M12.6 7.5l-1.2 5" />
    </svg>
  );
}

// Keys match ICON_NAMES in shared/constants.js (the allowlist the API validates against).
const ICONS = {
  code: CodeXml,
  cloud: Cloud,
  target: Target,
  'monitor-code': MonitorCode,
  layers: Layers,
  'shopping-cart': ShoppingCart,
  headset: Headset,
  'pen-tool': PenTool,
  rocket: Rocket,
  handshake: Handshake,
  star: Star,
  messages: MessagesSquare,
  message: MessageSquareMore,
  zap: Zap,
  'shield-check': ShieldCheck,
  clock: Clock,
  'circle-help': CircleHelp,
  'badge-dollar': BadgeDollarSign,
  refresh: RefreshCw,
  wrench: Wrench,
  globe: Globe,
  smartphone: Smartphone,
  search: Search,
  mail: Mail,
  phone: Phone,
  'map-pin': MapPin,
  user: User,
  calendar: CalendarDays,
  check: Check,
  sparkles: Sparkles,
  lock: Lock,
  'file-text': FileText,
};

// Decorative by default: icons always sit next to a text label.
export function Icon({ name, size = 24, strokeWidth = 2, className }) {
  const Component = ICONS[name] ?? CodeXml;
  return <Component size={size} strokeWidth={strokeWidth} className={className} aria-hidden="true" focusable="false" />;
}

export const ICON_KEYS = Object.keys(ICONS);
