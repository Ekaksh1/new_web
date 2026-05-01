import { useEffect, useRef, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Link } from "react-router-dom";
import * as THREE from "three";

/* ─────────────────────────────────────────────
   GLSL: Quantum Superposition / Raymarching
   Noise state → observed portal collapse
───────────────────────────────────────────── */
const VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG = `
  precision highp float;
  uniform float uTime;
  uniform vec2  uMouse;
  uniform float uProgress;   // 0 = noise/unobserved, 1 = portal
  uniform vec2  uResolution;
  varying vec2  vUv;

  /* ── Hash & Noise ── */
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0,0)), hash(i + vec2(1,0)), f.x),
      mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0; float a = 0.5;
    for(int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.1; a *= 0.5; }
    return v;
  }

  /* ── Signed Distance: Repeated Corridor ── */
  float sdBox(vec3 p, vec3 b) {
    vec3 q = abs(p) - b;
    return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0);
  }
  float scene(vec3 p) {
    p.z = mod(p.z + uTime * 3.5, 8.0) - 4.0;
    vec3 q = p;
    float d1 = sdBox(q, vec3(0.55, 0.55, 3.5));
    float d2 = length(q.xy) - 0.04 * (1.0 + 0.5 * sin(q.z * 8.0 + uTime * 4.0));
    return max(-d1, d2 - 0.015);
  }

  /* ── Raymarcher ── */
  vec3 rayMarch(vec2 uv) {
    vec3 ro = vec3(uMouse * 0.8, -4.0);
    vec3 rd = normalize(vec3(uv, 2.5));
    
    float t = 0.0; float glow = 0.0; float edge = 0.0;
    for(int i = 0; i < 80; i++) {
      vec3 p = ro + rd * t;
      float d = scene(p);
      if(d < 0.001 || t > 40.0) break;
      glow += 0.008 / (abs(d) + 0.04);
      edge += 0.002 / (d * d + 0.002);
      t += d * 0.6;
    }
    
    vec3 gold   = vec3(0.84, 0.70, 0.41);
    vec3 shadow = vec3(0.04, 0.04, 0.08);
    vec3 col    = shadow + gold * glow * 0.4 + vec3(1.0, 0.95, 0.8) * edge * 0.15;
    
    /* Depth fog */
    float fog = exp(-t * 0.04);
    col = mix(shadow, col, fog);
    return clamp(col, 0.0, 1.0);
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy * 2.0 - uResolution) / min(uResolution.x, uResolution.y);
    
    /* Unobserved: pure TV static */
    float n = fbm(vUv * 80.0 + uTime * 12.0);
    float grain = hash(vUv + uTime * 0.03);
    vec3 staticColor = vec3(n * 0.18 + grain * 0.08);

    /* Observed: Non-Euclidean portal */
    vec3 portalColor = rayMarch(uv);

    /* Superposition collapse with chromatic aberration at edge */
    float edge = smoothstep(0.3, 0.8, uProgress);
    vec3 colR = mix(staticColor, rayMarch(uv + vec2(0.004, 0.0) * (1.0 - uProgress)), 1.0);
    vec3 colG = mix(staticColor, portalColor, uProgress);
    vec3 colB = mix(staticColor, rayMarch(uv - vec2(0.004, 0.0) * (1.0 - uProgress)), 1.0);
    
    vec3 final = vec3(colR.r, colG.g, colB.b);
    
    /* Vignette */
    float vign = 1.0 - dot(vUv - 0.5, (vUv - 0.5) * 2.2);
    final *= vign;
    
    gl_FragColor = vec4(final, 1.0);
  }
`;

