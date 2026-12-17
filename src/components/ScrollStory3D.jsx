import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Compass, Cpu, Layers, Shield, Zap } from 'lucide-react';
import BoatScene3D from './BoatScene3D';
import { ScrambleText, SplitKineticHeading } from './KineticTypography';
import { BOAT_MODELS, HULL_COLORS, MOTOR_OPTIONS, STORY_CHAPTERS } from '../data/furiusData';
import { soundFX } from '../utils/soundEngine';

export default function ScrollStory3D({ onJumpToStudio }) {
  const sectionRef = useRef(null);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
      const progressed = Math.min(1, Math.max(0, -rect.top / scrollable));
      const nextIdx = Math.min(
        STORY_CHAPTERS.length - 1,
        Math.floor(progressed * STORY_CHAPTERS.length)
      );
      setActiveIdx((prev) => (prev !== nextIdx ? nextIdx : prev));
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const current = STORY_CHAPTERS[activeIdx] || STORY_CHAPTERS[0];
  const showcaseModel = BOAT_MODELS[0];
  const showcaseColor = HULL_COLORS[0]; // Roxo Furius Oficial (#4A0C6B / Violeta)
  const showcaseMotor = MOTOR_OPTIONS[3]; // Mercury V8 300R

  const icons = [Zap, Layers, Cpu, Compass];
  const ActiveIcon = icons[activeIdx] || Shield;

  return (
    <section
      id="engenharia-3d"
      ref={sectionRef}
      className="relative bg-[#000000] border-t border-white/10"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 md:px-12 py-16 lg:py-0">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Coluna Esquerda: Capítulos Narrativos */}
          <div className="lg:col-span-5 lg:py-28 space-y-12 lg:space-y-[36vh]">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-2 text-[11px] font-mono-tech font-bold uppercase tracking-[0.25em] text-[#A855F7]">
                <span className="w-2 h-2 rounded-full bg-[#8B5CF6] animate-ping" />
                <ScrambleText text="IMERSÃO GUIADA POR SCROLL 3D" />
              </span>
              <SplitKineticHeading
                text="ENGENHARIA VISÍVEL EM TEMPO REAL."
                highlightWords={['TEMPO', 'REAL.']}
                className="text-3xl sm:text-5xl font-display font-bold uppercase tracking-tight leading-[0.95]"
              />
              <p className="text-sm text-zinc-400 leading-relaxed">
                Role a página ou selecione um capítulo para voar com a câmera 3D pelo casco Stepped-V, ativar o Raio-X estrutural TIG e testar a propulsão Mercury Racing.
              </p>
            </div>

            {/* Pílulas rápidas Mobile */}
            <div className="flex lg:hidden flex-wrap gap-2 sticky top-20 z-30 py-2 bg-[#000000]/90 backdrop-blur-md">
              {STORY_CHAPTERS.map((ch, idx) => (
                <button
                  key={ch.index}
                  type="button"
                  onClick={() => {
                    soundFX.playWhoosh();
                    setActiveIdx(idx);
                  }}
                  className={`px-3 py-1.5 text-[11px] font-mono-tech font-bold uppercase rounded border transition-all ${
                    activeIdx === idx
                      ? 'bg-[#8B5CF6] text-white border-[#8B5CF6]'
                      : 'bg-[#09080E] text-zinc-400 border-white/10'
                  }`}
                >
                  0{idx + 1}
                </button>
              ))}
            </div>

            {/* Palco 3D Mobile */}
            {!isDesktop && (
              <div className="lg:hidden relative h-[320px] sm:h-[400px] rounded-2xl overflow-hidden border border-[#8B5CF6]/35 bg-[#09080E] bg-cad-grid shadow-2xl">
                <BoatScene3D
                  model={showcaseModel}
                  hullColor={showcaseColor}
                  motor={showcaseMotor}
                  selectedAccs={['eva', 'sonar', 'led', 'trolling']}
                  cameraPreset={current.cameraPreset}
                  envMode={current.envMode}
                  throttle={current.throttle}
                  forceHatchesOpen={Boolean(current.openHatches)}
                  showHotspots={false}
                />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between px-3 py-2 rounded-lg glass-panel text-[10px] font-mono-tech uppercase">
                  <span className="text-white font-bold">{current.metric}</span>
                  <span className="text-[#A855F7] font-bold">MODO: {current.envMode.toUpperCase()}</span>
                </div>
              </div>
            )}

            {STORY_CHAPTERS.map((chap, idx) => {
              const Icon = icons[idx] || Shield;
              const isCurrent = activeIdx === idx;
              return (
                <motion.div
                  key={chap.index}
                  data-cursor
                  onClick={() => {
                    soundFX.playWhoosh();
                    setActiveIdx(idx);
                  }}
                  initial={{ opacity: 0.35, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.4 }}
                  className={`relative overflow-hidden cursor-pointer p-6 sm:p-8 rounded-2xl border transition-all duration-300 ${
                    isCurrent
                      ? 'glass-panel-violet border-[#8B5CF6]/60 shadow-2xl'
                      : 'bg-[#09080E]/70 border-white/5 hover:border-white/20'
                  }`}
                >
                  {/* Marca d'água gigante cinética de fundo */}
                  <span className="pointer-events-none select-none absolute -bottom-3 right-2 text-6xl sm:text-7xl font-display font-bold uppercase text-white/[0.04] tracking-tighter">
                    {chap.watermark}
                  </span>

                  <div className="relative z-10 flex items-center justify-between gap-4 mb-4">
                    <span className="text-[11px] font-mono-tech font-bold tracking-[0.22em] text-[#A855F7] uppercase">
                      {chap.index}
                    </span>
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center border ${
                        isCurrent
                          ? 'bg-[#8B5CF6] text-white border-[#8B5CF6]'
                          : 'bg-white/5 text-zinc-300 border-white/10'
                      }`}
                    >
                      <Icon size={18} />
                    </div>
                  </div>
                  <h3 className="relative z-10 text-2xl sm:text-3xl font-display font-bold uppercase tracking-tight text-white">
                    {chap.title}
                  </h3>
                  <p className="relative z-10 text-xs font-mono-tech text-zinc-300 mt-2">
                    {chap.subtitle}
                  </p>
                  <p className="relative z-10 text-sm text-zinc-400 font-light leading-relaxed mt-4">
                    {chap.description}
                  </p>
                  <div className="relative z-10 mt-6 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
                    <span className="text-[11px] font-mono-tech font-bold uppercase tracking-wider text-white">
                      <span className="text-[#A855F7] mr-1.5">■</span>
                      {chap.metric}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        soundFX.playConfirm();
                        onJumpToStudio('makinus-630');
                      }}
                      className="text-[11px] font-display font-bold uppercase tracking-widest text-[#A855F7] hover:text-white transition-colors"
                    >
                      Testar no Estúdio 3D →
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Coluna Direita Sticky Desktop */}
          <div className="hidden lg:flex lg:col-span-7 sticky top-24 h-[calc(100vh-7.5rem)] py-4 flex-col">
            <div className="relative flex-1 rounded-3xl overflow-hidden border border-white/15 bg-[#09080E] bg-cad-grid bg-radial-glow shadow-[0_25px_90px_rgba(0,0,0,0.9)]">
              <div className="absolute top-5 left-5 right-16 z-20 flex items-center justify-between pointer-events-none">
                <div className="glass-panel px-4 py-2 rounded-lg flex items-center gap-3">
                  <ActiveIcon size={16} className="text-[#A855F7]" />
                  <div>
                    <p className="text-[10px] font-mono-tech uppercase tracking-widest text-zinc-400">
                      CÂMERA COREOGRAFADA 3D
                    </p>
                    <p className="text-xs font-display font-bold uppercase text-white">
                      {current.index}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 pointer-events-auto">
                  {STORY_CHAPTERS.map((ch, i) => (
                    <button
                      key={ch.index}
                      type="button"
                      onClick={() => {
                        soundFX.playWhoosh();
                        setActiveIdx(i);
                      }}
                      className={`h-2 rounded-full transition-all ${
                        activeIdx === i ? 'w-10 bg-[#8B5CF6]' : 'w-2.5 bg-white/20 hover:bg-white/50'
                      }`}
                      aria-label={`Capítulo ${i + 1}`}
                    />
                  ))}
                </div>
              </div>

              {isDesktop && (
                <BoatScene3D
                  model={showcaseModel}
                  hullColor={showcaseColor}
                  motor={showcaseMotor}
                  selectedAccs={['eva', 'sonar', 'led', 'trolling']}
                  cameraPreset={current.cameraPreset}
                  envMode={current.envMode}
                  throttle={current.throttle}
                  forceHatchesOpen={Boolean(current.openHatches)}
                  showHotspots={false}
                />
              )}

              <div className="absolute bottom-5 left-5 right-5 z-20 flex items-center justify-between gap-4 glass-panel px-5 py-3.5 rounded-xl pointer-events-none">
                <div>
                  <span className="text-[10px] font-mono-tech uppercase tracking-widest text-zinc-500 block">
                    EMBARCAÇÃO EM ANÁLISE CAD
                  </span>
                  <span className="text-sm font-display font-bold uppercase text-white">
                    FURIUS MAKINUS 630 • MERCURY V8 300R
                  </span>
                </div>
                <div className="flex items-center gap-6">
                  <div>
                    <span className="text-[10px] font-mono-tech uppercase text-zinc-500 block">AMBIENTE</span>
                    <span className="text-xs font-mono-tech font-bold text-white uppercase">
                      {current.envMode === 'xray' ? 'RAIO-X SOLDA TIG' : 'OCEANO CFD'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono-tech uppercase text-zinc-500 block">ACELERAÇÃO</span>
                    <span className="text-xs font-mono-tech font-bold text-[#A855F7]">
                      {current.throttle}% POTÊNCIA
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
