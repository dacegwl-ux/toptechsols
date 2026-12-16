import { Picture } from './Picture.jsx';

// Device frame for project previews. Without a real screenshot it shows a neutral, clearly
// labelled placeholder — never a made-up "screenshot".
export function LaptopFrame({ media, alt, title, sizes = '(min-width: 64rem) 26rem, (min-width: 40rem) 45vw, 90vw', priority = false }) {
  return (
    <div className="mx-auto w-[88%]">
      <div className="rounded-t-xl border-[0.35rem] border-b-0 border-[#1b2533] bg-[#1b2533]">
        <div className="relative aspect-[16/10] overflow-hidden rounded-t-md bg-ice">
          {media ? (
            <Picture media={media} alt={alt ?? ''} sizes={sizes} priority={priority} className="h-full w-full" imgClassName="h-full w-full object-cover object-top" />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 bg-ice p-4 text-center">
              <p className="font-[family-name:var(--font-heading)] text-base font-extrabold leading-tight text-navy sm:text-lg">{title}</p>
              <span className="rounded-full border border-line bg-white px-3 py-0.5 text-xs font-semibold text-slate">Preview image coming soon</span>
            </div>
          )}
        </div>
      </div>
      <div className="relative -mx-[6%] h-2.5 rounded-b-xl bg-[#aab5c3]">
        <span className="absolute left-1/2 top-0 h-1 w-[16%] -translate-x-1/2 rounded-b bg-[#7c8898]" />
      </div>
    </div>
  );
}
