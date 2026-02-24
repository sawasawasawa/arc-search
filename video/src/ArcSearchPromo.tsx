// ABOUTME: Arc Search promotional video — problem → solution narrative
// ABOUTME: 25 seconds, 1080x1080, text-based with the extension's dark color palette

import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
} from "remotion";

const FPS = 30;

const COLORS = {
  bg: "#1a1a2e",
  surface: "#16213e",
  accent: "#7c3aed",
  accentGlow: "rgba(124, 58, 237, 0.3)",
  text: "#e2e8f0",
  textMuted: "#8892a4",
  textDim: "#5a6478",
  green: "#10b981",
  red: "#ef4444",
  blue: "#3b82f6",
};

const SPRING_SMOOTH = { damping: 200 };

// --- COMPONENTS ---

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
        <feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="4" />
      </filter>
      <rect width="100%" height="100%" filter="url(#grain)" />
    </svg>
  </div>
);

const FadeText: React.FC<{
  text: string;
  delay?: number;
  exitDelay?: number;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  top?: string;
  lineHeight?: number;
}> = ({
  text,
  delay = 0,
  exitDelay,
  fontSize = 64,
  fontWeight = 700,
  color = COLORS.text,
  top = "50%",
  lineHeight = 1.1,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const entrance = spring({
    frame: frame - delay,
    fps,
    config: SPRING_SMOOTH,
    durationInFrames: Math.round(fps * 0.5),
  });

  const EXIT_START = exitDelay ?? durationInFrames - fps * 0.3;
  const exit = spring({
    frame,
    fps,
    delay: EXIT_START,
    config: SPRING_SMOOTH,
    durationInFrames: Math.round(fps * 0.3),
  });

  const progress = exitDelay !== undefined ? entrance - exit : entrance;
  const translateY = interpolate(entrance, [0, 1], [20, 0], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: "50%",
        transform: `translate(-50%, -50%) translateY(${translateY}px)`,
        opacity: Math.max(0, progress),
        textAlign: "center",
        width: "85%",
      }}
    >
      <span
        style={{
          fontSize,
          fontWeight,
          color,
          fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', sans-serif",
          letterSpacing: "-0.02em",
          lineHeight,
          display: "block",
        }}
      >
        {text}
      </span>
    </div>
  );
};

const Typewriter: React.FC<{
  text: string;
  startFrame: number;
  charsPerSecond?: number;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  top?: string;
}> = ({
  text,
  startFrame,
  charsPerSecond = 20,
  fontSize = 64,
  fontWeight = 700,
  color = COLORS.text,
  top = "50%",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const localFrame = Math.max(0, frame - startFrame);
  const framesPerChar = fps / charsPerSecond;
  const charsToShow = Math.floor(localFrame / framesPerChar);
  const visibleText = text.slice(0, charsToShow);
  const cursorVisible =
    charsToShow < text.length && Math.floor(localFrame / (fps / 3)) % 2 === 0;

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: "50%",
        transform: "translate(-50%, -50%)",
        textAlign: "center",
        width: "85%",
      }}
    >
      <span
        style={{
          fontSize,
          fontWeight,
          color,
          fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', sans-serif",
          letterSpacing: "-0.02em",
        }}
      >
        {visibleText}
        {cursorVisible && (
          <span style={{ opacity: 0.7, color: COLORS.accent }}>|</span>
        )}
      </span>
    </div>
  );
};

