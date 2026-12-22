import { useEffect, useId, useRef } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { Pause, Play } from "lucide-react";
import { keyOutline, seam, restHeight, pressDuration, pressHeight } from "./keycap";
import chip from "./assets/titanium-hub.webp";

function Wall({ height, layer, path, metal }) {
  const y = useTransform(height, v => -v * layer / 16);
  return (
    <motion.use href={path} style={{ y }} fill={metal}
      stroke={metal} strokeWidth="1.5" strokeLinejoin="round" />
  );
}

export default function TitaniumHub({ reduced, paused, onToggle }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g,"");
  const key = id + "-key", metal = id + "-metal", clip = id + "-clip";
  const playback = paused ? "Play service animations" : "Pause service animations";
  const height = useMotionValue(restHeight);
  const y = useTransform(height, v => -v);
  const light = useTransform(height, [1,19,58], [1,.83,.99]);
  const shadow = useTransform(height, [0,58], [.2,.86]);
  const animation = useRef(null);
  useEffect(() => {
    if (reduced) height.set(restHeight);
    return () => animation.current?.stop();
  }, [height, reduced]);
  function press() {
    if (reduced) return;
    animation.current?.stop();
    const from = height.get();
    animation.current = animate(0, 1, {duration:pressDuration, ease:"linear",
      onUpdate: t => height.set(pressHeight(from,t))});
  }
  function settle(to, down=false) {
    if (reduced) return;
    animation.current?.stop();
    animation.current = animate(height, to, down ? { duration:.1 } :
      { type:"spring", stiffness:350, damping:19, mass:.63 });
  }
  return (
    <>
      <div className="tt-hub" aria-hidden="true">
        <img alt="" src={chip} width="720" height="565" draggable="false" />
        <svg viewBox="0 0 720 565" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <defs>
            <path d={keyOutline} id={key} />
            <clipPath id={clip}><path d={keyOutline} /></clipPath>
            <linearGradient id={metal} x1="0" x2="1" y1="0" y2=".04">
              {["#cfd9e5","#334660","#8e9aac","#101d32","#b4d0ee","#253c66","#07142a","#52667d","#e2eeff","#384b68","#8392a7"].map((color,i) =>
                <stop key={i} offset={i/10} stopColor={color}/>)}
            </linearGradient>
          </defs>
          <g className="tt-seam">
            <path d={seam} stroke="#1164ff" strokeWidth="18" opacity=".26" />
            <path d={seam} stroke="#109eff" strokeWidth="8" />
            <path d={seam} stroke="#d4ffff" strokeWidth="4" />
          </g>
          <motion.g style={{ opacity: light }}>
            <path d={seam} stroke="#ed1539" pathLength="100" strokeDasharray="17 83"
              strokeDashoffset="-41.5" strokeWidth="24" opacity=".32" />
            <path d={seam} stroke="#ea0e2e" pathLength="100" strokeDasharray="17 83"
              strokeDashoffset="-41.5" strokeWidth="12" />
            <path d={seam} stroke="#ffd7d7" pathLength="100" strokeDasharray="16 84"
              strokeDashoffset="-42" strokeWidth="3" />
          </motion.g>
          <circle cx="82" cy="342" r="7.3" fill="#fe1138" />
          <circle cx="81" cy="341" r="3.6" fill="#ffd6e9" />
          <motion.use href={'#'+key} fill="#000714" stroke="#010612"
            strokeWidth="15" style={{ opacity:shadow }} transform="translate(0,7)" />
          <use href={'#'+key} fill="#050f1d" stroke="#506177" strokeWidth="7" />
          <use href={'#'+key} fill="#070b15" stroke="#020613" strokeWidth="4" />
          {Array.from({length:16}, (_,i) =>
            <Wall key={i} layer={i+1} height={height} path={'#'+key} metal={'url(#'+metal+')'} />)}
          <motion.g style={{ y }}>
            <use href={'#'+key} fill="#1c3251" stroke="#d3e6ff" strokeWidth="3.4" />
            <image href={chip} clipPath={'url(#'+clip+')'} width="720" height="565" />
          </motion.g>
        </svg>
      </div>
      <button type="button" aria-label={playback} title={playback}
        className="tt-pause" data-paused={paused}
        onPointerEnter={e => { if (e.pointerType !== 'touch') press(); }}
        onPointerDown={() => settle(1,true)}
        onPointerUp={e => settle(e.pointerType === 'touch' ? restHeight : 31)}
        onPointerLeave={() => settle(restHeight)}
        onPointerCancel={() => settle(restHeight)}
        onFocus={e => { if (e.target.matches(":focus-visible")) press(); }}
        onKeyDown={e => { if (e.key === ' ' || e.key === 'Enter') settle(1,true); }}
        onKeyUp={() => settle(restHeight)}
        onBlur={() => settle(restHeight)}
        onClick={onToggle}>
        <span>{paused ? <Play size={14} fill="currentColor" /> : <Pause size={14} fill="currentColor" />}</span>
      </button>
    </>
  );
}
