import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight, Pause, Play } from "lucide-react";
import { angle, lift, zoom, maxPitch, maxYaw, damp } from "./motion";
import { bindOpening, sampleOpening, openingEnd, connectedAt } from "./opening";
import stack from "./assets/layer-0.webp";
import web from "./assets/layer-1.webp";
import social from "./assets/layer-2.webp";
import search from "./assets/layer-3.webp";
import chip from "./assets/layer-4.webp";

import rack from "./assets/detail-0.webp";
import mobile from "./assets/detail-1.webp";
import networks from "./assets/detail-2.webp";
import growth from "./assets/detail-3.webp";

const renders = [stack, web, social, search];
const details = [rack, mobile, networks, growth];
// Adaptation of Magic UI Animated Beam. The two paths per service share
// the scene clock so the illumination stays in sync with the 3D motion.
// Copyright (c) Magic UI, MIT license in licenses/MagicUI.txt.
function AnimatedBeam({ index, active }) {
  const top = index < 2;
  const path = top
    ? "M 362 257 L 463 383 Q 475 398 475 414 V 446 Q 475 456 486 462 L 561 505"
    : "M 332 779 L 438 747 Q 452 739 452 724 V 644 Q 452 628 466 620 L 556 568";
  const edge = top
    ? "M 376 247 L 480 376 Q 492 390 492 407 V 439 Q 492 449 503 455 L 575 496"
    : "M 349 790 L 455 757 Q 469 749 469 734 V 654 Q 469 638 483 630 L 573 578";
  return (
    <g
      className="tt-beam"
      transform={index % 2 ? "translate(1200 0) scale(-1 1)" : undefined}
      fill="none"
      strokeLinecap="round"
    >
      <g className="tt-tracks" strokeDasharray="100 100">
        <path
          pathLength="100"
          d={edge}
          stroke="#86aeef"
          strokeWidth="2.2"
          strokeOpacity=".78"
        />
        <path
          pathLength="100"
          d={path}
          stroke="#afd3ff"
          strokeWidth="9"
          strokeOpacity=".45"
        />
        <path
          className="tt-wire"
          pathLength="100"
          d={path}
          stroke={active ? "#0858f8" : "#468df6"}
          strokeWidth={active ? 5.4 : 3.6}
          strokeOpacity=".87"
        />
        <path
          pathLength="100"
          d={path}
          stroke="#d3f5ff"
          strokeWidth="1.45"
          opacity=".95"
        />
        <g className="tt-current" opacity="0">
          <path
            pathLength="100"
            d={path}
            stroke="#1589ff"
            strokeWidth="27"
            strokeOpacity=".12"
          />
          <path
            pathLength="100"
            d={path}
            stroke="#0073ff"
            strokeWidth="12"
            strokeOpacity=".33"
          />
          <path pathLength="100" d={path} stroke="#04baff" strokeWidth="6.8" />
          <path pathLength="100" d={path} stroke="#e1ffff" strokeWidth="2.2" />
        </g>
      </g>
      <g
        className="tt-joint"
        transform={top ? "translate(475 438)" : "translate(452 686)"}
      >
        <circle r="13" fill="#1260ff" opacity={active ? 0.22 : 0.085} />
        <circle r="6.3" fill="#f4fbff" stroke="#5786d7" strokeWidth="1.5" />
        <circle r="3.8" fill="#175cf8" />
      </g>
      <g className="tt-head" opacity="0">
        <circle r="34" fill="#217fff" opacity=".075" />
        <circle r="22" fill="#008dff" opacity=".18" />
        <circle r="13" fill="#08bfff" opacity=".6" />
        <circle r="7.6" fill="#067bff" />
        <circle r="4.5" fill="#fff" />
      </g>
      <g className="tt-stream">
        <g className="tt-light" strokeDashoffset="60">
          <path
            pathLength="100"
            d={path}
            stroke="#15bfff"
            strokeOpacity=".22"
            strokeWidth="13"
            strokeDasharray="25 75"
          />
          <path
            pathLength="100"
            d={path}
            stroke="#17b9ff"
            strokeWidth="5.8"
            strokeDasharray="26 74"
          />
          <path
            pathLength="100"
            d={path}
            stroke="#064af4"
            strokeWidth="6.1"
            strokeDasharray="16 84"
          />
          <path
            pathLength="100"
            d={path}
            stroke="#0049ff"
            strokeWidth="10"
            strokeDasharray=".2 99.8"
          />
          <path
            pathLength="100"
            d={path}
            stroke="#f4fdff"
            strokeWidth="4"
            strokeDasharray="2.1 97.9"
          />
        </g>
        <path
          className="tt-return"
          pathLength="100"
          d={edge}
          stroke="#1673ff"
          strokeWidth="3.8"
          strokeDasharray="14 86"
          strokeDashoffset="50"
        />
      </g>
    </g>
  );
}

