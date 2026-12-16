import { Picture } from './Picture.jsx';
import { artFor, artDescriptions } from '../../../../shared/serviceCards.js';
import { useCardImage } from '../site.jsx';
export function CardThumbnail({ media: own, alt, topic, art, slot, className='' }) {
  const uploaded=useCardImage(own ? null : slot);
  const media=own || uploaded;
  const key=art || artFor(topic);
  return <div className={`tts-card-thumbnail ${className}`}>{media ? <Picture media={media} alt={alt || media.alt || ''} sizes="(min-width: 64rem) 28vw, (min-width: 40rem) 45vw, 90vw"/> : <img src={`/tts/${key}.svg`} alt={artDescriptions[key]||''} width="360" height="215" loading="lazy" decoding="async"/>}</div>;
}