// Simulated search bar UI
const SearchBar: React.FC<{
  query?: string;
  placeholder?: string;
  badge?: string;
  badgeColor?: string;
  delay?: number;
}> = ({
  query = "",
  placeholder = "Search tabs, history, bookmarks...",
  badge,
  badgeColor = COLORS.accent,
  delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({
    frame: frame - delay,
    fps,
    config: SPRING_SMOOTH,
    durationInFrames: Math.round(fps * 0.5),
  });

  const scale = interpolate(entrance, [0, 1], [0.95, 1], {
    extrapolateRight: "clamp",
  });

  return (
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: `translate(-50%, -50%) scale(${scale})`,
        opacity: entrance,
        width: "80%",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          background: COLORS.surface,
          border: `2px solid ${COLORS.accent}`,
          borderRadius: 18,
          padding: "22px 28px",
          boxShadow: `0 0 0 4px ${COLORS.accentGlow}, 0 12px 40px rgba(0, 0, 0, 0.4)`,
        }}
      >
        {badge && (
          <span
            style={{
              fontSize: 14,
              fontWeight: 700,
              padding: "4px 12px",
              borderRadius: 8,
              background: `${badgeColor}20`,
              color: badgeColor,
              border: `1px solid ${badgeColor}40`,
              flexShrink: 0,
              fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', sans-serif",
            }}
          >
            {badge}
          </span>
        )}
        {/* Search icon */}
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke={COLORS.textMuted}
          strokeWidth="2"
          style={{ flexShrink: 0 }}
        >
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
        <span
          style={{
            flex: 1,
            fontSize: 24,
            fontWeight: 400,
            color: query ? COLORS.text : COLORS.textDim,
            fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', sans-serif",
            letterSpacing: "-0.01em",
          }}
        >
          {query || placeholder}
        </span>
      </div>
    </div>
  );
};

// Result item (simulated)
const ResultItem: React.FC<{
  title: string;
  url: string;
  badge: string;
  badgeColor: string;
  selected?: boolean;
  delay?: number;
  top: string;
}> = ({ title, url, badge, badgeColor, selected = false, delay = 0, top }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({
    frame: frame - delay,
    fps,
    config: SPRING_SMOOTH,
    durationInFrames: Math.round(fps * 0.4),
  });

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: "10%",
        right: "10%",
        opacity: entrance,
        transform: `translateY(${interpolate(entrance, [0, 1], [10, 0], { extrapolateRight: "clamp" })}px)`,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          padding: "12px 18px",
          borderRadius: 10,
          background: selected ? "rgba(124, 58, 237, 0.08)" : "transparent",
        }}
      >
        {/* Favicon placeholder */}
        <div
          style={{
            width: 24,
            height: 24,
            borderRadius: 6,
            background: `${badgeColor}30`,
            flexShrink: 0,
          }}
        />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: 17,
              fontWeight: 500,
              color: COLORS.text,
              fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', sans-serif",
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
              color: COLORS.textDim,
              fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', sans-serif",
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
            letterSpacing: "0.04em",
            padding: "3px 10px",
            borderRadius: 5,
            color: badgeColor,
            background: `${badgeColor}18`,
            flexShrink: 0,
            fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', sans-serif",
          }}
        >
          {badge}
        </span>
      </div>
    </div>
  );
};

// Prefix chip showing in search bar
const PrefixChip: React.FC<{
  prefix: string;
  provider: string;
  delay?: number;
}> = ({ prefix, provider, delay = 0 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({
    frame: frame - delay,
    fps,
    config: SPRING_SMOOTH,
    durationInFrames: Math.round(fps * 0.4),
  });

  return (
    <div
      style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: `translate(-50%, -50%)`,
        opacity: entrance,
        width: "80%",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          background: COLORS.surface,
          border: `2px solid ${COLORS.accent}`,
          borderRadius: 18,
          padding: "22px 28px",
          boxShadow: `0 0 0 4px ${COLORS.accentGlow}, 0 12px 40px rgba(0, 0, 0, 0.4)`,
        }}
      >
        <svg
          width="26"
          height="26"
          viewBox="0 0 24 24"
          fill="none"
          stroke={COLORS.textMuted}
          strokeWidth="2"
          style={{ flexShrink: 0 }}
        >
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
        <span
          style={{
            fontSize: 24,
            fontWeight: 400,
            color: COLORS.text,
            fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', sans-serif",
            flex: 1,
          }}
        >
          {prefix}
        </span>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 14,
            fontWeight: 500,
            color: COLORS.textMuted,
            fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', sans-serif",
          }}
        >
          <span>{provider}</span>
          <span
            style={{
              fontSize: 12,
              color: COLORS.textDim,
              background: "rgba(255, 255, 255, 0.06)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              borderRadius: 4,
              padding: "2px 6px",
            }}
          >
            Tab
          </span>
        </div>
      </div>
    </div>
  );
};

