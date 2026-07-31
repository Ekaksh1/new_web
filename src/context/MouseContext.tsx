import React, { createContext, useContext, useEffect } from "react";
import { useMotionValue, useSpring, type MotionValue } from "framer-motion";

interface MouseContextType {
  x: MotionValue<number>;
  y: MotionValue<number>;
  springX: MotionValue<number>;
  springY: MotionValue<number>;
}

const MouseContext = createContext<MouseContextType | null>(null);

export const MouseProvider = ({ children }: { children: React.ReactNode }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  
  // Smooth springs for "Eye Tracking" and heavy movement
  const springX = useSpring(x, { stiffness: 100, damping: 30, restDelta: 0.001 });
  const springY = useSpring(y, { stiffness: 100, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Normalize to -1 to 1 for easy math in shaders/transforms
      x.set((e.clientX / window.innerWidth) * 2 - 1);
      y.set((e.clientY / window.innerHeight) * 2 - 1);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [x, y]);

  return (
    <MouseContext.Provider value={{ x, y, springX, springY }}>
      {children}
    </MouseContext.Provider>
  );
};

export const useMouse = () => {
  const ctx = useContext(MouseContext);
  if (!ctx) throw new Error("useMouse must be used within MouseProvider");
  return ctx;
};
