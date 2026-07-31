import { useEffect, useRef, useState } from "react";
import type { ComponentType } from "react";
import { motion, useMotionValue, useTransform } from "framer-motion";
import type { MotionValue } from "framer-motion";
import { Scene } from "@/scene/Scene";
import { PalladiaFooter } from "@/components/PalladiaFooter";
import { ScrollCtx } from "@/scene/scrollContext";
import { ShieldCheck, Radar, Brain, Fingerprint, Lock, Cpu, KeyRound, ChevronDown } from "lucide-react";
import { useMouse } from "@/context/MouseContext";

type SceneItem = {
  id: number;
  kicker: string;
  icon: ComponentType<{ className?: string }>;
  title: string;
  accent: string;
  body: string;
  detail: { label: string; value: string };
};

const SCENES = [
  {
    id: 1, kicker: "I / Entry Orbit", icon: ShieldCheck,
    title: "A quiet vigilance,\nalways in orbit.",
    accent: "self-healing",
    body: "Palladia is an immune-inspired AI defense organism — surrounding your enterprise with a continuous, adaptive perimeter that learns the shape of normal and answers the unknown.",
    detail: { label: "POSTURE", value: "AUTONOMOUS · ADAPTIVE · EXPLAINABLE" },
  },
  {
    id: 2, kicker: "II / Perimeter Awareness", icon: Radar,
    title: "Every signal,\nheard at the edge.",
    accent: "telemetry fused",
    body: "Endpoint, network, cloud and IoT telemetry stream into Palladia and are enriched in real time with eight open threat-intelligence feeds — AbuseIPDB, AlienVault OTX, ThreatFox, URLHaus, MalwareBazaar, GreyNoise, OpenPhish, Censys.",
    detail: { label: "INTEL FEEDS", value: "8 LIVE SOURCES · GLOBAL COVERAGE" },
  },
  {
    id: 3, kicker: "III / Behavioral Intelligence", icon: Brain,
    title: "Behavior, learned\nas it happens.",
    accent: "anomaly aware",
    body: "Autoencoder neural networks model the baseline rhythm of your environment. Isolation Forest exposes rare events in high-dimensional traffic. Random Forest classifies the rest — brute force, recon, privilege escalation.",
    detail: { label: "MODELS", value: "AUTOENCODER · ISOLATION FOREST · RF" },
  },
  {
    id: 4, kicker: "IV / Threat Score Fusion", icon: Fingerprint,
    title: "One number\nthat tells the truth.",
    accent: "weighted reasoning",
    body: "Five weighted signals collapse into a single, defensible Threat Score — anomaly, danger signal, behavioral persistence, device risk, and external intelligence. Every alert carries its math.",
    detail: { label: "FORMULA", value: "Σ wᵢ · Sᵢ  →  THREATSCORE" },
  },
  {
    id: 5, kicker: "V / Autonomous Containment", icon: Lock,
    title: "Threats held\nin perfect stillness.",
    accent: "MITRE-mapped",
    body: "Detections map directly to MITRE ATT&CK — T1110 Brute Force, T1071 DNS Tunneling, T1046 Service Discovery, T1059 Command Interpreter, T1068 Privilege Escalation. Containment is suggested, evidenced, and reversible.",
    detail: { label: "FRAMEWORK", value: "MITRE ATT&CK · 5 PRIMARY VECTORS" },
  },
  {
    id: 6, kicker: "VI / Agentic Response Core", icon: Cpu,
    title: "Five agents,\none defense organism.",
    accent: "ReAct + Plan-Execute",
    body: "A Data agent gathers. An Analysis agent reasons. A Risk agent scores. A Response agent acts. A Report agent explains. They reason and act in turns — investigating threats the way a calm analyst would, only faster.",
    detail: { label: "ARCHITECTURE", value: "MULTI-AGENT · TOOL-USING · AUDITABLE" },
  },
  {
    id: 7, kicker: "VII / SOC Trust Surface", icon: KeyRound,
    title: "Your command surface,\nawaiting authority.",
    accent: "human-in-the-loop",
    body: "Analysts review evidence, approve actions, and keep the AI accountable through the Trust Dashboard — integrating with Splunk, Elastic, and QRadar so detection stays transparent, controllable, and auditable.",
    detail: { label: "INTEGRATIONS", value: "SPLUNK · ELASTIC · QRADAR" },
  },
];

