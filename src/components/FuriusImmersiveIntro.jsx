import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Cpu, Gauge, Layers, Sparkles } from 'lucide-react';
import { ScrambleText } from './KineticTypography';
import { soundFX } from '../utils/soundEngine';

const SLIDE_DURATION_MS = 1600; // 4 slides x 1.6s = 6.4s total (>= 5s mínimo pedido)

const INTRO_SLIDES = [
  {
    id: 'dna',
    num: '01',
    chapter: 'DNA FURIUS',
    kicker: 'ENGENHARIA NAVAL • GOIÂNIA - BRASIL',
    titleTop: '9 ANOS PRODUZINDO',
    titleAccent: 'SONHOS EM ALUMÍNIO',
    subtitle:
      'Cascos de alta performance em liga naval 5052-H34 com solda TIG contínua e acabamento artesanal de fábrica.',
    metric: 'STEPPED-V HULL • SOLDA 100% TIG',
    statValue: '5052',
    statUnit: 'LIGA H34',
    image: '/renders/makinus-630.jpg',
    icon: Sparkles,
    initialMotion: { scale: 1.12, x: 0, y: 0 },
    animateMotion: { scale: 1.02, x: -12, y: 0 },
    glowPos: '30% 45%',
  },
  {
    id: 'fleet',
    num: '02',
    chapter: 'FROTA 3D CAD',
    kicker: 'MODELAGEM FORMA B-REP EM TEMPO REAL',
    titleTop: 'MAKINUS • BRABUS',
    titleAccent: 'FALCUS & GT-R 750',
    subtitle:
      'Sete tampas vedadas com abertura 3D, bases inox usinadas de 3/4" e poltronas concha anatômicas vazadas.',
    metric: '05 BARCOS EM 3D • BLUEPRINTS CAD',
    statValue: '360°',
    statUnit: 'WEBGL CAD',
    image: '/renders/furius-x1.jpg',
    icon: Cpu,
    initialMotion: { scale: 1.1, x: 22, y: 0 },
    animateMotion: { scale: 1.01, x: -8, y: 0 },
    glowPos: '65% 40%',
  },
  {
    id: 'eva',
    num: '03',
    chapter: 'PISOS EVA 90°',
    kicker: 'REVESTIMENTO NÁUTICO FRESADO EM CNC',
    titleTop: 'PROA, COCKPIT & POPA',
    titleAccent: 'ENVELOPAMENTO 90°',
    subtitle:
      'Pisos completos parede a parede ou interior 100% envelopado com duplas de cores exclusivas e linhas CNC.',
    metric: '10 CORES DUPLAS • 05 LAYOUTS CNC',
    statValue: '8MM',
    statUnit: 'EVA NAVAL',
    image: '/renders/furius-gtr.jpg',
    icon: Layers,
    initialMotion: { scale: 1.03, x: -20, y: 6 },
    animateMotion: { scale: 1.11, x: 8, y: -4 },
    glowPos: '50% 55%',
  },
  {
    id: 'mercury',
    num: '04',
    chapter: 'MERCURY V8/V10',
    kicker: 'PROPULSÃO OFICIAL MERCURY RACING',
    titleTop: 'ATÉ 400 HP V10',
    titleAccent: 'SHOWROOM 3D ATIVO',
    subtitle:
      'Rabeta Sport Master em inox, Jack Plate hidráulico e hélice de 4 pás prontos para aceleração imediata.',
    metric: 'ATÉ 88 NÓS • OVERDRIVE RACING',
    statValue: '400R',
    statUnit: 'V10 RACING',
    image: '/renders/mercury-racing.jpg',
    icon: Gauge,
    initialMotion: { scale: 1.02, x: 0, y: 10 },
    animateMotion: { scale: 1.1, x: 0, y: -6 },
    glowPos: '60% 38%',
  },
];

const TOTAL_DURATION_MS = INTRO_SLIDES.length * SLIDE_DURATION_MS; // 6400ms (6.4s)

