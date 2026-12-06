import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#*+=-';

// ============================================================================
// 1. SCRAMBLE TEXT (DECODIFICADOR TÁTICO DE LETRAS NO SCROLL E NO HOVER)
// ============================================================================
export function ScrambleText({
  text,
  className = '',
  speed = 24,
  scrambleOnHover = true,
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.35 });
  const [display, setDisplay] = useState(text);
  const animRef = useRef(null);

  const triggerScramble = useCallback(() => {
    if (animRef.current) clearInterval(animRef.current);
    let iteration = 0;
    const target = String(text);

    animRef.current = setInterval(() => {
      const next = target
        .split('')
        .map((char, idx) => {
          if (char === ' ' || char === '•') return char;
          if (idx < iteration) return target[idx];
          return GLYPHS[(idx * 7 + Math.floor(iteration * 3)) % GLYPHS.length];
        })
        .join('');

      setDisplay(next);
      iteration += 0.45;
      if (iteration >= target.length) {
        clearInterval(animRef.current);
        setDisplay(target);
      }
    }, speed);
  }, [text, speed]);

  useEffect(() => {
    if (isInView) {
      triggerScramble();
    }
    return () => {
      if (animRef.current) clearInterval(animRef.current);
    };
  }, [isInView, triggerScramble]);

  return (
    <span
      ref={ref}
      onMouseEnter={scrambleOnHover ? triggerScramble : undefined}
      className={`inline-block ${className}`}
    >
      {display}
    </span>
  );
}

// ============================================================================
// 2. SPLIT KINETIC HEADING (LETRAS 3D COM REVEAL EM CASCATA + ONDA NO HOVER)
// ============================================================================
export function SplitKineticHeading({
  text,
  highlightWords = [],
  as: Tag = 'h2',
  className = '',
  delay = 0,
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.25 });

  const words = String(text).split(' ');
  const highlightSet = new Set(highlightWords.map((w) => w.toUpperCase()));

  let charCounter = 0;

  return (
    <Tag
      ref={ref}
      style={{ perspective: '900px' }}
      className={`flex flex-wrap gap-x-[0.26em] gap-y-1 ${className}`}
    >
      {words.map((word, wIdx) => {
        const cleanWord = word.replace(/[.,!?:;]/g, '').toUpperCase();
        const isViolet = highlightSet.has(cleanWord) || highlightSet.has(word.toUpperCase());

        return (
          <span key={`${word}-${wIdx}`} className="inline-flex overflow-hidden py-0.5">
            {word.split('').map((char, cIdx) => {
              const currentIdx = charCounter++;
              return (
                <motion.span
                  key={`${char}-${cIdx}`}
                  initial={{ y: '115%', rotateX: -80, opacity: 0 }}
                  animate={
                    isInView
                      ? { y: '0%', rotateX: 0, opacity: 1 }
                      : { y: '115%', rotateX: -80, opacity: 0 }
                  }
                  transition={{
                    duration: 0.55,
                    delay: delay + currentIdx * 0.018,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  whileHover={{
                    y: -5,
                    color: '#A855F7',
                    transition: { duration: 0.12 },
                  }}
                  className={`inline-block will-change-transform select-none ${
                    isViolet ? 'text-[#A855F7]' : 'text-white'
                  }`}
                >
                  {char}
                </motion.span>
              );
            })}
          </span>
        );
      })}
    </Tag>
  );
}

// ============================================================================
// 3. VELOCITY SCROLL MARQUEE (FAIXA CINÉTICA REATIVA À VELOCIDADE DO SCROLL)
// ============================================================================
function VelocityTrack({ baseVelocity = -3, children }) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 45, stiffness: 360 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 4.5], { clamp: false });
  const skewX = useTransform(smoothVelocity, [-1200, 0, 1200], [10, 0, -10]);

  const x = useTransform(baseX, (v) => `${((v % 50) + 50) % 50 - 50}%`);
  const dirRef = useRef(1);

  useAnimationFrame((_, delta) => {
    let moveBy = dirRef.current * baseVelocity * (delta / 1000);
    const vf = velocityFactor.get();
    if (vf < 0) dirRef.current = -1;
    else if (vf > 0) dirRef.current = 1;

    moveBy += dirRef.current * moveBy * Math.abs(vf);
    baseX.set(baseX.get() + moveBy);
  });

  return (
    <div className="overflow-hidden whitespace-nowrap flex flex-nowrap">
      <motion.div style={{ x, skewX }} className="flex whitespace-nowrap flex-nowrap gap-10">
        {children}
        {children}
      </motion.div>
    </div>
  );
}

