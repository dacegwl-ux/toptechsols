import React from 'react';
import { useCardImage } from '../site.jsx';
const names = new Set(['conversion','visibility','speed','workflow','tailored','ai-opportunity']);
export default function ChallengeConstructionIcon({ name }) {
  const icon = names.has(name) ? name : 'tailored';
  const uploaded = useCardImage(`${icon}-fluent`);
  const href = uploaded?.url || `/tts/challenges/${icon}-fluent.webp`;
  return <img className="tts-challenge-icon" src={href} width="120" height="120" alt="" aria-hidden="true" />;
}