// One animation clock drives both the live viewport and the separate
// transparent 3D renders used while loading and on software-only devices.
function useStudio(region, logo, active, playing, reduced) {
  const config = useRef({ active, playing, reduced }),
    wake = useRef(null);
  useEffect(() => {
    config.current = { active, playing, reduced };
    wake.current?.();
  }, [active, playing, reduced]);
  useEffect(() => {
    const el = region.current,
      canvas = el.querySelector("canvas");
    const layers = el.querySelector(".tt-layers");
    const sprites = layers.querySelectorAll(".tt-sprite");
    const tiltPlanes = layers.querySelectorAll(".tt-gimbal");
    const targets = Array.from(el.querySelectorAll(".tt-service"));
    const tilt = targets.map(() => ({
      pitch: 0,
      yaw: 0,
      vPitch: 0,
      vYaw: 0,
      tx: 0,
      ty: 0,
    }));
    const lights = el.querySelectorAll(".tt-light"),
      returns = el.querySelectorAll(".tt-return");
    const shade = el.querySelectorAll(".tt-ground");
    const setOpening = bindOpening(el);
    let elapsed = 0,
      opening = true,
      skip = false;
    const revealForKeyboard = () => {
      skip = true;
      request();
    };
    el.addEventListener("focusin", revealForKeyboard);
    const levels = [0, 0, 0, 0],
      phase = [0.09, 0.035, 0.045, 0.115];
    let disposed = false,
      visible = true,
      frame = 0,
      previous = 0,
      time = 0,
      engine = null,
      live = false;
    function request() {
      if (!disposed && visible && !document.hidden && !frame)
        frame = requestAnimationFrame(draw);
    }
    wake.current = request;
    const resize = () => {
      if (engine) {
        const width = Math.min(
          1440,
          Math.max(
            1,
            Math.round(
              canvas.clientWidth *
                Math.min(2, Math.max(1.5, window.devicePixelRatio || 1)),
            ),
          ),
        );
        engine.size(width, Math.round((width * 5) / 6));
      }
      request();
    };
    function fallback() {
      layers.style.visibility = "visible";
      canvas.style.visibility = "hidden";
      live = false;
      const old = engine;
      engine = null;
      old?.dispose();
      request();
    }
    function enableGL(brand, setup) {
      if (disposed) return;
      const gl = canvas.getContext("webgl2", {
        alpha: true,
        antialias: true,
        powerPreference: "high-performance",
        preserveDrawingBuffer: false,
      });
      if (!gl) return;
      const info = gl.getExtension("WEBGL_debug_renderer_info");
      if (
        info &&
        /swiftshader|llvmpipe|software rasterizer/i.test(
          gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
        )
      )
        return;
      engine = setup(canvas, brand);
      resize();
    }
    function draw(now) {
      frame = 0;
      if (!visible || document.hidden || disposed) return;
      const ms = now - previous;
      if (
        engine &&
        ms <
          (opening ||
          config.current.active >= 0 ||
          levels.some((a) => a > 0.001)
            ? 14
            : 30)
      ) {
        request();
        return;
      }
      previous = now;
      const dt = Math.max(0, Math.min(0.08, ms * 0.001));
      const { playing, active, reduced } = config.current;
      // A single clock controls the launch and the regular hover loop. The
      // two never compete. Keyboard navigation and pause settle immediately.
      let pose = null;
      if (opening) {
        elapsed =
          skip || reduced || !playing
            ? openingEnd
            : Math.min(openingEnd, elapsed + dt);
        pose = sampleOpening(elapsed);
        setOpening(pose);
        opening = elapsed < openingEnd;
      }
      const idle = pose?.idle ?? 1;
      const enabled = elapsed >= connectedAt;
      const ease = 1 - Math.exp(-dt * 10.6);
      let moving = playing;
      if (playing) time += dt * idle;
      for (let i = 0; i < 4; i++) {
        const goal = Number(enabled && active === i);
        const travel = pose?.models[i];
        levels[i] += (goal - levels[i]) * ease;
        if (reduced || Math.abs(goal - levels[i]) < 0.001) levels[i] = goal;
        else moving = true;
        // Use model-local pointer targets. A rapid jump to another service
        // lets the first model spring home without inheriting the next tilt.
        const orientation = tilt[i];
        const toPitch = goal && !reduced ? orientation.ty * maxPitch : 0;
        const toYaw = goal && !reduced ? orientation.tx * maxYaw : 0;
        if (reduced) {
          orientation.pitch =
            orientation.yaw =
            orientation.vPitch =
            orientation.vYaw =
              0;
        } else {
          const pitchMoves = damp(orientation, "pitch", "vPitch", toPitch, dt);
          const yawMoves = damp(orientation, "yaw", "vYaw", toYaw, dt);
          moving = moving || pitchMoves || yawMoves;
        }
        const hover = levels[i],
          rise = Math.sin(angle(i, time)) * idle;
        if (playing && enabled)
          phase[i] =
            (phase[i] + (dt * (1 + 0.3 * hover)) / (i < 2 ? 2.12 : 2.76)) % 1;
        lights[i].setAttribute("stroke-dashoffset", phase[i] * 100);
        returns[i].setAttribute("stroke-dashoffset", -phase[i] * 100 - 39);
        // Floor shadows remain on the ground and broaden as the model rises.
        shade[i].style.transform =
          "translateX(calc(-50% + " +
          orientation.yaw * 8 +
          "%)) scale(" +
          (1 + 0.055 * rise + 0.061 * hover) +
          ")";
        shade[i].style.opacity =
          (travel?.shadow ?? 1) * (0.62 - rise * 0.14 - hover * 0.109);
        if (!live) {
          // 13.7 is the height of the orthographic view. Each layer occupies 48%.
          const offset = (-100 * lift(rise, hover) * 0.894427) / (13.7 * 0.48);
          const yaw = orientation.yaw + (travel?.yaw ?? 0);
          const pitch = orientation.pitch + (travel?.pitch ?? 0);
          const x = (100 * (travel?.x ?? 0)) / 0.4;
          const y = offset + (100 * (travel?.y ?? 0)) / 0.48;
          const scale = zoom(hover) * (travel?.scale ?? 1);
          tiltPlanes[i].style.transform =
            `rotateY(${yaw}rad) rotateX(${-pitch}rad) rotateZ(${-(travel?.roll ?? 0)}rad)`;
          sprites[i].style.transform =
            `translate3d(${x}%,${y}%,0) scale(${scale})`;
        }
      }
      if (engine) {
        try {
          engine.render(levels, time, tilt, -1, -1, pose);
          if (!live) {
            canvas.style.visibility = "visible";
            layers.style.visibility = "hidden";
            live = true;
          }
        } catch {
          fallback();
        }
      }
      if (moving) request();
    }
    // Read immutable hit areas, never the moving 3D meshes. The origin of
    // each two-axis tilt is the optical centre of its own model.
    const clamp = (f) => Math.min(1, Math.max(-1, f));
    const inputs = targets.map((target, i) => {
      const state = tilt[i];
      const update = (event) => {
        if (event.pointerType === "touch" || config.current.reduced) return;
        const bounds = target.getBoundingClientRect();
        const cy = [0.225, 0.232, 0.243, 0.241][i];
        state.tx = clamp(
          ((event.clientX - bounds.left) / bounds.width - 0.5) / 0.426,
        );
        state.ty = clamp(
          ((event.clientY - bounds.top) / bounds.height - (cy - 0.02) / 0.48) /
            0.363,
        );
        request();
      };
      const leave = () => {
        state.tx = state.ty = 0;
        request();
      };
      target.addEventListener("pointerenter", update);
      target.addEventListener("pointermove", update);
      target.addEventListener("pointerleave", leave);
      target.addEventListener("pointercancel", leave);
      return () => {
        target.removeEventListener("pointerenter", update);
        target.removeEventListener("pointermove", update);
        target.removeEventListener("pointerleave", leave);
        target.removeEventListener("pointercancel", leave);
      };
    });
    const sync = () => {
      if (visible && !document.hidden) {
        previous = performance.now() - 34;
        request();
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
      }
    };
    const ro = new ResizeObserver(resize);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    ro.observe(canvas);
    io.observe(el);
    document.addEventListener("visibilitychange", sync);

    canvas.addEventListener("webglcontextlost", fallback);
    const brand = new Image();
    brand.src = logo;
    // Three.js (Studio and Displays) loads only in the browser, after the page is up.
    // Until then, and on devices without hardware WebGL 2, the pre-rendered images show.
    Promise.all([brand.decode(), import("./Studio.js"), import("./Displays.js")])
      .then(([, studio, displays]) =>
        displays.prepareDisplays().then(() => enableGL(brand, studio.setup)),
      )
      .catch(() => {
        if (!disposed) fallback();
      });
    request();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      wake.current = null;
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", sync);
      el.removeEventListener("focusin", revealForKeyboard);
      inputs.forEach((disconnect) => disconnect());
      canvas.removeEventListener("webglcontextlost", fallback);
      engine?.dispose();
    };
  }, [logo, region]);
}