const Hero = ({ progress }: { progress: MotionValue<number> }) => {
  const { springX, springY } = useMouse();
  const titleY = useTransform(progress, [0, 0.12], [0, -120]);
  const titleOpacity = useTransform(progress, [0, 0.08], [1, 0]);
  const titleScale = useTransform(progress, [0, 0.12], [1, 0.92]);
  
  const rotateX = useTransform(springY, [-1, 1], [2, -2]);
  const rotateY = useTransform(springX, [-1, 1], [-3, 3]);

  return (
    <section className="h-screen w-full flex items-center justify-center overflow-hidden pointer-events-none sticky top-0 z-20">
      <motion.div 
        style={{ y: titleY, opacity: titleOpacity, scale: titleScale, rotateX, rotateY }}
        className="flex flex-col items-center gap-8 perspective-1000"
      >
        <motion.div 
          initial={{ opacity: 0, scale: 0.9, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 2, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center text-center"
        >
          <div className="flex items-center gap-4 mb-10 overflow-hidden">
            <motion.div initial={{ width: 0 }} animate={{ width: 40 }} transition={{ delay: 0.5, duration: 1 }} className="h-px bg-gold" />
            <span className="text-xs tracking-[0.6em] text-gold uppercase font-display">Autonomous Intelligence</span>
            <motion.div initial={{ width: 0 }} animate={{ width: 40 }} transition={{ delay: 0.5, duration: 1 }} className="h-px bg-gold" />
          </div>
          
          <h1 className="text-[min(18vw,160px)] font-display font-bold leading-none tracking-tighter text-foreground relative">
            <span className="relative z-10">PALLADIA</span>
            <motion.span 
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 0.1, scale: 1.2 }}
              transition={{ duration: 3, delay: 0.5, ease: "easeOut" }}
              className="absolute inset-0 blur-3xl text-gold"
            >
              PALLADIA
            </motion.span>
          </h1>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            transition={{ delay: 1, duration: 2 }}
            className="mt-6 font-serif-accent text-lg text-muted-foreground max-w-xl italic"
          >
            A cinematic defense organism, <br /> evolved for the enterprise.
          </motion.p>
        </motion.div>

        <motion.div 
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-20 flex flex-col items-center gap-4 text-[10px] tracking-[0.4em] text-muted-foreground/40"
        >
          <span>INITIATE SEQUENCE</span>
          <ChevronDown className="w-4 h-4 text-gold/30" />
        </motion.div>
      </motion.div>
      
      <div className="god-ray" />
    </section>
  );
};

