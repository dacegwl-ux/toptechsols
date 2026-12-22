
import { useEffect, useMemo, useRef, useState } from "react";
import { createPartClocks } from "./replay";
import { createServiceTaps, tapStrength } from "./serviceTaps";
import TitaniumHub from "./TitaniumHub";
import { ArrowUpRight } from "lucide-react";
import { loadParts } from "./parts";
import { software } from "./software";
import { angle, lift, zoom, maxPitch, maxYaw, damp } from "./motion";
import { bindOpening, sampleOpening, openingEnd, connectedAt } from "./opening";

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
          stroke={active ? "#e3203a" : "#1673ff"}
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
function useStudio(region, active, playing, reduced, preview) {
  const config = useRef({ active, playing, reduced, preview }),
    wake = useRef(null);
  useEffect(() => {
    config.current = { active, playing, reduced, preview };
    wake.current?.();
  }, [active, playing, reduced, preview]);
  useEffect(() => {
    const el = region.current,
      canvas = el.querySelector(".tt-webgl");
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
    const tickParts = createPartClocks();
    let art, drawSoftware;
    let selected = null, tapAge = 0;
    let elapsed = 0,
      opening = true,
      skip = false;
    const revealForKeyboard = () => {
      skip = true;
      engage();
    };
    el.addEventListener("focusin", revealForKeyboard);
    // Without hardware WebGL 2 the scene is drawn on the main thread, which is slow. There it
    // shows the finished scene and stays still until the visitor points at or taps it.
    let engaged = false;
    const engage = () => {
      engaged = true;
      request();
    };
    el.addEventListener("pointerenter", engage);
    el.addEventListener("pointerdown", engage);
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
      if (art && !drawSoftware) drawSoftware = software(layers, art);
      canvas.style.visibility = "hidden";
      live = false;
      const old = engine;
      engine = null;
      old?.dispose();
      request();
    }
    function enableGL(setup) {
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
      engine = setup(canvas, art);
      resize();
    }
    function draw(now) {
      frame = 0;
      if (!art || !visible || document.hidden || disposed) return;
      const ms = now - previous;
      if (
        engine
          ? ms <
            (opening ||
            config.current.active >= 0 ||
            levels.some((a) => a > 0.001)
              ? 14
              : 30)
          : ms < 32
      ) {
        request();
        return;
      }
      previous = now;
      const dt = Math.max(0, Math.min(0.08, ms * 0.001));
      const { playing: wanted, active, reduced, preview } = config.current;
      const playing = wanted && (!!engine || engaged);
      const tapped = preview !== null && preview !== selected;
      if (selected !== preview) {
        selected = preview;
        tapAge = 0;
      }
      if (preview && playing) tapAge += dt;
      // A single clock controls the launch and the regular hover loop. The
      // two never compete. Keyboard navigation and pause settle immediately.
      let pose = null;
      if (opening) {
        elapsed =
          skip || preview || reduced || !playing
            ? openingEnd
            : Math.min(openingEnd, elapsed + dt);
        pose = sampleOpening(elapsed);
        opening = elapsed < openingEnd;
        setOpening(pose);
      }
      const clocks = tickParts(
        dt, active, !opening && playing && !reduced, elapsed, tapped,
      );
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
        const touch = preview?.index === i && playing ? preview : null;
        const strength = touch ? tapStrength(tapAge) : 1;
        const toPitch = goal && !reduced
          ? (touch ?? orientation).ty * maxPitch * strength : 0;
        const toYaw = goal && !reduced
          ? (touch ?? orientation).tx * maxYaw * strength : 0;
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
        if (!live && drawSoftware) {
          drawSoftware(i, clocks[i], time, hover, orientation);
          // Convert the original lift distance into the local 48% canvas height.
          const offset = (-100 * lift(rise) * 0.894427) / (13.7 * 0.48);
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
          engine.render(levels, time, tilt, pose, clocks);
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
    // The flat (2D) version of the scene draws first. Three.js (Studio.js) loads afterwards,
    // only in the browser, and takes over on devices with hardware WebGL 2.
    // Three.js (Studio.js) loads only in the browser, after the page is up.
    // Only devices with hardware WebGL 2 download Three.js at all.
    const hardware = (() => {
      try {
        const gl = canvas.getContext("webgl2");
        const info = gl?.getExtension("WEBGL_debug_renderer_info");
        return !!gl && !(
          info &&
          /swiftshader|llvmpipe|software rasterizer/i.test(
            gl.getParameter(info.UNMASKED_RENDERER_WEBGL),
          )
        );
      } catch {
        return false;
      }
    })();
    loadParts()
      .then((images) =>
        hardware
          ? import("./Studio.js").then(
              ({ setup }) => [images, setup],
              () => [images, null],
            )
          : [images, null],
      )
      .then(([images, setup]) => {
        if (disposed) return;
        art = images;
        try {
          if (setup) enableGL(setup);
        } catch {
          fallback();
        }
        if (!engine && !drawSoftware) drawSoftware = software(layers, art);
        previous = performance.now() - 17;
        request();
      })
      .catch(() => {});
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      wake.current = null;
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", sync);
      el.removeEventListener("focusin", revealForKeyboard);
      el.removeEventListener("pointerenter", engage);
      el.removeEventListener("pointerdown", engage);
      inputs.forEach((disconnect) => disconnect());
      canvas.removeEventListener("webglcontextlost", fallback);
      engine?.dispose();
    };
  }, [region]);
}