export default function Showcase({ services, url, reduced, logo }) {
  const [hover, setHover] = useState(-1);
  const [focus, setFocus] = useState(-1);
  const [paused, setPaused] = useState(reduced);
  const stage = useRef(null);
  useEffect(() => setPaused(reduced), [reduced]);
  const active = hover === -1 ? focus : hover;
  useStudio(stage, logo, active, !paused, reduced && paused);
  const playback = paused
    ? "Play service animations"
    : "Pause service animations";
  return (
    <nav
      className="tt-showcase"
      aria-label="Explore our services"
      ref={stage}
      data-sequence="charge"
    >
      <div className="tt-charge" aria-hidden="true" />
      <div className="tt-ring" aria-hidden="true" />
      {services.map((s, i) => (
        <div
          aria-hidden="true"
          key={s.link}
          className="tt-ground"
          style={{
            left: i % 2 ? "77.8%" : "22.2%",
            top: ["41.6%", "41.5%", "89.7%", "89.8%"][i],
          }}
        />
      ))}
      <svg className="tt-render" viewBox="0 0 1200 1000" aria-hidden="true">
        {services.map((s, i) => (
          <AnimatedBeam key={s.link} index={i} active={i === active} />
        ))}
      </svg>
      <div className="tt-render tt-layers" aria-hidden="true">
        {renders.map((src, i) => (
          <div
            key={services[i].link}
            className="tt-sprite"
            style={{
              top: i < 2 ? 0 : "48%",
              left: i % 2 ? "57.91667%" : "2.08333%",
              "--pivot-y": ["46.875%", "48.333%", "50.625%", "50.208%"][i],
            }}
          >
            <div className="tt-gimbal">
              <img src={src} alt="" width="768" height="768" decoding="async" fetchPriority="low" />
              <img
                className="tt-depth"
                src={details[i]}
                alt=""
                width="768"
                height="768"
                decoding="async"
                fetchPriority="low"
              />
            </div>
          </div>
        ))}
        <img className="tt-hub" alt="" src={chip} width="672" height="528" decoding="async" fetchPriority="low" />
      </div>
      <canvas
        aria-hidden="true"
        className="tt-render"
        style={{ visibility: "hidden" }}
      />
      {services.map((s, i) => (
        <a
          className="tt-service"
          key={s.link}
          href={url(s.link)}
          data-active={i === active}
          style={{
            "--x": i % 2 ? "77.8%" : "22.2%",
            "--y": i < 2 ? "2%" : "50%",
          }}
          onPointerEnter={(e) => {
            if (e.pointerType !== "touch") setHover(i);
          }}
          onPointerLeave={() => setHover(-1)}
          onPointerDown={(e) => {
            if (e.pointerType === "touch") setHover(i);
          }}
          onPointerUp={(e) => {
            if (e.pointerType === "touch") setHover(-1);
          }}
          onPointerCancel={() => setHover(-1)}
          onFocus={() => setFocus(i)}
          onBlur={() => setFocus(-1)}
        >
          <span>
            {s.name}
            <ArrowUpRight aria-hidden="true" size={16} strokeWidth={2.3} />
          </span>
        </a>
      ))}
      <motion.button
        type="button"
        aria-label={playback}
        title={playback}
        className="tt-pause"
        data-paused={paused}
        whileTap={reduced ? undefined : { scale: 0.97 }}
        onClick={() => setPaused((p) => !p)}
      >
        <span>
          {paused ? (
            <Play size={14} fill="currentColor" />
          ) : (
            <Pause size={14} fill="currentColor" />
          )}
        </span>
      </motion.button>
    </nav>
  );
}