function QuantumPortal({ observed, mouse }: { observed: boolean; mouse: { x: number; y: number } }) {
  const meshRef  = useRef<THREE.Mesh>(null);
  const { size } = useThree();

  const uniforms = useMemo(() => ({
    uTime:       { value: 0 },
    uMouse:      { value: new THREE.Vector2(0, 0) },
    uProgress:   { value: 0 },
    uResolution: { value: new THREE.Vector2(size.width, size.height) },
  }), []);

  useEffect(() => { uniforms.uResolution.value.set(size.width, size.height); }, [size]);

  useFrame((state) => {
    uniforms.uTime.value = state.clock.getElapsedTime();
    uniforms.uMouse.value.lerp(new THREE.Vector2(mouse.x, mouse.y), 0.06);
    const target = observed ? 1 : 0;
    uniforms.uProgress.value += (target - uniforms.uProgress.value) * 0.04;
  });

  return (
    <mesh ref={meshRef}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        uniforms={uniforms}
        vertexShader={VERT}
        fragmentShader={FRAG}
      />
    </mesh>
  );
}

/* ─────────────────────────────────────────────
   Temporal Echo Link — trails the cursor
   Only becomes solid/clickable when cursor stills
───────────────────────────────────────────── */
const NAV_ITEMS = [
  { label: "Defense Organism", trail: 0  },
  { label: "Agentic Core",     trail: 14 },
  { label: "Trust Surface",    trail: 28 },
  { label: "Neural Blueprint", trail: 42 },
  { label: "Zero-Day Archive", trail: 56 },
  { label: "Ascend",           trail: 70 },
];

function TemporalLink({
  label, trailOffset, history, isStill, index
}: {
  label: string;
  trailOffset: number;
  history: { x: number; y: number }[];
  isStill: boolean;
  index: number;
}) {
  const ghostPt = history[Math.min(trailOffset, history.length - 1)] ?? { x: -300, y: -300 };

  return (
    <motion.div
      className="fixed top-0 left-0 z-50 pointer-events-none"
      style={{ x: ghostPt.x - 60, y: ghostPt.y - 14 }}
      animate={{
        opacity: history.length > 5 ? (isStill ? 1 : 0.5 - index * 0.06) : 0,
        scale: isStill ? 1 : 0.85 + index * 0.02,
        filter: isStill ? "blur(0px)" : `blur(${index * 1.5}px)`,
      }}
      transition={{ duration: 0.4, ease: "easeOut" }}
    >
      <motion.a
        href="#"
        style={{ pointerEvents: isStill ? "auto" : "none" }}
        className="relative group flex items-center gap-3 cursor-pointer"
        whileHover={isStill ? { scale: 1.05 } : {}}
        onClick={(e) => { if (!isStill) e.preventDefault(); }}
      >
        {/* Echo glow line */}
        <motion.div
          animate={{ width: isStill ? 20 : 8 }}
          className="h-px bg-gradient-to-r from-transparent to-gold/80"
        />
        <span
          className="text-[11px] tracking-[0.35em] uppercase font-display whitespace-nowrap"
          style={{
            color: `hsl(38 ${isStill ? "48%" : "25%"} ${isStill ? "64%" : "40%"})`,
            textShadow: isStill ? "0 0 20px hsl(38 48% 64% / 0.5)" : "none",
            transition: "all 0.4s ease",
          }}
        >
          {label}
        </span>
        {isStill && (
          <motion.span
            initial={{ opacity: 0, x: -4 }}
            animate={{ opacity: 0.4, x: 0 }}
            className="text-gold/40 text-[9px]"
          >
            →
          </motion.span>
        )}
      </motion.a>

      {/* Echo trail line connecting ghost positions */}
      {!isStill && (
        <motion.div
          className="absolute top-1/2 right-full w-12 h-px origin-right"
          style={{ background: `hsl(38 30% 50% / ${0.15 - index * 0.02})` }}
        />
      )}
    </motion.div>
  );
}