export function VelocityScrollRibbon() {
  return (
    <section className="py-6 sm:py-10 bg-[#050409] border-y border-[#808080]/25 overflow-hidden select-none space-y-2">
      <VelocityTrack baseVelocity={-2.8}>
        <div className="flex items-center gap-10 text-3xl sm:text-5xl md:text-6xl font-display font-bold uppercase tracking-tight">
          <span className="text-white">FURIUS BARCOS</span>
          <span className="text-[#8B5CF6]">///</span>
          <span className="text-stroke-zinc">MAKINUS 630 PRO</span>
          <span className="text-[#8B5CF6]">///</span>
          <span className="text-white">FALCUS Z-570 & BRABUS 600</span>
          <span className="text-[#8B5CF6]">///</span>
          <span className="text-stroke-violet">MERCURY RACING V10</span>
          <span className="text-[#8B5CF6]">///</span>
        </div>
      </VelocityTrack>

      <VelocityTrack baseVelocity={2.4}>
        <div className="flex items-center gap-10 text-xs sm:text-sm font-mono-tech font-bold uppercase tracking-[0.35em] text-[#CCCCCC]">
          <span>9 ANOS PRODUZINDO SONHOS</span>
          <span className="text-[#A855F7]">●</span>
          <span className="text-white">ALUMÍNIO NAVAL 5052-H34 • SOLDA TIG</span>
          <span className="text-[#A855F7]">●</span>
          <span>MODELAGEM FORMA 3D B-REP</span>
          <span className="text-[#A855F7]">●</span>
          <span className="text-white">GOIÂNIA - GO • EXPEDIÇÃO BRASIL</span>
          <span className="text-[#A855F7]">●</span>
        </div>
      </VelocityTrack>
    </section>
  );
}

// ============================================================================
// 4. MAGNETIC BUTTON (ROXO OFICIAL FURIUS #4A0C6B + VIOLETA #7C3AED)
// ============================================================================
export function MagneticButton({
  children,
  onClick,
  variant = 'primary', // 'primary' | 'outline' | 'dark'
  className = '',
  type = 'button',
}) {
  const btnRef = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 260, damping: 18 });
  const sy = useSpring(my, { stiffness: 260, damping: 18 });

  const handleMove = (e) => {
    const rect = btnRef.current?.getBoundingClientRect();
    if (!rect) return;
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    mx.set(dx * 0.22);
    my.set(dy * 0.26);
  };

  const handleLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const styles =
    variant === 'primary'
      ? 'bg-furius-brand text-white hover:text-[#000000] border border-[#A855F7]/45'
      : variant === 'outline'
      ? 'bg-[#09080E] text-white border border-[#CCCCCC]/30 hover:border-[#A855F7]'
      : 'bg-[#2A2A2A] text-[#CCCCCC] border border-white/10 hover:border-white';

  return (
    <motion.button
      ref={btnRef}
      type={type}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{ x: sx, y: sy }}
      whileTap={{ scale: 0.96 }}
      className={`group relative overflow-hidden clip-chamfer font-display font-bold uppercase tracking-[0.2em] transition-colors duration-200 cursor-pointer ${styles} ${className}`}
    >
      {/* Sweep diagonal de energia no hover */}
      <span
        className={`pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-out ${
          variant === 'primary' ? 'bg-white' : 'bg-furius-brand'
        }`}
      />
      <span className="relative z-10 inline-flex items-center justify-center gap-2.5">
        {children}
      </span>
    </motion.button>
  );
}