export default function FuriusImmersiveIntro({ onDone }) {
  const [elapsedMs, setElapsedMs] = useState(0);
  const doneCalledRef = useRef(false);
  const startTimeRef = useRef(null);
  const pendingJumpMsRef = useRef(null);

  const finishIntro = () => {
    if (doneCalledRef.current) return;
    doneCalledRef.current = true;
    soundFX.playWhoosh();
    onDone();
  };

  // Pré-carrega os renders dos slides e trava o scroll de fundo durante a intro
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    INTRO_SLIDES.forEach((s) => {
      const img = new Image();
      img.src = s.image;
    });

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  // Loop de tempo contínuo a 60fps para controlar os 4 slides (6.4s totais)
  useEffect(() => {
    startTimeRef.current = performance.now();
    let rafId;

    const tick = (now) => {
      if (pendingJumpMsRef.current !== null) {
        startTimeRef.current = now - pendingJumpMsRef.current;
        pendingJumpMsRef.current = null;
      }
      const elapsed = Math.max(0, now - startTimeRef.current);
      if (elapsed >= TOTAL_DURATION_MS) {
        setElapsedMs(TOTAL_DURATION_MS);
        if (!doneCalledRef.current) {
          doneCalledRef.current = true;
          setTimeout(() => {
            onDone();
          }, 220);
        }
        return;
      }
      setElapsedMs(elapsed);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onDone]);

  const jumpToSlide = (idx) => {
    soundFX.playTick();
    const targetElapsed = idx * SLIDE_DURATION_MS;
    pendingJumpMsRef.current = targetElapsed;
    setElapsedMs(targetElapsed);
  };

  const activeIndex = Math.min(
    INTRO_SLIDES.length - 1,
    Math.floor(elapsedMs / SLIDE_DURATION_MS)
  );
  const activeSlide = INTRO_SLIDES[activeIndex];
  const ActiveIcon = activeSlide.icon;
  const totalPct = Math.min(100, Math.round((elapsedMs / TOTAL_DURATION_MS) * 100));

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{
        opacity: 0,
        scale: 1.05,
        filter: 'blur(10px)',
      }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[120] bg-[#000000] text-white overflow-hidden select-none flex flex-col justify-between"
    >
      {/* CAMADA 1: SLIDES CINEMATOGRÁFICOS EM TELA CHEIA COM KEN BURNS & TRANSIÇÃO SUAVE */}
      <div className="absolute inset-0">
        <AnimatePresence mode="sync">
          <motion.div
            key={activeSlide.id}
            initial={{
              opacity: 0,
              scale: activeSlide.initialMotion.scale,
              x: activeSlide.initialMotion.x,
              y: activeSlide.initialMotion.y,
            }}
            animate={{
              opacity: 1,
              scale: activeSlide.animateMotion.scale,
              x: activeSlide.animateMotion.x,
              y: activeSlide.animateMotion.y,
            }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 0.55, ease: 'easeInOut' },
              scale: { duration: SLIDE_DURATION_MS / 1000 + 0.45, ease: 'linear' },
              x: { duration: SLIDE_DURATION_MS / 1000 + 0.45, ease: 'linear' },
              y: { duration: SLIDE_DURATION_MS / 1000 + 0.45, ease: 'linear' },
            }}
            className="absolute inset-0 will-change-transform"
          >
            <img
              src={activeSlide.image}
              alt={activeSlide.chapter}
              className="w-full h-full object-cover object-center"
            />
          </motion.div>
        </AnimatePresence>

        {/* Vinheta Obsidiana + Luz Atmosférica Roxo Furius (#4A0C6B) & Violeta (#8B5CF6) */}
        <div
          className="absolute inset-0 transition-all duration-700"
          style={{
            background: `
              radial-gradient(circle at ${activeSlide.glowPos}, rgba(139, 92, 246, 0.24) 0%, rgba(74, 12, 107, 0.34) 36%, rgba(0, 0, 0, 0.88) 78%),
              linear-gradient(90deg, rgba(0, 0, 0, 0.94) 0%, rgba(0, 0, 0, 0.72) 48%, rgba(0, 0, 0, 0.42) 100%),
              linear-gradient(180deg, rgba(0, 0, 0, 0.82) 0%, transparent 28%, transparent 66%, rgba(0, 0, 0, 0.95) 100%)
            `,
          }}
        />

        {/* Grade Tática CAD Sutil + Scanline Laser */}
        <div className="absolute inset-0 bg-cad-grid opacity-55 pointer-events-none" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#8B5CF6]/12 to-transparent animate-scanline" />
      </div>

      {/* Cantoneiras Aeroespaciais nas 4 Bordas */}
      <span className="pointer-events-none absolute top-4 left-4 sm:top-6 sm:left-6 w-5 h-5 border-t-2 border-l-2 border-white/30 z-20" />
      <span className="pointer-events-none absolute top-4 right-4 sm:top-6 sm:right-6 w-5 h-5 border-t-2 border-r-2 border-[#A855F7]/80 z-20" />
      <span className="pointer-events-none absolute bottom-4 left-4 sm:bottom-6 sm:left-6 w-5 h-5 border-b-2 border-l-2 border-white/30 z-20" />
      <span className="pointer-events-none absolute bottom-4 right-4 sm:bottom-6 sm:right-6 w-5 h-5 border-b-2 border-r-2 border-[#A855F7]/80 z-20" />

      {/* CAMADA 2: HEADER MINIMALISTA COM LOGO OFICIAL VETORIZADA + BOTÃO PULAR */}
      <header className="relative z-20 w-full max-w-[1600px] mx-auto px-6 sm:px-12 pt-7 sm:pt-10 flex items-center justify-between gap-4">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="flex items-center gap-4"
        >
          <img
            src="/furius-logo.svg"
            alt="Furius Barcos"
            className="h-6 sm:h-8 w-auto object-contain drop-shadow-[0_0_22px_rgba(139,92,246,0.55)]"
          />
          <span className="hidden md:inline-flex items-center gap-2 pl-4 border-l border-white/15 text-[10px] font-mono-tech uppercase tracking-[0.26em] text-zinc-300">
            <span className="w-1.5 h-1.5 rounded-full bg-[#A855F7] animate-ping" />
            SHOWROOM INTERATIVO 3D
          </span>
        </motion.div>

        <div className="flex items-center gap-3 sm:gap-5">
          <div className="hidden sm:flex items-center gap-1.5 text-xs font-mono-tech tracking-widest">
            <span className="text-[#A855F7] font-bold">{activeSlide.num}</span>
            <span className="text-zinc-600">/</span>
            <span className="text-zinc-400">0{INTRO_SLIDES.length}</span>
          </div>

          <button
            type="button"
            onClick={finishIntro}
            className="group inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/[0.06] hover:bg-furius-brand border border-white/15 hover:border-[#A855F7] backdrop-blur-md text-[10px] sm:text-[11px] font-mono-tech font-bold uppercase tracking-[0.2em] text-zinc-200 hover:text-white transition-all cursor-pointer"
          >
            <span>Entrar Direto</span>
            <span className="hidden sm:inline text-zinc-400 group-hover:text-white/80">[ESC]</span>
            <ArrowRight size={13} className="text-[#A855F7] group-hover:text-white group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </header>

      {/* CAMADA 3: CONTEÚDO CENTRAL DO SLIDE ATIVO (TIPOGRAFIA CINÉTICA & TELEMETRIA) */}
      <main className="relative z-20 w-full max-w-[1600px] mx-auto px-6 sm:px-12 my-auto py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.id}
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-4 sm:space-y-5"
              >
                {/* Kicker Tático */}
                <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-[#4A0C6B]/35 border border-[#8B5CF6]/50 backdrop-blur-md">
                  <ActiveIcon size={13} className="text-[#A855F7]" />
                  <span className="text-[10px] sm:text-[11px] font-mono-tech font-bold uppercase tracking-[0.24em] text-zinc-100">
                    <ScrambleText text={activeSlide.kicker} speed={18} scrambleOnHover={false} />
                  </span>
                </div>

                {/* Título Monumental em Duas Linhas */}
                <div className="space-y-1">
                  <motion.h1
                    initial={{ opacity: 0, x: -18 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.42, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
                    className="text-3xl sm:text-5xl md:text-7xl font-display font-bold uppercase tracking-tight leading-[0.98] text-white"
                  >
                    {activeSlide.titleTop}
                  </motion.h1>
                  <motion.div
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.46, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                    className="text-3xl sm:text-5xl md:text-7xl font-display font-bold uppercase tracking-tight leading-[0.98] bg-gradient-to-r from-[#FFFFFF] via-[#C084FC] to-[#8B5CF6] bg-clip-text text-transparent drop-shadow-[0_0_32px_rgba(139,92,246,0.38)]"
                  >
                    {activeSlide.titleAccent}
                  </motion.div>
                </div>

                {/* Descrição Curta & Direta */}
                <p className="text-xs sm:text-base text-zinc-300 max-w-xl leading-relaxed font-normal">
                  {activeSlide.subtitle}
                </p>

                {/* Selo Técnico do Ato */}
                <div className="pt-1 flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-black/65 border border-white/15 text-[10px] sm:text-[11px] font-mono-tech uppercase tracking-[0.2em] text-[#CCCCCC]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6]" />
                    {activeSlide.metric}
                  </span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Card Lateral Flutuante com Número Monumental & Especificação do Slide */}
          <div className="hidden lg:flex lg:col-span-4 justify-end">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.id}
                initial={{ opacity: 0, scale: 0.94, y: 18 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -14 }}
                transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                className="glass-panel-violet rounded-2xl p-6 w-64 relative overflow-hidden"
              >
                <span className="pointer-events-none absolute -right-3 -top-5 text-8xl font-display font-bold text-stroke-violet opacity-35">
                  {activeSlide.num}
                </span>
                <span className="text-[10px] font-mono-tech uppercase tracking-[0.25em] text-[#A855F7] block">
                  ATO {activeSlide.num} • {activeSlide.chapter}
                </span>
                <div className="mt-4 flex items-baseline gap-2">
                  <span className="text-4xl font-display font-bold text-white tracking-tight">
                    {activeSlide.statValue}
                  </span>
                  <span className="text-xs font-mono-tech font-bold uppercase text-zinc-300">
                    {activeSlide.statUnit}
                  </span>
                </div>
                <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-[10px] font-mono-tech text-zinc-400">
                  <span>IGNIÇÃO 3D</span>
                  <span className="text-white font-bold">{totalPct}%</span>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* CAMADA 4: TIMELINE INTERATIVA DE 4 SLIDES SEGMENTADOS (ESTILO STORY / SUPERCAR LAUNCH) */}
      <footer className="relative z-20 w-full max-w-[1600px] mx-auto px-6 sm:px-12 pb-7 sm:pb-10 space-y-3">
        <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
          {INTRO_SLIDES.map((slide, idx) => {
            const slideStart = idx * SLIDE_DURATION_MS;
            const rawFill = ((elapsedMs - slideStart) / SLIDE_DURATION_MS) * 100;
            const fillPct = Math.max(0, Math.min(100, rawFill));
            const isActive = idx === activeIndex;
            const isPast = idx < activeIndex;

            return (
              <button
                key={slide.id}
                type="button"
                onClick={() => jumpToSlide(idx)}
                className="group text-left space-y-2 focus:outline-none cursor-pointer"
              >
                <div className="flex items-center justify-between text-[10px] sm:text-[11px] font-mono-tech uppercase tracking-wider">
                  <span
                    className={`transition-colors truncate ${
                      isActive
                        ? 'text-white font-bold'
                        : isPast
                        ? 'text-zinc-300'
                        : 'text-zinc-500 group-hover:text-zinc-300'
                    }`}
                  >
                    <span className={isActive ? 'text-[#A855F7] mr-1.5' : 'mr-1.5'}>
                      {slide.num}
                    </span>
                    <span className="hidden sm:inline">{slide.chapter}</span>
                  </span>
                  {isActive && (
                    <span className="hidden md:inline-block w-1.5 h-1.5 rounded-full bg-[#A855F7]" />
                  )}
                </div>

                {/* Barra Laser Segmentada do Slide */}
                <div className="w-full h-1 sm:h-1.5 rounded-full bg-white/12 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#4A0C6B] via-[#8B5CF6] to-white"
                    style={{ width: `${fillPct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between text-[10px] font-mono-tech uppercase tracking-[0.22em] text-zinc-500 pt-1">
          <span>FURIUS.COM.BR • BARCOS DE ALTA PERFORMANCE</span>
          <span className="text-zinc-300">
            CARREGANDO EXPERIÊNCIA 3D • <strong className="text-[#A855F7]">{totalPct}%</strong>
          </span>
        </div>
      </footer>
    </motion.div>
  );
}
