import React, { useRef, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

export default function TiltCard3D({ children, className = '', intensity = 12, onClick }) {
  const cardRef = useRef(null);
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
  const [hovered, setHovered] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { stiffness: 260, damping: 20, mass: 0.55 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [intensity, -intensity]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-intensity, intensity]), springConfig);

  const handleMouseMove = (e) => {
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    mouseX.set(px - 0.5);
    mouseY.set(py - 0.5);
    setHovered(true);
    setGlare({ x: px * 100, y: py * 100, opacity: 0.22 });
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setHovered(false);
    setGlare((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div style={{ perspective: '1200px' }} className="h-full">
      <motion.div
        ref={cardRef}
        data-cursor
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        whileTap={{ scale: 0.985 }}
        className={`relative h-full transition-all duration-300 ${className}`}
      >
        {/* Cantoneiras Laser Violetas que Travam no Hover */}
        <span
          className={`pointer-events-none absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#A855F7] z-30 transition-all duration-200 ${
            hovered ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
          }`}
        />
        <span
          className={`pointer-events-none absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-[#A855F7] z-30 transition-all duration-200 ${
            hovered ? 'opacity-100 scale-100' : 'opacity-0 scale-75'
          }`}
        />

        {/* Brilho Especular 3D em Branco Metálico + Roxo/Violeta Oficial Furius */}
        <div
          className="pointer-events-none absolute inset-0 z-20 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: glare.opacity,
            background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255, 255, 255, 0.32), rgba(139, 92, 246, 0.28) 34%, rgba(74, 12, 107, 0.22) 55%, transparent 72%)`,
          }}
        />
        {children}
      </motion.div>
    </div>
  );
}