/* ─────────────────────────────────────────────
   Main Footer
───────────────────────────────────────────── */
export function PalladiaFooter() {
  const containerRef  = useRef<HTMLDivElement>(null);
  const [observed,    setObserved]  = useState(false);
  const [mouse,       setMouse]     = useState({ x: 0, y: 0 });
  const [history,     setHistory]   = useState<{ x: number; y: number }[]>([]);
  const [velocity,    setVelocity]  = useState(0);
  const [isStill,     setIsStill]   = useState(false);
  const lastPos  = useRef({ x: 0, y: 0, t: 0 });
  const stillTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    /* Intersection Observer — collapses the quantum state */
    const obs = new IntersectionObserver(
      ([entry]) => setObserved(entry.isIntersecting),
      { threshold: 0.05 }
    );
    if (containerRef.current) obs.observe(containerRef.current);

    /* Cursor tracking */
    const onMove = (e: MouseEvent) => {
      const now  = performance.now();
      const dt   = Math.max(1, now - lastPos.current.t);
      const dx   = e.clientX - lastPos.current.x;
      const dy   = e.clientY - lastPos.current.y;
      const v    = Math.sqrt(dx * dx + dy * dy) / dt;

      setVelocity(v);
      setMouse({
        x: (e.clientX / window.innerWidth)  * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
      });
      setHistory(prev => [{ x: e.clientX, y: e.clientY }, ...prev.slice(0, 120)]);
      setIsStill(false);

      clearTimeout(stillTimer.current);
      stillTimer.current = setTimeout(() => setIsStill(true), 600);

      lastPos.current = { x: e.clientX, y: e.clientY, t: now };
    };

    window.addEventListener("mousemove", onMove);
    return () => {
      obs.disconnect();
      window.removeEventListener("mousemove", onMove);
      clearTimeout(stillTimer.current);
    };
  }, []);

  return (
    <>
      {/* ── Temporal Echo Links (globally positioned, cursor-following) ── */}
      <AnimatePresence>
        {observed && NAV_ITEMS.map((item, i) => (
          <TemporalLink
            key={item.label}
            label={item.label}
            trailOffset={item.trail}
            history={history}
            isStill={isStill}
            index={i}
          />
        ))}
      </AnimatePresence>

      <footer
        ref={containerRef}
        className="relative w-full bg-black overflow-hidden"
        style={{ height: "120vh" }}
      >
        {/* ── Raymarching Shader Canvas — full bleed ── */}
        <div className="absolute inset-0 z-0">
          <Canvas>
            <QuantumPortal observed={observed} mouse={mouse} />
          </Canvas>
        </div>

        {/* ── Ghost Typography — blends with shader ── */}
        <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none overflow-hidden">
          <motion.div
            animate={{ opacity: observed ? 1 : 0, scale: observed ? 1 : 1.15 }}
            transition={{ duration: 2.5, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center mix-blend-overlay"
          >
            <span className="text-[22vw] font-display font-bold text-white/[0.06] tracking-tighter select-none leading-none">
              PALLADIA
            </span>
          </motion.div>
        </div>

        {/* ── Quantum State Indicator ── */}
        <div className="absolute top-12 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-3">
          <motion.div
            animate={{ opacity: observed ? 1 : 0, y: observed ? 0 : -10 }}
            transition={{ duration: 1.5, delay: 0.5 }}
            className="flex items-center gap-4 text-[10px] tracking-[0.5em] uppercase"
          >
            <div className={`w-2 h-2 rounded-full transition-all duration-700 ${
              isStill ? "bg-gold shadow-[0_0_12px_hsl(38_48%_64%_/_0.8)]" : "bg-white/20 animate-pulse"
            }`} />
            <span className="text-muted-foreground/40">
              {!observed ? "Superposition" : isStill ? "State Collapsed · Interact" : "Observed · Move cursor to generate echoes"}
            </span>
            <div className={`w-2 h-2 rounded-full transition-all duration-700 ${
              isStill ? "bg-gold shadow-[0_0_12px_hsl(38_48%_64%_/_0.8)]" : "bg-white/20 animate-pulse"
            }`} />
          </motion.div>
        </div>

        {/* ── Bottom Legend ── */}
        <motion.div
          animate={{ opacity: observed ? 1 : 0, y: observed ? 0 : 20 }}
          transition={{ duration: 2, delay: 1 }}
          className="absolute bottom-12 left-0 right-0 flex flex-col items-stretch gap-8 px-16 z-20"
        >
          {/* ── REQUEST ACCESS — Unique Editorial CTA ── */}
          <Link to="/access" className="group relative block w-full overflow-hidden border border-gold/20 hover:border-gold/60 transition-all duration-700">
            {/* Diagonal slash */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
              <div className="absolute -left-8 top-0 bottom-0 w-[2px] bg-gold/40 rotate-[20deg] origin-top-left translate-x-16 group-hover:translate-x-24 transition-transform duration-700" />
            </div>

            {/* Shimmer sweep */}
            <motion.div
              className="absolute inset-0 pointer-events-none"
              style={{ background: "linear-gradient(105deg, transparent 30%, hsl(38 48% 64% / 0.08) 50%, transparent 70%)" }}
              initial={{ x: "-100%" }}
              whileHover={{ x: "100%" }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
            />

            {/* Corner notches */}
            <span className="absolute top-0 left-0 w-3 h-3 border-t border-l border-gold/60" />
            <span className="absolute top-0 right-0 w-3 h-3 border-t border-r border-gold/60" />
            <span className="absolute bottom-0 left-0 w-3 h-3 border-b border-l border-gold/60" />
            <span className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-gold/60" />

            {/* Scanlines */}
            <div
              className="absolute inset-0 pointer-events-none opacity-20"
              style={{
                backgroundImage: "repeating-linear-gradient(0deg, transparent, transparent 2px, hsl(38 48% 64% / 0.04) 2px, hsl(38 48% 64% / 0.04) 4px)",
              }}
            />

            <div className="relative px-12 py-8 flex items-center justify-between">
              <div className="flex flex-col gap-1">
                {/* Ghost label — always visible */}
                <span className="text-[9px] tracking-[0.55em] text-gold/30 uppercase font-display">Clearance Level: Restricted</span>
                {/* Main label */}
                <span className="font-display text-3xl md:text-5xl font-light tracking-tight text-foreground group-hover:text-gold transition-colors duration-500">
                  Request Access
                </span>
                {/* Glitch double echo */}
                <span
                  className="font-display text-3xl md:text-5xl font-light tracking-tight text-gold/10 absolute top-8 left-12 select-none pointer-events-none"
                  style={{ transform: "translate(2px, 1px)" }}
                  aria-hidden
                >
                  Request Access
                </span>
              </div>

              <div className="flex flex-col items-end gap-2">
                <motion.div
                  animate={{ x: [0, 6, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                  className="text-gold/40 group-hover:text-gold transition-colors duration-500 text-3xl"
                >
                  →
                </motion.div>
                <span className="text-[9px] tracking-[0.4em] text-muted-foreground/30 uppercase">Palladia Systems</span>
              </div>
            </div>
          </Link>

          {/* ── Copyright + Return ── */}
          <div className="flex items-end justify-between">
            <div className="flex flex-col gap-2">
              <div className="h-px w-24 bg-gradient-to-r from-gold/50 to-transparent" />
              <span className="text-[9px] tracking-[0.4em] text-muted-foreground/30 uppercase">
                © 2026 Palladia Systems · All rights reserved
              </span>
            </div>

            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="group flex flex-col items-center gap-2 text-[9px] tracking-[0.4em] text-gold/30 uppercase hover:text-gold/60 transition-colors duration-700"
            >
              <motion.div
                animate={{ y: [0, -4, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-px h-12 bg-gradient-to-t from-gold/30 to-transparent group-hover:from-gold/60 transition-all duration-700"
              />
              Return to origin
            </button>
          </div>
        </motion.div>

        {/* ── Fade-in vignette from the main canvas ── */}
        <div
          className="absolute top-0 left-0 right-0 h-40 pointer-events-none z-10"
          style={{ background: "linear-gradient(to bottom, hsl(222 24% 3%), transparent)" }}
        />
      </footer>
    </>
  );
}

export default PalladiaFooter;
