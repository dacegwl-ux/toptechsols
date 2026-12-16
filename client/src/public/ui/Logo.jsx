// TopTechSolutions logo: a code-tag mark "<TTS/>" in monospace beside a two-tone wordmark.
// The mark is drawn as SVG text, so it scales with the logo-size setting in the admin.
export function LogoMark({ size = 40, className }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 92 40" width={(size * 92) / 40} height={size} className={className} aria-hidden="true" focusable="false">
      <text
        x="46"
        y="27"
        textAnchor="middle"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
        fontSize="21"
        fontWeight="800"
        fill="var(--logo-accent, var(--color-blue-strong))"
      >
        {'<TTS/>'}
      </text>
    </svg>
  );
}

// CamelCase names: "TopTechSolutions" → "Top" (navy) + "Tech" (red) + "Solutions" (blue).
// Two-word names keep the base + blue accent; other names render as typed.
export function Wordmark({ name, light = false }) {
  const text = String(name || '');
  const words = text.match(/[A-Z][a-z0-9]*|[a-z0-9]+/g) || [];
  const base = light ? 'text-white' : 'text-navy';
  const accent = light ? 'text-white' : 'text-blue-strong';
  if (words.join('') !== text || words.length < 2) return <span className={base}>{name}</span>;
  const last = words[words.length - 1];
  if (words.length === 2) {
    return (
      <>
        <span className={base}>{words[0]}</span>
        <span className={accent}>{last}</span>
      </>
    );
  }
  return (
    <>
      <span className={base}>{words[0]}</span>
      <span className="tts-wordmark-red">{words.slice(1, -1).join('')}</span>
      <span className={accent}>{last}</span>
    </>
  );
}