const Section = ({ s, i, active, progress }: { s: SceneItem, i: number, active: number, progress: MotionValue<number> }) => {
  const { springX, springY } = useMouse();
  const isActive = i === active;
  const isEven = i % 2 === 0;
  const Icon = s.icon;
  
  const sceneProgress = useTransform(progress, [0.15 + (i / SCENES.length) * 0.85, 0.15 + ((i + 1) / SCENES.length) * 0.85], [0, 1]);
  
  const sectionScale = useTransform(sceneProgress, [0, 0.5, 1], [0.96, 1, 1.02]);
  const sectionOpacity = useTransform(sceneProgress, [0, 0.06, 0.94, 1], [0, 1, 1, 0]);
  const sectionZ = useTransform(sceneProgress, [0, 1], [25, -35]);
  const sectionBlur = useTransform(sceneProgress, [0, 0.06, 0.94, 1], ["blur(6px)", "blur(0px)", "blur(0px)", "blur(6px)"]);

  const titleRotateX = useTransform(springY, [-1, 1], [3, -3]);
  const titleRotateY = useTransform(springX, [-1, 1], [-5, 5]);

  return (
    <section className="h-screen w-full flex items-center justify-center sticky top-0 overflow-hidden pointer-events-none z-10">
      <motion.div 
        style={{ 
          scale: sectionScale, 
          opacity: sectionOpacity, 
          translateZ: sectionZ,
          filter: sectionBlur
        }}
        className="w-full h-full flex px-8 md:px-24 relative perspective-1000"
      >
        <div className="god-ray opacity-20" />

        {/* Vertical Folio */}
        <motion.div 
          initial={{ opacity: 0, x: isEven ? -20 : 20 }}
          animate={{ opacity: isActive ? 1 : 0, x: 0 }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          className={`absolute top-0 bottom-0 flex flex-col justify-between py-12 text-[10px] tracking-wider-4 text-muted-foreground/30 uppercase vertical-rl ${isEven ? "left-12" : "right-12"}`}
        >
          <div className="flex items-center gap-4">
            <span className="h-px w-12 bg-gold/20" />
            <span>PALLADIA // ISSUE 08</span>
          </div>
          <div className="flex items-center gap-4">
            <span>SECTOR 0{s.id} // SECURE_NODE</span>
            <span className="h-px w-12 bg-gold/20" />
          </div>
        </motion.div>

        <div className={`my-auto w-full flex flex-col lg:flex-row gap-12 lg:gap-24 items-start justify-between`}>
          <div className={`flex flex-col gap-10 max-w-4xl ${isEven ? "lg:order-1" : "lg:order-2"}`}>
            
            <motion.div 
              initial={{ letterSpacing: "1em", opacity: 0 }}
              animate={{ 
                letterSpacing: isActive ? "0.5em" : "1em", 
                opacity: isActive ? 1 : 0 
              }}
              className="flex items-center gap-4 origin-left pointer-events-auto cursor-none"
            >
              <div className="h-0.5 w-16 bg-gold" />
              <span className="font-display text-[13px] text-gold uppercase">{s.kicker}</span>
            </motion.div>

            <motion.div 
              style={{ rotateX: titleRotateX, rotateY: titleRotateY }}
              className="relative pointer-events-auto cursor-none group"
            >
              <motion.span 
                initial={{ opacity: 0 }}
                animate={{ opacity: isActive ? 0.05 : 0 }}
                className="absolute -top-8 -left-4 text-[120px] font-display font-bold text-white pointer-events-none select-none blur-sm leading-none"
              >
                0{s.id}
              </motion.span>
              
              <h2 className="font-display font-light text-4xl md:text-5xl lg:text-6xl xl:text-7xl leading-tight tracking-tight text-foreground relative z-10 flex flex-wrap">
                {s.title.split("").map((char, index) => (
                  <motion.span
                    key={index}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ 
                      opacity: isActive ? 1 : 0, 
                      y: isActive ? 0 : 30,
                    }}
                    transition={{ 
                      duration: 0.9, 
                      delay: 0.2 + index * 0.025,
                      ease: [0.22, 1, 0.36, 1]
                    }}
                    className={`${char === "\n" ? "w-full" : ""} inline-block origin-bottom`}
                  >
                    {char === " " ? "\u00A0" : char}
                  </motion.span>
                ))}
              </h2>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : 20 }}
              transition={{ duration: 1.8, delay: 1 }}
              className="flex flex-col gap-8 max-w-2xl pointer-events-auto"
            >
              <div className="flex items-center gap-4">
                <div className="w-8 h-px bg-gold/40" />
                <span className="font-serif-accent italic text-2xl text-gold/90">{s.accent}</span>
              </div>
              <p className="font-sans text-lg md:text-xl text-muted-foreground/80 leading-relaxed drop-cap mag-columns">
                {s.body}
              </p>
            </motion.div>
          </div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: isActive ? 1 : 0, scale: isActive ? 1 : 0.9 }}
            transition={{ duration: 1.5, delay: 1.2 }}
            className={`hidden lg:flex flex-col gap-12 w-80 pt-20 ${isEven ? "lg:order-2" : "lg:order-1"}`}
          >
            <div className="data-card p-10 glass-panel relative overflow-hidden group">
              <div className="text-[11px] tracking-wider-4 text-muted-foreground/50 mb-8 border-b border-white/10 pb-4 uppercase flex items-center justify-between relative z-10">
                <span>Core Telemetry</span>
                <span className="h-2 w-2 bg-gold/60 rounded-full animate-pulse" />
              </div>
              <div className="space-y-6 relative z-10">
                {s.detail.value.split(" · ").map((v, idx) => (
                  <div key={idx} className="flex flex-col gap-2">
                    <span className="text-[9px] tracking-widest text-muted-foreground/40 uppercase">Segment 0{idx + 1}</span>
                    <span className="font-display text-sm text-gold/90">{v}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
};

export default function Index() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const progressValue = useMotionValue(0);
  const progressRef = useRef({ current: 0 });
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = scrollRef.current;
        if (!el) return;
        const max = el.scrollHeight - window.innerHeight;
        const p = Math.max(0, Math.min(1, window.scrollY / max));
        progressRef.current.current = p;
        progressValue.set(p);
        
        // Narrative mapping: 0-15% is Hero, 15-100% is Scenes
        if (p < 0.08) {
          if (activeRef.current !== -1) {
            activeRef.current = -1;
            setActive(-1);
          }
        } else {
          const sceneP = (p - 0.08) / 0.92;
          const idx = Math.min(SCENES.length - 1, Math.floor(sceneP * SCENES.length));
          if (activeRef.current !== idx) {
            activeRef.current = idx;
            setActive(idx);
          }
        }
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(raf); };
  }, [progressValue]);

  return (
    <ScrollCtx.Provider value={{ progress: progressRef.current }}>
      <div className="fixed inset-0 z-0">
        <Scene />
        <div className="pointer-events-none absolute inset-0 fog-overlay" />
        <div className="pointer-events-none absolute inset-0" style={{ boxShadow: "inset 0 0 240px 40px hsl(220 24% 3% / 0.9)" }} />
      </div>

      <main ref={scrollRef} className="relative z-10 h-[1800vh]">
        <Hero progress={progressValue} />
        
        {SCENES.map((s, i) => (
          <Section key={s.id} s={s} i={i} active={active} progress={progressValue} />
        ))}
      </main>

      <div className="relative z-20">
        <PalladiaFooter />
      </div>
    </ScrollCtx.Provider>
  );
}
