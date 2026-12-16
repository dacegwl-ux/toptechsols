import {
  siBehance,
  siJavascript,
  siTypescript,
  siHtml5,
  siCss,
  siReactrouter,
  siThreedotjs,
  siMysql,
  siMongoose,
  siPrisma,
  siVite,
  siGit,
  siHostinger,
  siVitest,
  siGooglesearchconsole,
  siDribbble,
  siExpress,
  siFacebook,
  siFigma,
  siFiverr,
  siGithub,
  siInstagram,
  siMariadb,
  siMongodb,
  siNextdotjs,
  siNodedotjs,
  siPinterest,
  siPostgresql,
  siPython,
  siReact,
  siTailwindcss,
  siThreads,
  siTiktok,
  siUpwork,
  siWhatsapp,
  siX,
  siYoutube,
} from 'simple-icons';
import { CodeXml, Globe, MonitorCheck, Wrench } from 'lucide-react';

// Brand marks come from Simple Icons (CC0). Trademarks belong to their owners; they are shown
// only to name the tools, next to a text label. Marks that Simple Icons does not ship
// (VS Code, LinkedIn) fall back to neutral glyphs.
const TOOL_LOGOS = {
  javascript: siJavascript,
  typescript: siTypescript,
  html5: siHtml5,
  css: siCss,
  reactrouter: siReactrouter,
  threejs: siThreedotjs,
  mysql: siMysql,
  mongoose: siMongoose,
  prisma: siPrisma,
  vite: siVite,
  git: siGit,
  hostinger: siHostinger,
  vitest: siVitest,
  searchconsole: siGooglesearchconsole,
  react: siReact,
  nextjs: siNextdotjs,
  nodejs: siNodedotjs,
  python: siPython,
  postgresql: siPostgresql,
  mongodb: siMongodb,
  express: siExpress,
  mariadb: siMariadb,
  tailwindcss: siTailwindcss,
  figma: siFigma,
  github: siGithub,
};

const SOCIAL_LOGOS = {
  github: siGithub,
  youtube: siYoutube,
  whatsapp: siWhatsapp,
  instagram: siInstagram,
  facebook: siFacebook,
  x: siX,
  fiverr: siFiverr,
  upwork: siUpwork,
  tiktok: siTiktok,
  behance: siBehance,
  dribbble: siDribbble,
  threads: siThreads,
  pinterest: siPinterest,
};

function SimpleIcon({ icon, size, color }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill={color ?? `#${icon.hex}`} aria-hidden="true" focusable="false">
      <path d={icon.path} />
    </svg>
  );
}

export function ToolLogo({ logoKey, size = 36 }) {
  const icon = TOOL_LOGOS[logoKey];
  if (icon) {
    // Express's mark is pure black; React's is very light — nudge both so they read on white.
    const color = logoKey === 'react' ? '#0A9BC4' : logoKey === 'express' ? '#111827' : undefined;
    return <SimpleIcon icon={icon} size={size} color={color} />;
  }
  if (logoKey === 'playwright') return <MonitorCheck size={size} color="#256348" aria-hidden="true"/>;
  if (logoKey === 'vscode') return <CodeXml size={size} color="#0E6E82" strokeWidth={2.25} aria-hidden="true" focusable="false" />;
  return <Wrench size={size} color="#3f5068" aria-hidden="true" focusable="false" />;
}

export function SocialLogo({ platform, size = 22 }) {
  const icon = SOCIAL_LOGOS[platform];
  // Fiverr's mark is a small wordmark: draw it larger so it stays legible.
  if (icon) return <SimpleIcon icon={icon} size={platform === 'fiverr' ? Math.round(size * 1.5) : size} color="currentColor" />;
  if (platform === 'linkedin') {
    return (
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" focusable="false">
        <text x="12" y="18" textAnchor="middle" fontSize="16" fontWeight="800" fontFamily="var(--font-heading)">
          in
        </text>
      </svg>
    );
  }
  return <Globe size={size} aria-hidden="true" focusable="false" />;
}
