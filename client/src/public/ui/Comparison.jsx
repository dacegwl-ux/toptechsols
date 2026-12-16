import { useId, useState } from 'react';
import { ChevronsLeftRight, Image as ImageIcon } from 'lucide-react';
import { Picture } from './Picture.jsx';

// Built-in illustrative mock-ups. They are generic drawings, not screenshots of any real website.
function BeforeMock() {
  return (
    <div className="flex h-full flex-col bg-[#eef1f5] p-[6%] text-[#5b6472]" aria-hidden="true">
      <div className="mb-[5%] flex items-center gap-[3%]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#c5ccd6]" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#c5ccd6]" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#c5ccd6]" />
        <span className="ml-auto h-1.5 w-[18%] rounded bg-[#c5ccd6]" />
      </div>
      <div className="flex flex-1 items-center gap-[6%] rounded-md bg-white p-[6%]">
        <div className="flex-1">
          <p className="font-[family-name:var(--font-heading)] text-[0.8rem] font-extrabold leading-tight text-[#39414d]">My Business</p>
          <span className="mt-[10%] block h-1.5 w-[80%] rounded bg-[#d5dae2]" />
          <span className="mt-[6%] block h-1.5 w-[60%] rounded bg-[#d5dae2]" />
          <span className="mt-[12%] block h-3 w-[42%] rounded bg-[#c5ccd6]" />
        </div>
        <div className="grid aspect-square w-[34%] place-items-center rounded bg-[#e3e7ed] text-[#a3acb9]">
          <ImageIcon size={22} />
        </div>
      </div>
    </div>
  );
}

function AfterMock() {
  return (
    <div className="flex h-full flex-col bg-[#081a33] p-[6%] text-white" aria-hidden="true">
      <div className="mb-[5%] flex items-center gap-[3%]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#ff6b5e]" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#ffc24a]" />
        <span className="h-1.5 w-1.5 rounded-full bg-[#3ecf6e]" />
        <span className="ml-auto h-1.5 w-[18%] rounded bg-[#118aa3]" />
      </div>
      <div className="flex flex-1 items-center gap-[6%] rounded-md bg-[#0d3a7a] p-[6%]">
        <div className="flex-1">
          <p className="font-[family-name:var(--font-heading)] text-[0.8rem] font-extrabold leading-tight">My Business</p>
          <span className="mt-[10%] block h-1.5 w-[80%] rounded bg-white/50" />
          <span className="mt-[6%] block h-1.5 w-[60%] rounded bg-white/35" />
          <span className="mt-[12%] block h-3 w-[42%] rounded-full bg-[#2f9bff]" />
        </div>
        <div className="relative aspect-square w-[34%] overflow-hidden rounded bg-[#7fb6ff]">
          <span className="absolute -bottom-[10%] left-[-10%] h-[55%] w-[70%] rotate-45 bg-[#0d2a55]" />
          <span className="absolute -bottom-[20%] right-[-15%] h-[60%] w-[75%] rotate-45 bg-[#143d7a]" />
        </div>
      </div>
    </div>
  );
}

// Accessible before/after comparison. A native range input is layered over the frame, so it
// works with touch (drag), mouse and keyboard (arrow keys, Home/End) without custom handlers.
export function Comparison({ beforeLabel = 'Before', afterLabel = 'After', caption, beforeImage, afterImage }) {
  const [pos, setPos] = useState(50);
  const captionId = useId();
  return (
    <figure className="w-full max-w-[21rem]">
      <div className="comparison relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-line bg-white shadow-[var(--shadow-lift)]">
        <div className="absolute inset-0">
          {afterImage?.media ? <Picture media={afterImage.media} alt="" sizes="21rem" imgClassName="h-full w-full object-cover" className="h-full w-full" /> : <AfterMock />}
        </div>
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          {beforeImage?.media ? <Picture media={beforeImage.media} alt="" sizes="21rem" imgClassName="h-full w-full object-cover" className="h-full w-full" /> : <BeforeMock />}
        </div>
        <span className="pointer-events-none absolute left-2 top-2 rounded-full bg-[#4a5565] px-2.5 py-0.5 font-[family-name:var(--font-heading)] text-xs font-extrabold text-white">
          {beforeLabel}
        </span>
        <span className="pointer-events-none absolute right-2 top-2 rounded-full bg-blue-strong px-2.5 py-0.5 font-[family-name:var(--font-heading)] text-xs font-extrabold text-white">
          {afterLabel}
        </span>
        <div className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgb(11_31_58_/_25%)]" style={{ left: `${pos}%` }}>
          <span className="absolute left-1/2 top-1/2 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-blue-strong text-white shadow-[var(--shadow-button)]">
            <ChevronsLeftRight size={18} aria-hidden="true" />
          </span>
        </div>
        <input
          type="range"
          className="comparison-range"
          min="0"
          max="100"
          step="1"
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label={`${beforeLabel} and ${afterLabel} comparison. Use the arrow keys or drag to reveal more of either design.`}
          aria-valuetext={`${pos}% ${beforeLabel.toLowerCase()}, ${100 - pos}% ${afterLabel.toLowerCase()}`}
          aria-describedby={caption ? captionId : undefined}
        />
      </div>
      {caption ? (
        <figcaption id={captionId} className="mt-2 text-xs leading-snug text-slate">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
