// ABOUTME: Arc Search promotional video — cinematic motion design with creative transitions
// ABOUTME: 30 seconds, 1080x1080, 3D transforms, shockwaves, word-by-word text, floating orbs

import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
} from "remotion";

const FPS = 30;
const FONT =
  "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', system-ui, sans-serif";

const C = {
  bg: "#0c0e1a",
  surface: "#161a2e",
  border: "#2a3050",
  accent: "#7c3aed",
  accentBright: "#a78bfa",
  accentGlow: "rgba(124, 58, 237, 0.25)",
  accentDeep: "rgba(124, 58, 237, 0.08)",
  text: "#e8ecf4",
  textMuted: "#8892a8",
  textDim: "#505872",
  blue: "#3b82f6",
  purple: "#8b5cf6",
  red: "#ef4444",
};

// ─── ANIMATED GRADIENT BACKGROUND ───

const GradientBg: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const x1 = 50 + Math.sin(t * 0.3) * 20;
  const y1 = 40 + Math.cos(t * 0.2) * 25;
  const x2 = 30 + Math.cos(t * 0.4) * 25;
  const y2 = 70 + Math.sin(t * 0.25) * 20;
  const x3 = 70 + Math.sin(t * 0.35 + 2) * 15;
  const y3 = 30 + Math.cos(t * 0.15 + 1) * 20;

  return (
    <AbsoluteFill>
      <div style={{ position: "absolute", inset: 0, background: C.bg }} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 70% 60% at ${x1}% ${y1}%, rgba(124,58,237,0.15), transparent 70%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 60% 50% at ${x2}% ${y2}%, rgba(59,130,246,0.10), transparent 65%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse 50% 45% at ${x3}% ${y3}%, rgba(139,92,246,0.08), transparent 60%)`,
        }}
      />
    </AbsoluteFill>
  );
};

// ─── FLOATING ORBS ───

const FloatingOrbs: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const orbs = [
    { bx: 18, by: 22, size: 320, sp: 0.15, ph: 0, col: C.accent },
    { bx: 78, by: 58, size: 260, sp: 0.2, ph: 2, col: C.blue },
    { bx: 42, by: 82, size: 290, sp: 0.12, ph: 4, col: C.purple },
    { bx: 88, by: 12, size: 210, sp: 0.18, ph: 1, col: C.accent },
    { bx: 8, by: 62, size: 240, sp: 0.14, ph: 3, col: C.blue },
  ];
  return (
    <>
      {orbs.map((o, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${o.bx + Math.sin(t * o.sp + o.ph) * 12}%`,
            top: `${o.by + Math.cos(t * o.sp * 0.7 + o.ph) * 10}%`,
            width: o.size,
            height: o.size,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${o.col}14, ${o.col}06 40%, transparent 70%)`,
            transform: "translate(-50%,-50%)",
            pointerEvents: "none",
          }}
        />
      ))}
    </>
  );
};

// ─── PARTICLE FIELD ───

const particles = Array.from({ length: 35 }, (_, i) => ({
  x: (i * 37 + 13) % 100,
  y: (i * 61 + 29) % 100,
  size: 1.5 + (i % 3) * 0.7,
  speed: 0.3 + (i % 5) * 0.12,
  phase: i * 1.7,
  opacity: 0.12 + (i % 4) * 0.06,
}));

const ParticleField: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <>
      {particles.map((p, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: `${p.x + Math.sin(frame * 0.01 * p.speed + p.phase) * 3}%`,
            top: `${((p.y - frame * 0.03 * p.speed + 200) % 120) - 10}%`,
            width: p.size,
            height: p.size,
            borderRadius: "50%",
            background: C.accentBright,
            opacity: p.opacity,
            pointerEvents: "none",
          }}
        />
      ))}
    </>
  );
};

// ─── ORBIT RINGS ───

const OrbitRings: React.FC = () => {
  const frame = useCurrentFrame();
  const r = frame * 0.25;
  return (
    <>
      {[
        { size: 650, col: C.accent, speed: 1, width: 1 },
        { size: 850, col: C.blue, speed: -0.7, width: 0.5 },
        { size: 500, col: C.purple, speed: 0.5, width: 0.5 },
      ].map((ring, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: ring.size,
            height: ring.size,
            borderRadius: "50%",
            border: `${ring.width}px solid ${ring.col}10`,
            transform: `translate(-50%,-50%) rotate(${r * ring.speed}deg)`,
            pointerEvents: "none",
          }}
        />
      ))}
    </>
  );
};

// ─── GRAIN + VIGNETTE ───

const GrainOverlay: React.FC = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      opacity: 0.03,
      mixBlendMode: "overlay",
    }}
  >
    <svg width="100%" height="100%">
      <filter id="grain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.75"
          numOctaves="4"
        />
      </filter>
      <rect width="100%" height="100%" filter="url(#grain)" />
    </svg>
  </div>
);

const Vignette: React.FC = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      background:
        "radial-gradient(ellipse 70% 70% at 50% 50%, transparent 40%, rgba(0,0,0,0.5) 100%)",
    }}
  />
);

// ─── SHOCKWAVE ───

const Shockwave: React.FC<{
  trigger: number;
  x?: string;
  y?: string;
  color?: string;
  maxSize?: number;
  dur?: number;
}> = ({
  trigger,
  x = "50%",
  y = "50%",
  color = C.accentBright,
  maxSize = 500,
  dur = 18,
}) => {
  const frame = useCurrentFrame();
  if (frame < trigger || frame > trigger + dur) return null;
  const local = frame - trigger;
  const p = local / dur;
  const size = p * maxSize;
  const bw = Math.max(0.5, 3 * (1 - p));
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y,
        transform: "translate(-50%,-50%)",
        width: size,
        height: size,
        borderRadius: "50%",
        border: `${bw}px solid ${color}`,
        opacity: (1 - p) * 0.5,
        boxShadow: `0 0 ${20 * (1 - p)}px ${color}, inset 0 0 ${10 * (1 - p)}px ${color}`,
        pointerEvents: "none",
      }}
    />
  );
};

// ─── LIGHT SWEEP ───

const LightSweep: React.FC<{
  trigger: number;
  dur?: number;
  angle?: number;
}> = ({ trigger, dur = 20, angle = 105 }) => {
  const frame = useCurrentFrame();
  if (frame < trigger || frame > trigger + dur) return null;
  const p = (frame - trigger) / dur;
  const x = interpolate(p, [0, 1], [-30, 130]);
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: `linear-gradient(${angle}deg, transparent ${x - 15}%, rgba(255,255,255,0.06) ${x - 5}%, rgba(255,255,255,0.12) ${x}%, rgba(255,255,255,0.06) ${x + 5}%, transparent ${x + 15}%)`,
        pointerEvents: "none",
      }}
    />
  );
};

// ─── SCENE WRAPPER WITH CREATIVE TRANSITIONS ───

type TxType =
  | "zoomRotate"
  | "slide3D"
  | "expandCenter"
  | "flip"
  | "dropIn"
  | "none";

const SceneWrap: React.FC<{
  enter?: TxType;
  exit?: TxType;
  children: React.ReactNode;
}> = ({ enter = "zoomRotate", exit = "zoomRotate", children }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const enterP = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 80 },
    durationInFrames: 15,
  });

  const exitStart = durationInFrames - 10;
  const exitP =
    frame >= exitStart
      ? spring({
          frame: frame - exitStart,
          fps,
          config: { damping: 30, stiffness: 200 },
          durationInFrames: 10,
        })
      : 0;

  const tx = (type: TxType, v: number, isExit: boolean) => {
    switch (type) {
      case "zoomRotate": {
        const s = 1 - v * 0.4;
        const r = v * (isExit ? 12 : -8);
        return `scale(${s}) rotate(${r}deg)`;
      }
      case "slide3D": {
        const d = isExit ? -1 : 1;
        return `perspective(1200px) translateX(${v * 70 * d}%) rotateY(${v * 20 * d}deg)`;
      }
      case "expandCenter":
        return isExit
          ? `scale(${1 + v * 1.8})`
          : `scale(${1 - v * 0.6})`;
      case "flip":
        return `perspective(1200px) rotateY(${v * (isExit ? 90 : -90)}deg)`;
      case "dropIn": {
        const d = isExit ? 1 : -1;
        return `perspective(1200px) translateY(${v * 50 * d}%) rotateX(${v * 18 * d}deg)`;
      }
      case "none":
        return "";
    }
  };

  let transform = "";
  let opacity = 1;

  if (enterP < 0.99) {
    const v = 1 - enterP;
    opacity = enterP;
    transform = tx(enter, v, false);
  }
  if (exitP > 0.01) {
    opacity = 1 - exitP;
    transform = tx(exit, exitP, true);
  }

  return (
    <AbsoluteFill
      style={{
        transform: transform || undefined,
        opacity: Math.max(0, opacity),
        transformOrigin: "center center",
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

// ─── WORD-BY-WORD TEXT ───

const WordByWord: React.FC<{
  text: string;
  delay?: number;
  stagger?: number;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  top?: string;
  glow?: string;
  rotate?: boolean;
}> = ({
  text,
  delay = 0,
  stagger = 4,
  fontSize = 64,
  fontWeight = 700,
  color = C.text,
  top = "50%",
  glow,
  rotate = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(" ");

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: "50%",
        transform: "translate(-50%,-50%)",
        width: "88%",
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: `0 ${fontSize * 0.22}px`,
      }}
    >
      {words.map((word, i) => {
        const d = delay + i * stagger;
        const e = spring({
          frame: frame - d,
          fps,
          config: { damping: 11, stiffness: 120 },
          durationInFrames: Math.round(fps * 0.5),
        });
        const ty = interpolate(e, [0, 1], [50, 0], {
          extrapolateRight: "clamp",
        });
        const sc = interpolate(e, [0, 1], [0.5, 1], {
          extrapolateRight: "clamp",
        });
        const rot = rotate
          ? interpolate(e, [0, 1], [-8, 0], { extrapolateRight: "clamp" })
          : 0;

        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              fontSize,
              fontWeight,
              color,
              fontFamily: FONT,
              letterSpacing: "-0.03em",
              lineHeight: 1.15,
              opacity: e,
              transform: `translateY(${ty}px) scale(${sc}) rotate(${rot}deg)`,
              textShadow: glow
                ? `0 0 30px ${glow}, 0 0 60px ${glow}`
                : undefined,
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

// ─── IMPACT TEXT (slam in with bounce + screen shake) ───

const ImpactText: React.FC<{
  text: string;
  delay?: number;
  fontSize?: number;
  color?: string;
  glow?: string;
  top?: string;
}> = ({
  text,
  delay = 0,
  fontSize = 88,
  color = C.text,
  glow,
  top = "50%",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const slam = spring({
    frame: frame - delay,
    fps,
    config: { damping: 8, stiffness: 200 },
    durationInFrames: Math.round(fps * 0.6),
  });

  const scale = interpolate(slam, [0, 1], [2.8, 1], {
    extrapolateRight: "clamp",
  });
  const shakeAmt = Math.max(0, (1 - slam) * 8);
  const sx = Math.sin(frame * 3.5) * shakeAmt;
  const sy = Math.cos(frame * 4.5) * shakeAmt;
  const flashOp = interpolate(slam, [0, 0.3, 1], [0, 0.35, 0], {
    extrapolateRight: "clamp",
  });

  return (
    <>
      {flashOp > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: glow || "rgba(255,255,255,0.08)",
            opacity: flashOp,
            pointerEvents: "none",
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          top,
          left: "50%",
          width: "92%",
          transform: `translate(-50%,-50%) scale(${scale}) translate(${sx}px,${sy}px)`,
          opacity: slam,
          textAlign: "center",
        }}
      >
        <span
          style={{
            fontSize,
            fontWeight: 900,
            color,
            fontFamily: FONT,
            letterSpacing: "-0.04em",
            lineHeight: 1,
            display: "block",
            textShadow: glow
              ? `0 0 40px ${glow}, 0 0 80px ${glow}, 0 0 120px ${glow}`
              : undefined,
          }}
        >
          {text}
        </span>
      </div>
    </>
  );
};

// ─── GLOW TEXT (for simpler uses) ───

const GlowText: React.FC<{
  text: string;
  delay?: number;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  glow?: string;
  glowSize?: number;
  top?: string;
}> = ({
  text,
  delay = 0,
  fontSize = 64,
  fontWeight = 700,
  color = C.text,
  glow,
  glowSize = 40,
  top = "50%",
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const entrance = spring({
    frame: frame - delay,
    fps,
    config: { damping: 18, stiffness: 80 },
    durationInFrames: Math.round(fps * 0.7),
  });
  const exitStart = durationInFrames - fps * 0.35;
  const exit = spring({
    frame,
    fps,
    delay: exitStart,
    config: { damping: 200 },
    durationInFrames: Math.round(fps * 0.35),
  });
  const progress = entrance - exit;
  const ty = interpolate(entrance, [0, 1], [30, 0], {
    extrapolateRight: "clamp",
  });
  const glowPulse = glow
    ? glowSize + Math.sin((frame - delay) / 8) * (glowSize * 0.4)
    : 0;

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: "50%",
        width: "88%",
        transform: `translate(-50%,-50%) translateY(${ty}px)`,
        opacity: Math.max(0, progress),
        textAlign: "center",
      }}
    >
      <span
        style={{
          fontSize,
          fontWeight,
          color,
          fontFamily: FONT,
          letterSpacing: "-0.025em",
          lineHeight: 1.08,
          display: "block",
          textShadow: glow
            ? `0 0 ${glowPulse}px ${glow}, 0 0 ${glowPulse * 2.5}px ${glow}`
            : undefined,
        }}
      >
        {text}
      </span>
    </div>
  );
};

// ─── TYPEWRITER WITH BLINKING CURSOR ───

const TypewriterLine: React.FC<{
  text: string;
  startFrame: number;
  cps?: number;
  fontSize?: number;
  color?: string;
  cursorColor?: string;
  top?: string;
  align?: "center" | "left";
  left?: string;
  width?: string;
}> = ({
  text,
  startFrame,
  cps = 18,
  fontSize = 28,
  color = C.text,
  cursorColor = C.accentBright,
  top = "50%",
  align = "center",
  left = "50%",
  width = "85%",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const local = Math.max(0, frame - startFrame);
  const fpc = fps / cps;
  const chars = Math.min(text.length, Math.floor(local / fpc));
  const visible = text.slice(0, chars);
  const done = chars >= text.length;
  const cursorOn = !done && Math.floor(local / (fps / 4)) % 2 === 0;
  const doneCursor = done && Math.floor(local / (fps / 2)) % 2 === 0;

  if (frame < startFrame) return null;

  return (
    <div
      style={{
        position: "absolute",
        top,
        left,
        transform:
          align === "center" ? "translate(-50%,-50%)" : "translateY(-50%)",
        textAlign: align,
        width,
      }}
    >
      <span
        style={{
          fontSize,
          fontWeight: 400,
          color,
          fontFamily: FONT,
          letterSpacing: "-0.01em",
        }}
      >
        {visible}
      </span>
      {(cursorOn || doneCursor) && (
        <span
          style={{
            display: "inline-block",
            width: 2,
            height: fontSize * 0.75,
            background: cursorColor,
            marginLeft: 2,
            verticalAlign: "middle",
            boxShadow: `0 0 8px ${cursorColor}, 0 0 16px ${cursorColor}`,
          }}
        />
      )}
    </div>
  );
};

// ─── ANIMATED KEY PRESS ───

const KeyPress: React.FC<{
  label: string;
  delay?: number;
  pressFrame?: number;
  top: string;
  left?: string;
  size?: "sm" | "md" | "lg";
}> = ({ label, delay = 0, pressFrame, top, left = "50%", size = "md" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrance = spring({
    frame: frame - delay,
    fps,
    config: { damping: 12, stiffness: 130 },
    durationInFrames: Math.round(fps * 0.5),
  });

  // 3D entrance — keys fly in with rotation
  const entryRotX = interpolate(entrance, [0, 1], [-35, 0], {
    extrapolateRight: "clamp",
  });
  const entryTy = interpolate(entrance, [0, 1], [-30, 0], {
    extrapolateRight: "clamp",
  });

  let pressScale = 1;
  let flashOpacity = 0;
  let borderGlow = 0;
  let tiltX = 0;
  if (pressFrame !== undefined && frame >= pressFrame) {
    const pl = frame - pressFrame;
    const pd = spring({
      frame: pl,
      fps,
      config: { damping: 30, stiffness: 300 },
      durationInFrames: 4,
    });
    const pu = spring({
      frame: pl - 4,
      fps,
      config: { damping: 12, stiffness: 150 },
      durationInFrames: 8,
    });
    pressScale = 1 - pd * 0.15 + pu * 0.15;
    flashOpacity = Math.max(0, pd * 1.0 - pu * 0.7);
    borderGlow = pd * 50;
    tiltX = pd * 8 - pu * 8;
  }

  const sizes = {
    sm: { fs: 18, px: 14, py: 8, br: 10 },
    md: { fs: 24, px: 22, py: 12, br: 12 },
    lg: { fs: 30, px: 28, py: 14, br: 14 },
  };
  const s = sizes[size];

  return (
    <div
      style={{
        position: "absolute",
        top,
        left,
        transform: `translate(-50%,-50%) perspective(600px) rotateX(${entryRotX + tiltX}deg) translateY(${entryTy}px) scale(${interpolate(entrance, [0, 1], [0.5, 1], { extrapolateRight: "clamp" }) * pressScale})`,
        opacity: entrance,
      }}
    >
      {flashOpacity > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: -14,
            borderRadius: s.br + 14,
            background: `radial-gradient(ellipse, ${C.accentBright}${Math.round(flashOpacity * 45).toString(16).padStart(2, "0")}, transparent 70%)`,
            boxShadow: `0 0 ${borderGlow}px ${C.accent}, 0 0 ${borderGlow * 2}px ${C.accentGlow}`,
            pointerEvents: "none",
          }}
        />
      )}
      <div
        style={{
          fontSize: s.fs,
          fontWeight: 700,
          color: C.text,
          fontFamily: FONT,
          background:
            "linear-gradient(180deg, #232845 0%, #1a1e38 60%, #14172c 100%)",
          border: "1.5px solid rgba(255,255,255,0.15)",
          borderBottom: "3px solid rgba(0,0,0,0.4)",
          borderRadius: s.br,
          padding: `${s.py}px ${s.px}px`,
          boxShadow: [
            "0 1px 0 rgba(255,255,255,0.05) inset",
            "0 4px 12px rgba(0,0,0,0.5)",
            `0 0 ${borderGlow}px ${C.accentGlow}`,
          ].join(", "),
          whiteSpace: "nowrap" as const,
          letterSpacing: "0.02em",
          textShadow:
            flashOpacity > 0 ? `0 0 12px ${C.accentBright}` : undefined,
        }}
      >
        {label}
      </div>
    </div>
  );
};

// ─── SEARCH BAR WITH LIVE TYPING ───

const LiveSearchBar: React.FC<{
  typedText: string;
  typeStart: number;
  cps?: number;
  badge?: { text: string; color: string };
  chip?: { text: string };
  placeholder?: string;
  delay?: number;
  top?: string;
  focused?: boolean;
}> = ({
  typedText,
  typeStart,
  cps = 15,
  badge,
  chip,
  delay = 0,
  top = "42%",
  placeholder = "Search tabs, history, bookmarks...",
  focused = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({
    frame: frame - delay,
    fps,
    config: { damping: 14, stiffness: 80 },
    durationInFrames: Math.round(fps * 0.6),
  });
  // 3D entrance — bar rotates in from above
  const rotX = interpolate(entrance, [0, 1], [-25, 0], {
    extrapolateRight: "clamp",
  });
  const ty = interpolate(entrance, [0, 1], [-40, 0], {
    extrapolateRight: "clamp",
  });
  const sc = interpolate(entrance, [0, 1], [0.85, 1], {
    extrapolateRight: "clamp",
  });

  const local = Math.max(0, frame - typeStart);
  const fpc = fps / cps;
  const chars = Math.min(typedText.length, Math.floor(local / fpc));
  const visible = frame >= typeStart ? typedText.slice(0, chars) : "";
  const typing = frame >= typeStart && chars < typedText.length;
  const cursorOn = typing && Math.floor(local / (fps / 4)) % 2 === 0;
  const idleCursor =
    !typing && frame >= typeStart && Math.floor(local / (fps / 2)) % 2 === 0;
  const focusPulse = focused ? 3 + Math.sin(frame / 10) * 1 : 0;

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: "50%",
        width: "82%",
        transform: `translate(-50%,-50%) perspective(800px) rotateX(${rotX}deg) translateY(${ty}px) scale(${sc})`,
        opacity: entrance,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          background: C.surface,
          borderRadius: 20,
          padding: "24px 28px",
          border: focused
            ? `2px solid ${C.accent}`
            : `1px solid ${C.border}`,
          boxShadow: focused
            ? `0 0 0 ${focusPulse}px ${C.accentGlow}, 0 0 60px rgba(124,58,237,0.1), 0 16px 48px rgba(0,0,0,0.4)`
            : "0 8px 32px rgba(0,0,0,0.3)",
        }}
      >
        {badge && (
          <span
            style={{
              fontSize: 14,
              fontWeight: 700,
              padding: "5px 14px",
              borderRadius: 8,
              background: `${badge.color}15`,
              color: badge.color,
              border: `1px solid ${badge.color}30`,
              flexShrink: 0,
              fontFamily: FONT,
            }}
          >
            {badge.text}
          </span>
        )}
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke={C.textMuted}
          strokeWidth="2"
          style={{ flexShrink: 0 }}
        >
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
        <div style={{ flex: 1, display: "flex", alignItems: "center" }}>
          <span
            style={{
              fontSize: 24,
              fontWeight: 400,
              fontFamily: FONT,
              letterSpacing: "-0.01em",
              color: visible ? C.text : C.textDim,
            }}
          >
            {visible || placeholder}
          </span>
          {(cursorOn || idleCursor) && (
            <span
              style={{
                display: "inline-block",
                width: 2,
                height: 22,
                background: C.accentBright,
                marginLeft: 1,
                boxShadow: `0 0 6px ${C.accentBright}`,
              }}
            />
          )}
        </div>
        {chip && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              fontSize: 14,
              fontWeight: 500,
              color: C.textMuted,
              fontFamily: FONT,
              flexShrink: 0,
            }}
          >
            <span>{chip.text}</span>
            <span
              style={{
                fontSize: 12,
                color: C.textDim,
                fontFamily: FONT,
                background: "rgba(255,255,255,0.05)",
                border: "1px solid rgba(255,255,255,0.08)",
                borderRadius: 4,
                padding: "2px 7px",
              }}
            >
              Tab
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── RESULT ROW ───

const ResultRow: React.FC<{
  title: string;
  url: string;
  badge: string;
  badgeColor: string;
  selected?: boolean;
  delay?: number;
  top: string;
  fromRight?: boolean;
}> = ({
  title,
  url,
  badge,
  badgeColor,
  selected = false,
  delay = 0,
  top,
  fromRight = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrance = spring({
    frame: frame - delay,
    fps,
    config: { damping: 14, stiffness: 100 },
    durationInFrames: Math.round(fps * 0.45),
  });
  const dir = fromRight ? 1 : -1;
  const tx = interpolate(entrance, [0, 1], [30 * dir, 0], {
    extrapolateRight: "clamp",
  });
  const rot = interpolate(entrance, [0, 1], [2 * dir, 0], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: "9%",
        right: "9%",
        opacity: entrance,
        transform: `translateX(${tx}px) rotate(${rot}deg)`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "14px 20px",
          borderRadius: 12,
          background: selected ? C.accentDeep : "transparent",
          border: selected
            ? "1px solid rgba(124,58,237,0.15)"
            : "1px solid transparent",
        }}
      >
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: 7,
            flexShrink: 0,
            background: `linear-gradient(135deg, ${badgeColor}30, ${badgeColor}10)`,
            border: `1px solid ${badgeColor}20`,
          }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: 18,
              fontWeight: 500,
              color: C.text,
              fontFamily: FONT,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: 13,
              color: C.textDim,
              fontFamily: FONT,
              marginTop: 2,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {url}
          </div>
        </div>
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            textTransform: "uppercase" as const,
            letterSpacing: "0.05em",
            padding: "4px 12px",
            borderRadius: 6,
            color: badgeColor,
            background: `${badgeColor}14`,
            fontFamily: FONT,
            flexShrink: 0,
          }}
        >
          {badge}
        </span>
        {selected && (
          <span
            style={{
              fontSize: 12,
              color: C.textDim,
              fontFamily: FONT,
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.06)",
              borderRadius: 4,
              padding: "2px 6px",
              flexShrink: 0,
            }}
          >
            enter
          </span>
        )}
      </div>
    </div>
  );
};

// ─── SCENE LABEL ───

const SceneLabel: React.FC<{ text: string; delay?: number }> = ({
  text,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entrance = spring({
    frame: frame - delay,
    fps,
    config: { damping: 15, stiffness: 120 },
    durationInFrames: Math.round(fps * 0.4),
  });
  const width = interpolate(entrance, [0, 1], [0, 100], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top: 52,
        left: "50%",
        transform: "translateX(-50%)",
        opacity: entrance,
        display: "flex",
        alignItems: "center",
        gap: 12,
      }}
    >
      <div
        style={{
          width: `${width * 0.3}px`,
          height: 1,
          background: `linear-gradient(90deg, transparent, ${C.accentBright})`,
        }}
      />
      <span
        style={{
          fontSize: 14,
          fontWeight: 600,
          color: C.accentBright,
          fontFamily: FONT,
          letterSpacing: "0.15em",
          textTransform: "uppercase" as const,
        }}
      >
        {text}
      </span>
      <div
        style={{
          width: `${width * 0.3}px`,
          height: 1,
          background: `linear-gradient(90deg, ${C.accentBright}, transparent)`,
        }}
      />
    </div>
  );
};

// ─── GLOW LINE ───

const GlowLine: React.FC<{ delay?: number; top?: string }> = ({
  delay = 0,
  top = "50%",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const w = spring({
    frame: frame - delay,
    fps,
    config: { damping: 20, stiffness: 60 },
    durationInFrames: Math.round(fps * 0.8),
  });
  return (
    <div
      style={{
        position: "absolute",
        top,
        left: "50%",
        transform: "translate(-50%,-50%)",
        width: `${w * 60}%`,
        height: 2,
        background: `linear-gradient(90deg, transparent, ${C.accent}, transparent)`,
        boxShadow: `0 0 20px ${C.accentGlow}`,
      }}
    />
  );
};

// ─── MAIN COMPOSITION ───

export const ArcSearchPromo: React.FC = () => {
  const frame = useCurrentFrame();

  // Subtle camera breathing
  const breathe = 1 + Math.sin(frame * 0.025) * 0.004;

  return (
    <AbsoluteFill style={{ backgroundColor: C.bg, overflow: "hidden" }}>
      {/* Persistent background layers */}
      <GradientBg />
      <OrbitRings />
      <FloatingOrbs />
      <ParticleField />

      {/* All scenes wrapped in camera breathing */}
      <AbsoluteFill
        style={{
          transform: `scale(${breathe})`,
          transformOrigin: "center center",
        }}
      >
        {/* ═══ SCENE 1: THE PAIN (0–4s) ═══ */}
        <Sequence from={0} durationInFrames={4 * FPS}>
          <SceneWrap enter="expandCenter" exit="zoomRotate">
            <WordByWord
              text="I switched from Arc to Brave."
              delay={8}
              stagger={5}
              fontSize={50}
              fontWeight={500}
              color={C.textMuted}
              top="34%"
              rotate
            />
            <ImpactText
              text="I missed one thing."
              delay={45}
              fontSize={72}
              color={C.text}
              glow="rgba(255,255,255,0.06)"
              top="58%"
            />
            <Shockwave trigger={47} y="58%" maxSize={600} />
            <LightSweep trigger={50} />
          </SceneWrap>
        </Sequence>

        {/* ═══ SCENE 2: THE COMMAND BAR (4–7.5s) ═══ */}
        <Sequence from={4 * FPS} durationInFrames={Math.round(3.5 * FPS)}>
          <SceneWrap enter="slide3D" exit="flip">
            <ImpactText
              text="The command bar."
              delay={5}
              fontSize={76}
              color={C.accentBright}
              glow={C.accent}
              top="30%"
            />
            <Shockwave trigger={8} y="30%" color={C.accentBright} maxSize={450} />
            <WordByWord
              text="Type anything. Find everything."
              delay={30}
              stagger={4}
              fontSize={38}
              fontWeight={500}
              color={C.textMuted}
              top="52%"
              rotate={false}
            />
            <WordByWord
              text="Brave can't do this."
              delay={60}
              stagger={5}
              fontSize={46}
              fontWeight={700}
              color={C.red}
              top="72%"
              glow="rgba(239,68,68,0.3)"
            />
          </SceneWrap>
        </Sequence>

        {/* ═══ SCENE 3: THE REVEAL (7.5–10s) ═══ */}
        <Sequence
          from={Math.round(7.5 * FPS)}
          durationInFrames={Math.round(2.5 * FPS)}
        >
          <SceneWrap enter="flip" exit="expandCenter">
            <ImpactText
              text="So I built it."
              delay={5}
              fontSize={92}
              color={C.accent}
              glow={C.accent}
              top="38%"
            />
            <Shockwave trigger={7} y="38%" maxSize={700} />
            <Shockwave trigger={10} y="38%" color={C.blue} maxSize={500} dur={22} />
            <LightSweep trigger={8} dur={25} />
            <GlowLine delay={30} top="56%" />
            <GlowText
              text="Arc Search"
              delay={38}
              fontSize={36}
              fontWeight={500}
              color={C.textMuted}
              top="66%"
            />
          </SceneWrap>
        </Sequence>

        {/* ═══ SCENE 4: FUZZY SEARCH DEMO (10–15.5s) ═══ */}
        <Sequence
          from={10 * FPS}
          durationInFrames={Math.round(5.5 * FPS)}
        >
          <SceneWrap enter="dropIn" exit="slide3D">
            <SceneLabel text="Fuzzy Search" delay={5} />
            <LiveSearchBar
              typedText="pools"
              typeStart={15}
              cps={8}
              delay={8}
              top="35%"
            />
            <ResultRow
              title="Pull Requests - sawasawasawa/arc-search"
              url="github.com/sawasawasawa/arc-search/pulls"
              badge="TAB"
              badgeColor={C.blue}
              selected
              delay={55}
              top="52%"
            />
            <ResultRow
              title="GitHub Pull Requests — Best Practices"
              url="docs.github.com/en/pull-requests"
              badge="HISTORY"
              badgeColor={C.purple}
              delay={65}
              top="65%"
              fromRight
            />
            <ResultRow
              title="Swimming Pools Near Me"
              url="google.com/maps/search/pools"
              badge="HISTORY"
              badgeColor={C.purple}
              delay={75}
              top="78%"
            />
            <KeyPress
              label="enter"
              delay={100}
              pressFrame={10 * FPS + 110}
              top="92%"
              size="sm"
            />
            <Shockwave trigger={110} y="92%" maxSize={300} dur={12} />
          </SceneWrap>
        </Sequence>

        {/* ═══ SCENE 5: PREFIX ROUTING (15.5–21s) ═══ */}
        <Sequence
          from={Math.round(15.5 * FPS)}
          durationInFrames={Math.round(5.5 * FPS)}
        >
          <SceneWrap enter="slide3D" exit="zoomRotate">
            <SceneLabel text="Prefix Routing" delay={5} />
            <LiveSearchBar
              typedText="yt"
              typeStart={12}
              cps={6}
              chip={{ text: "YouTube" }}
              delay={5}
              top="35%"
            />
            <KeyPress
              label="Tab"
              delay={45}
              pressFrame={Math.round(15.5 * FPS) + 55}
              top="52%"
              size="lg"
            />
            <Shockwave
              trigger={55}
              y="52%"
              maxSize={400}
              color={C.accentBright}
            />

            <Sequence from={70} durationInFrames={Math.round(5.5 * FPS) - 70}>
              <LiveSearchBar
                typedText="react hooks tutorial"
                typeStart={5}
                cps={14}
                badge={{ text: "YOUTUBE", color: "#ff0000" }}
                delay={0}
                top="35%"
              />
            </Sequence>

            <WordByWord
              text="yt  ·  gh  ·  gpt  ·  cl  ·  r  ·  so  ·  w  ·  npm"
              delay={100}
              stagger={2}
              fontSize={24}
              fontWeight={600}
              color={C.textDim}
              top="72%"
              rotate={false}
            />
            <GlowText
              text="Type a prefix. Press Tab. Search anywhere."
              delay={115}
              fontSize={22}
              fontWeight={500}
              color={C.textMuted}
              top="82%"
            />
          </SceneWrap>
        </Sequence>

        {/* ═══ SCENE 6: SHORTCUTS (21–26s) ═══ */}
        <Sequence from={21 * FPS} durationInFrames={5 * FPS}>
          <SceneWrap enter="zoomRotate" exit="expandCenter">
            <SceneLabel text="Keyboard-First" delay={5} />

            {/* Alt + Space */}
            <KeyPress
              label="Alt"
              delay={15}
              pressFrame={21 * FPS + 25}
              top="26%"
              left="44%"
              size="lg"
            />
            <KeyPress
              label="Space"
              delay={18}
              pressFrame={21 * FPS + 25}
              top="26%"
              left="58%"
              size="lg"
            />
            <Shockwave trigger={25} y="26%" maxSize={350} dur={14} />
            <GlowText
              text="Open search"
              delay={30}
              fontSize={26}
              fontWeight={600}
              color={C.textMuted}
              top="35%"
            />

            {/* Cmd + Shift + Z */}
            <KeyPress
              label="Cmd"
              delay={50}
              pressFrame={21 * FPS + 60}
              top="50%"
              left="36%"
              size="lg"
            />
            <KeyPress
              label="Shift"
              delay={52}
              pressFrame={21 * FPS + 60}
              top="50%"
              left="50%"
              size="lg"
            />
            <KeyPress
              label="Z"
              delay={54}
              pressFrame={21 * FPS + 60}
              top="50%"
              left="62%"
              size="lg"
            />
            <Shockwave trigger={60} y="50%" maxSize={350} dur={14} />
            <GlowText
              text="Reopen closed tab"
              delay={65}
              fontSize={26}
              fontWeight={600}
              color={C.textMuted}
              top="59%"
            />

            {/* Tab */}
            <KeyPress
              label="Tab"
              delay={85}
              pressFrame={21 * FPS + 95}
              top="74%"
              size="lg"
            />
            <Shockwave trigger={95} y="74%" maxSize={300} dur={14} />
            <GlowText
              text="Cycle search providers"
              delay={100}
              fontSize={26}
              fontWeight={600}
              color={C.textMuted}
              top="83%"
            />
          </SceneWrap>
        </Sequence>

        {/* ═══ SCENE 7: CTA (26–30s) ═══ */}
        <Sequence from={26 * FPS} durationInFrames={4 * FPS}>
          <SceneWrap enter="expandCenter" exit="none">
            <ImpactText
              text="Arc Search"
              delay={5}
              fontSize={96}
              color={C.text}
              glow="rgba(255,255,255,0.05)"
              top="30%"
            />
            <Shockwave trigger={7} y="30%" maxSize={600} />
            <LightSweep trigger={10} dur={30} />
            <GlowLine delay={25} top="46%" />
            <WordByWord
              text="Open source. Vanilla JS. No build step."
              delay={35}
              stagger={3}
              fontSize={26}
              fontWeight={500}
              color={C.textMuted}
              top="58%"
              rotate={false}
            />
            <GlowText
              text="github.com/sawasawasawa/arc-search"
              delay={55}
              fontSize={30}
              fontWeight={700}
              color={C.accentBright}
              glow={C.accent}
              glowSize={25}
              top="72%"
            />
          </SceneWrap>
        </Sequence>
      </AbsoluteFill>

      {/* Global overlays */}
      <Vignette />
      <GrainOverlay />
    </AbsoluteFill>
  );
};
