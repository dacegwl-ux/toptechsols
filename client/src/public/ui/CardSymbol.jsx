import { artFor } from '../../../../shared/serviceCards.js';
import { useCardImage } from '../site.jsx';

const challenges = [
  [/generating customers|conversion|customer journey/i, 'conversion'],
  [/ranking|visibility|Google/i, 'visibility'],
  [/slow|outdated|performance/i, 'speed'],
  [/inefficient|processes|repetitive/i, 'workflow'],
  [/customized|customised|custom software/i, 'tailored'],
  [/\bAI\b|artificial intelligence/i, 'ai-opportunity'],
];

// Only a real challenge title matches (no fallback), so other card lists are never mistaken for it.
export const challengeKind = (item) => challenges.find(([pattern]) => pattern.test(item.title || ''))?.[1] || null;

export function challengeSymbol(item) {
  return challenges.find(([pattern]) => pattern.test(item.title))?.[1] || artFor(item.icon);
}

const fluentServices = new Set(['software', 'web', 'mobile', 'cloud', 'ai', 'store', 'seo', 'marketing']);

export function CardSymbol({ name }) {
  const symbol = name === 'audit' ? 'speed' : name;
  const uploaded = useCardImage(fluentServices.has(symbol) ? `${symbol}-fluent` : null);
  const src = uploaded?.url || (fluentServices.has(symbol) ? `/tts/services/${symbol}-fluent.webp` : `/tts/symbols/${symbol}.svg`);
  return <img className="tts-card-symbol" src={src} alt="" width="120" height={fluentServices.has(symbol) ? 120 : 84} loading="lazy" decoding="async" />;
}