export default function Showcase({ services, url, reduced }) {
  const [hover, setHover] = useState(-1);
  const [focus, setFocus] = useState(-1);
  const [paused, setPaused] = useState(reduced);
  const stage = useRef(null);
  useEffect(() => setPaused(reduced), [reduced]);
  const [preview, setPreview] = useState(null);
  const taps = useMemo(() => createServiceTaps(setPreview), []);
  useEffect(() => {
    const outside = (e) => {
      const link = e.target.closest?.(".tt-service");
      if (!link || !stage.current?.contains(link)) taps.clear();
    };
    const keyboard = (e) => {
      if (e.key === "Escape" || e.key === "Tab") taps.clear();
    };
    const down = window.PointerEvent ? "pointerdown" : "touchstart";
    document.addEventListener(down, outside, true);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", keyboard);
    window.addEventListener("pagehide", taps.clear);
    return () => {
      document.removeEventListener(down, outside, true);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", keyboard);
      window.removeEventListener("pagehide", taps.clear);
    };
  }, [taps]);
  const active = preview?.index ?? (hover === -1 ? focus : hover);
  useStudio(stage, active, !paused, reduced && paused, preview);
  return (
    <nav
      className="tt-showcase"
      aria-label="Explore our services"
      ref={stage}
      data-sequence="charge"
      data-preview={preview ? "true" : undefined}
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
        {services.map((service, i) => (
          <div
            key={service.link}
            className="tt-sprite"
            style={{
              top: i < 2 ? 0 : "48%",
              left: i % 2 ? "57.91667%" : "2.08333%",
              "--pivot-y": ["46.875%", "48.333%", "50.625%", "50.208%"][i],
            }}
          >
            <div className="tt-gimbal">
              <canvas className="tt-partcanvas" width="704" height="704" />
            </div>
          </div>
        ))}
      </div>
      <canvas
        aria-hidden="true"
        className="tt-render tt-webgl"
        style={{ visibility: "hidden" }}
      />
      {services.map((s, i) => (
        <a
          className="tt-service"
          key={s.link}
          href={url(s.link)}
          data-active={i === active}
          data-selected={preview?.index === i || undefined}
          style={{
            "--x": i % 2 ? "77.8%" : "22.2%",
            "--y": i < 2 ? "2%" : "50%",
          }}
          onPointerEnter={(e) => {
            if (e.pointerType === "touch") return;
            taps.clear();
            setHover(i);
          }}
          onPointerLeave={(e) => {
            if (e.pointerType !== "touch") setHover(-1);
          }}
          onPointerDown={(e) => {
            if (!e.isPrimary) return taps.cancel();
            taps.begin(i, e.pointerType, e);
            if (e.pointerType === "touch") {
              setHover(-1);
              setFocus(-1);
            }
          }}
          onTouchStart={(e) => {
            if (e.touches.length > 1) taps.cancel();
            else if (!window.PointerEvent) taps.begin(i, "touch", e.touches[0]);
          }}
          onPointerCancel={taps.cancel}
          onTouchCancel={taps.cancel}
          onClick={(e) => taps.activate(i, e)}
          onFocus={(e) => {
            if (e.currentTarget.matches(":focus-visible")) setFocus(i);
          }}
          onBlur={() => setFocus(-1)}
        >
          <span>
            {s.name}
            <ArrowUpRight aria-hidden="true" size={16} strokeWidth={2.3} />
          </span>
        </a>
      ))}
      <div className="tt-tap-hint" role="status" aria-live="polite" aria-atomic="true">
        {preview && (
          <>
            Tap again to open {services[preview.index].name}
            <ArrowUpRight aria-hidden="true" size={15} strokeWidth={2.2} />
          </>
        )}
      </div>
      <TitaniumHub reduced={reduced} paused={paused} onToggle={() => setPaused(p => !p)} />
    </nav>
  );
}
