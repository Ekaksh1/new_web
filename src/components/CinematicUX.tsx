import { useEffect, useState, useRef } from "react";
import { motion, useSpring, useTransform, useMotionValue } from "framer-motion";
import { useMouse } from "@/context/MouseContext";

export const CinematicUX = () => {
  const { springX, springY } = useMouse();
  const [isPointer, setIsPointer] = useState(false);
  const [velocity, setVelocity] = useState(0);
  const lastPos = useRef({ x: 0, y: 0 });
  const lastTime = useRef(performance.now());

  // Cursor coordinates in pixels
  const cursorX = useMotionValue(-100);
  const cursorY = useMotionValue(-100);
  
  const smoothX = useSpring(cursorX, { damping: 25, stiffness: 250 });
  const smoothY = useSpring(cursorY, { damping: 25, stiffness: 250 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const now = performance.now();
      const dt = now - lastTime.current;
      const dx = e.clientX - lastPos.current.x;
      const dy = e.clientY - lastPos.current.y;
      
      const v = Math.sqrt(dx * dx + dy * dy) / dt;
      setVelocity(Math.min(v, 2)); // Cap for aesthetic reasons

      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      
      lastPos.current = { x: e.clientX, y: e.clientY };
      lastTime.current = now;

      const target = e.target as HTMLElement;
      setIsPointer(
        window.getComputedStyle(target).cursor === "pointer" ||
        target.tagName === "A" ||
        target.tagName === "BUTTON"
      );
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // "Eye" dilation and elongation based on velocity
  const scaleX = useTransform(smoothX, (v) => 1 + velocity * 0.5);
  const scaleY = useTransform(smoothY, (v) => 1 - velocity * 0.2);
  const rotate = useTransform(smoothX, (v) => velocity * 15);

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
          animate={{ opacity: velocity > 0.5 ? 0.4 : 0 }}
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-gold/30 blur-sm"
        />
      </motion.div>
    </>
  );
};