// Keyboard key visual
const Key: React.FC<{
  label: string;
  delay?: number;
  top: string;
  left?: string;
}> = ({ label, delay = 0, top, left = "50%" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const entrance = spring({
    frame: frame - delay,
    fps,
    config: SPRING_SMOOTH,
    durationInFrames: Math.round(fps * 0.4),
  });

  return (
    <div
      style={{
        position: "absolute",
        top,
        left,
        transform: `translate(-50%, -50%) scale(${interpolate(entrance, [0, 1], [0.8, 1], { extrapolateRight: "clamp" })})`,
        opacity: entrance,
      }}
    >
      <span
        style={{
          fontSize: 20,
          fontWeight: 600,
          color: COLORS.text,
          background: COLORS.surface,
          border: `1px solid ${COLORS.textDim}`,
          borderRadius: 8,
          padding: "8px 16px",
          fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', sans-serif",
          boxShadow: "0 2px 8px rgba(0, 0, 0, 0.3)",
        }}
      >
        {label}
      </span>
    </div>
  );
};

// --- MAIN COMPOSITION ---

export const ArcSearchPromo: React.FC = () => {
  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg }}>

      {/* ===== SCENE 1: THE PAIN (0-4s) ===== */}
      <Sequence from={0} durationInFrames={4 * FPS}>
        <AbsoluteFill style={{ backgroundColor: COLORS.bg }} />
        <FadeText
          text="I switched from Arc to Brave."
          delay={8}
          fontSize={56}
          fontWeight={600}
          color={COLORS.textMuted}
          top="38%"
        />
        <FadeText
          text="I missed one thing."
          delay={45}
          fontSize={68}
          fontWeight={800}
          color={COLORS.text}
          top="58%"
        />
      </Sequence>

      {/* ===== SCENE 2: THE PROBLEM (4-8s) ===== */}
      <Sequence from={4 * FPS} durationInFrames={4 * FPS}>
        <AbsoluteFill style={{ backgroundColor: COLORS.bg }} />
        <FadeText
          text="The command bar."
          delay={5}
          fontSize={72}
          fontWeight={800}
          color={COLORS.text}
          top="30%"
        />
        <FadeText
          text="Type anything."
          delay={30}
          fontSize={48}
          fontWeight={500}
          color={COLORS.textMuted}
          top="48%"
        />
        <FadeText
          text="Find your tabs, history, bookmarks."
          delay={55}
          fontSize={48}
          fontWeight={500}
          color={COLORS.textMuted}
          top="60%"
        />
        <FadeText
          text="Brave can't do this."
          delay={80}
          fontSize={56}
          fontWeight={700}
          color={COLORS.red}
          top="78%"
        />
      </Sequence>

      {/* ===== SCENE 3: THE SOLUTION (8-11s) ===== */}
      <Sequence from={8 * FPS} durationInFrames={3 * FPS}>
        <AbsoluteFill style={{ backgroundColor: COLORS.bg }} />
        <FadeText
          text="So I built it."
          delay={5}
          fontSize={80}
          fontWeight={900}
          color={COLORS.accent}
          top="45%"
        />
        <FadeText
          text="Arc Search"
          delay={35}
          fontSize={42}
          fontWeight={500}
          color={COLORS.textMuted}
          top="62%"
        />
      </Sequence>

      {/* ===== SCENE 4: FUZZY SEARCH DEMO (11-15s) ===== */}
      <Sequence from={11 * FPS} durationInFrames={4 * FPS}>
        <AbsoluteFill style={{ backgroundColor: COLORS.bg }} />
        <FadeText
          text="Fuzzy search everything"
          delay={0}
          fontSize={36}
          fontWeight={600}
          color={COLORS.textDim}
          top="12%"
        />
        <SearchBar query="pools" delay={8} />
        <ResultItem
          title="Pull Requests · sawasawasawa/arc-search"
          url="github.com/sawasawasawa/arc-search/pulls"
          badge="TAB"
          badgeColor={COLORS.blue}
          selected
          delay={25}
          top="62%"
        />
        <ResultItem
          title="GitHub Pull Requests - Best Practices"
          url="docs.github.com/en/pull-requests"
          badge="HISTORY"
          badgeColor="#8b5cf6"
          delay={35}
          top="74%"
        />
        <ResultItem
          title="Swimming Pools Near Me"
          url="google.com/maps/search/pools"
          badge="HISTORY"
          badgeColor="#8b5cf6"
          delay={45}
          top="86%"
        />
      </Sequence>

      {/* ===== SCENE 5: PREFIX ROUTING (15-19s) ===== */}
      <Sequence from={15 * FPS} durationInFrames={4 * FPS}>
        <AbsoluteFill style={{ backgroundColor: COLORS.bg }} />
        <FadeText
          text="Prefix routing"
          delay={0}
          fontSize={36}
          fontWeight={600}
          color={COLORS.textDim}
          top="12%"
        />
        <PrefixChip prefix="yt" provider="YouTube" delay={10} />
        <FadeText
          text="yt  gh  gpt  cl  r  so  w"
          delay={50}
          fontSize={32}
          fontWeight={600}
          color={COLORS.textDim}
          top="72%"
        />
        <FadeText
          text="Type a prefix. Press Tab. Search anywhere."
          delay={70}
          fontSize={28}
          fontWeight={500}
          color={COLORS.textMuted}
          top="82%"
        />
      </Sequence>

      {/* ===== SCENE 6: KEYBOARD SHORTCUTS (19-22s) ===== */}
      <Sequence from={19 * FPS} durationInFrames={3 * FPS}>
        <AbsoluteFill style={{ backgroundColor: COLORS.bg }} />
        <FadeText
          text="Keyboard-first"
          delay={0}
          fontSize={36}
          fontWeight={600}
          color={COLORS.textDim}
          top="12%"
        />
        <Key label="Alt + Space" delay={10} top="35%" />
        <FadeText
          text="Open search"
          delay={15}
          fontSize={22}
          fontWeight={500}
          color={COLORS.textMuted}
          top="43%"
        />
        <Key label="⌘ + Shift + Z" delay={30} top="58%" />
        <FadeText
          text="Reopen closed tab"
          delay={35}
          fontSize={22}
          fontWeight={500}
          color={COLORS.textMuted}
          top="66%"
        />
        <Key label="Tab" delay={50} top="80%" />
        <FadeText
          text="Cycle search providers"
          delay={55}
          fontSize={22}
          fontWeight={500}
          color={COLORS.textMuted}
          top="88%"
        />
      </Sequence>

      {/* ===== SCENE 7: CTA (22-25s) ===== */}
      <Sequence from={22 * FPS} durationInFrames={3 * FPS}>
        <AbsoluteFill style={{ backgroundColor: COLORS.bg }} />
        <FadeText
          text="Arc Search"
          delay={5}
          fontSize={80}
          fontWeight={900}
          color={COLORS.text}
          top="35%"
        />
        <FadeText
          text="Open source. No build step."
          delay={25}
          fontSize={32}
          fontWeight={500}
          color={COLORS.textMuted}
          top="52%"
        />
        <FadeText
          text="github.com/sawasawasawa/arc-search"
          delay={40}
          fontSize={28}
          fontWeight={600}
          color={COLORS.accent}
          top="68%"
        />
      </Sequence>

      {/* Grain overlay */}
      <GrainOverlay />
    </AbsoluteFill>
  );
};
