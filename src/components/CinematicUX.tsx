import { useEffect, useState, useRef } from "react";
import { motion, useSpring, useTransform, useMotionValue } from "framer-motion";
import { useMouse } from "@/context/MouseContext";

export const CinematicUX = () => {
  const { springX, springY } = useMouse();
  const [isPointer, setIsPointer] = useState(false);
  const lastPos = useRef({ x: 0, y: 0 });
  const lastTime = useRef(performance.now());
  const pointerState = useRef(false);

  // Cursor coordinates in pixels
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  const velocity = useMotionValue(0);
  
  const smoothX = useSpring(cursorX, { damping: 25, stiffness: 250 });
  const smoothY = useSpring(cursorY, { damping: 25, stiffness: 250 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const now = performance.now();
      const dt = now - lastTime.current;
      const dx = e.clientX - lastPos.current.x;
      const dy = e.clientY - lastPos.current.y;
      
      const v = Math.sqrt(dx * dx + dy * dy) / dt;
      velocity.set(Math.min(v, 2)); // Cap for aesthetic reasons

      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      
      lastPos.current = { x: e.clientX, y: e.clientY };
      lastTime.current = now;

      const target = e.target as HTMLElement;
      const nextIsPointer = Boolean(
        target?.closest?.("a, button, [role='button'], [data-pointer='true']") ||
        target?.tagName === "A" ||
        target?.tagName === "BUTTON"
      );

      if (nextIsPointer !== pointerState.current) {
        pointerState.current = nextIsPointer;
        setIsPointer(nextIsPointer);
      }
    };

    window.addEventListener("pointermove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMouseMove);
  }, [cursorX, cursorY, velocity]);

  // "Eye" dilation and elongation based on velocity
  const scaleX = useTransform(velocity, (v) => 1 + v * 0.5);
  const scaleY = useTransform(velocity, (v) => 1 - v * 0.2);
  const rotate = useTransform(velocity, (v) => v * 15);
  const trailOpacity = useTransform(velocity, (v) => (v > 0.5 ? 0.4 : 0));

  return (
    <>
      {/* Cinematic Overlays */}
      <div className="noise-overlay fixed inset-0 z-[9998] pointer-events-none opacity-40 mix-blend-overlay" />
      <div className="fixed inset-0 z-[9997] pointer-events-none shadow-[inset_0_0_15vw_rgba(0,0,0,0.8)]" />

      {/* Advanced Liquid Cursor */}
      <motion.div 
        className="fixed top-0 left-0 z-[9999] pointer-events-none hidden md:block"
        style={{ 
          x: smoothX, 
          y: smoothY,
          translateX: "-50%",
          translateY: "-50%"
        }}
      >
        {/* Outer Halo */}
        <motion.div 
          animate={{ 
            scale: isPointer ? 1.5 : 1,
            opacity: isPointer ? 0.8 : 0.2
          }}
          className="absolute -inset-10 rounded-full border border-gold/20 backdrop-blur-[2px]"
        />

        {/* The "Eye" Core */}
        <motion.div 
          style={{ scaleX, scaleY, rotate }}
          animate={{ 
            width: isPointer ? 40 : 8,
            height: isPointer ? 40 : 8,
            backgroundColor: isPointer ? "transparent" : "hsl(var(--gold))",
            border: isPointer ? "1px solid hsl(var(--gold))" : "none"
          }}
          className="rounded-full shadow-[0_0_15px_rgba(212,175,55,0.4)]"
        />

        {/* Velocity Trail (Optional but adds character) */}
        <motion.div 
          style={{ opacity: trailOpacity }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-gold/30 blur-sm"
        />
      </motion.div>
    </>
  );
};