// ============================================================================
// 5. TACTICAL RETICLE CURSOR (MIRA AEROESPACIAL PRETO/BRANCO/VIOLETA FURIUS)
// ============================================================================
export function TacticalCursor() {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [enabled] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches
  );

  const cx = useMotionValue(-100);
  const cy = useMotionValue(-100);
  const rx = useSpring(cx, { stiffness: 420, damping: 28 });
  const ry = useSpring(cy, { stiffness: 420, damping: 28 });

  useEffect(() => {
    if (!enabled) return;
    document.body.classList.add('custom-cursor-ready');

    const onMove = (e) => {
      cx.set(e.clientX);
      cy.set(e.clientY);
      setHovered(Boolean(e.target.closest('a, button, input, select, [data-cursor]')));
    };
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    window.addEventListener('mousemove', onMove);
    window.addEventListener('mousedown', onDown);
    window.addEventListener('mouseup', onUp);

    return () => {
      document.body.classList.remove('custom-cursor-ready');
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
    };
  }, [cx, cy, enabled]);

  if (!enabled) return null;

  return (
    <>
      {/* Ponto central laser violeta */}
      <motion.div
        style={{ x: cx, y: cy }}
        className="hidden md:block fixed top-0 left-0 -ml-1 -mt-1 w-2 h-2 rounded-full bg-[#A855F7] pointer-events-none z-[9999]"
      />
      {/* Mira externa com lock tático */}
      <motion.div
        style={{ x: rx, y: ry }}
        animate={{
          scale: pressed ? 0.78 : hovered ? 1.45 : 1,
          rotate: hovered ? 45 : 0,
        }}
        transition={{ duration: 0.16 }}
        className={`hidden md:flex fixed top-0 left-0 -ml-4 -mt-4 w-8 h-8 items-center justify-center pointer-events-none z-[9998] border transition-colors ${
          hovered
            ? 'border-[#A855F7] bg-[#4A0C6B]/30 rounded-sm'
            : 'border-white/45 rounded-full'
        }`}
      />
    </>
  );
}

// ============================================================================
// 6. TACÔMETRO DIGITAL CURVO OVERDRIVE VIOLETA (PARA O SIMULADOR 3D)
// ============================================================================
export function SpeedTachometerHUD({ knots = 0, maxKnots = 88, rpm = 0 }) {
  const ratio = Math.min(1, Math.max(0, knots / Math.max(1, maxKnots)));
  const dashOffset = 220 - ratio * 220;
  const isOverdrive = ratio > 0.72;

  return (
    <div className="flex items-center gap-4">
      <div className="relative w-20 h-14 flex items-end justify-center">
        <svg viewBox="0 0 100 62" className="w-full h-full overflow-visible">
          <path
            d="M 10 54 A 40 40 0 0 1 90 54"
            fill="none"
            stroke="rgba(255,255,255,0.12)"
            strokeWidth="7"
            strokeLinecap="square"
          />
          <path
            d="M 10 54 A 40 40 0 0 1 90 54"
            fill="none"
            stroke={isOverdrive ? '#A855F7' : '#FFFFFF'}
            strokeWidth="7"
            strokeDasharray="220"
            strokeDashoffset={dashOffset}
            strokeLinecap="square"
            className="transition-all duration-150"
          />
        </svg>
        <div className="absolute bottom-0 text-center">
          <span
            className={`text-lg font-display font-bold leading-none ${
              isOverdrive ? 'text-[#A855F7]' : 'text-white'
            }`}
          >
            {knots}
          </span>
          <span className="text-[8px] font-mono-tech text-[#CCCCCC] block">NÓS</span>
        </div>
      </div>

      <div className="text-right">
        <span className="text-[9px] font-mono-tech uppercase tracking-widest text-[#808080] block">
          TELEMETRIA MERCURY
        </span>
        <span className="text-base font-mono-tech font-bold text-white block">{rpm} RPM</span>
        <span
          className={`text-[9px] font-mono-tech font-bold uppercase ${
            isOverdrive ? 'text-[#A855F7] animate-pulse' : 'text-[#CCCCCC]'
          }`}
        >
          {isOverdrive ? '● OVERDRIVE VIOLET' : '● ESTÁVEL'}
        </span>
      </div>
    </div>
  );
}
