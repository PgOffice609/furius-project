import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Compass, Cpu, Layers, Shield, Zap } from 'lucide-react';
import BoatScene3D from './BoatScene3D';
import { BOAT_MODELS, HULL_COLORS, MOTOR_OPTIONS, STORY_CHAPTERS } from '../data/furiusData';
import { soundFX } from '../utils/soundEngine';

// ============================================================================
// TASTE-SKILL DEALT STICKY MOMENT (1 Único Contexto WebGL + Zero Scroll Fade-In)
// ============================================================================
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
  const showcaseColor = HULL_COLORS[0];
  const showcaseMotor = MOTOR_OPTIONS[3];

  const icons = [Zap, Layers, Cpu, Compass];
  const ActiveIcon = icons[activeIdx] || Shield;

  return (
    <section
      id="engenharia-3d"
      data-moment="pinned-chapters"
      ref={sectionRef}
      className="relative bg-[#09080E]"
    >
      <div className="ts-wrap py-20 lg:py-0">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Coluna Esquerda: Capítulos Técnicos */}
          <div className="lg:col-span-5 lg:py-24 space-y-10 lg:space-y-[26vh]">
            <div className="space-y-3">
              <span className="text-[13px] font-medium text-[#A855F7] block">
                Engenharia naval em CAD B-Rep
              </span>
              <h2 className="text-3xl sm:text-4xl xl:text-[42px] font-display font-bold tracking-tight leading-[1.08] text-white">
                Estrutura visível em tempo real.{' '}
                <span className="text-[#9E9EA8] font-normal">
                  Casco Stepped-V, solda TIG e propulsão Mercury capítulo a capítulo.
                </span>
              </h2>
            </div>

            {/* Pílulas rápidas Mobile/Tablet */}
            <div className="flex lg:hidden flex-wrap gap-2 sticky top-[60px] z-30 py-2.5 bg-[#09080E]/95">
              {STORY_CHAPTERS.map((ch, idx) => (
                <button
                  key={ch.index}
                  type="button"
                  onClick={() => {
                    soundFX.playWhoosh();
                    setActiveIdx(idx);
                  }}
                  className={`min-h-[44px] px-4 text-[13px] font-medium rounded-lg border transition-colors cursor-pointer ${
                    activeIdx === idx
                      ? 'bg-furius-brand text-white border-[#8B5CF6]'
                      : 'bg-[#000000] text-zinc-300 border-white/15'
                  }`}
                >
                  Capítulo 0{idx + 1}
                </button>
              ))}
            </div>

            {/* Palco 3D Mobile/Tablet (montado apenas abaixo de 1024px) */}
            {!isDesktop && (
              <div className="relative h-[340px] sm:h-[420px] rounded-[20px] overflow-hidden border border-white/15 bg-[#000000] bg-cad-grid">
                <BoatScene3D
                  model={showcaseModel}
                  hullColor={showcaseColor}
                  motor={showcaseMotor}
                  selectedAccs={['sonar', 'led', 'trolling', 'trailer']}
                  cameraPreset={current.cameraPreset}
                  envMode={current.envMode}
                  throttle={current.throttle}
                  forceHatchesOpen={Boolean(current.openHatches)}
                  showHotspots={false}
                />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between px-3.5 py-2.5 rounded-xl glass-panel text-[13px]">
                  <span className="text-white font-medium">{current.metric}</span>
                  <span className="text-[#A855F7] font-mono-tech font-semibold">
                    {current.envMode === 'xray' ? 'Raio-X TIG' : 'Oceano CFD'}
                  </span>
                </div>
              </div>
            )}

            {STORY_CHAPTERS.map((chap, idx) => {
              const Icon = icons[idx] || Shield;
              const isCurrent = activeIdx === idx;
              return (
                <article
                  key={chap.index}
                  onClick={() => {
                    soundFX.playWhoosh();
                    setActiveIdx(idx);
                  }}
                  className={`ts-card ts-card--interactive cursor-pointer p-6 sm:p-8 ${
                    isCurrent
                      ? 'glass-panel-violet border-[#8B5CF6]/65'
                      : 'bg-[#000000]/80 border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <span className="text-[13px] font-mono-tech font-medium text-[#A855F7]">
                      {chap.index}
                    </span>
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                        isCurrent
                          ? 'bg-[#7C3AED] text-white border-[#A855F7]'
                          : 'bg-white/5 text-zinc-300 border-white/10'
                      }`}
                    >
                      <Icon size={18} />
                    </div>
                  </div>
                  <h3 className="text-2xl sm:text-[28px] font-display font-bold tracking-tight text-white leading-tight">
                    {chap.title}
                  </h3>
                  <p className="text-[15px] font-medium text-zinc-200 mt-2">{chap.subtitle}</p>
                  <p className="text-[16px] text-zinc-300 leading-relaxed mt-3">
                    {chap.description}
                  </p>
                  <div className="mt-6 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-[13px] font-mono-tech font-medium text-zinc-200">
                      {chap.metric}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        soundFX.playConfirm();
                        onJumpToStudio('makinus-630');
                      }}
                      className="inline-flex items-center gap-1.5 min-h-[44px] text-[14px] font-semibold text-[#A855F7] hover:text-white transition-colors cursor-pointer group"
                    >
                      <span>Abrir no Estúdio 3D</span>
                      <ArrowRight size={15} className="m-arrow" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Coluna Direita Sticky Desktop (montada apenas >= 1024px) */}
          <div className="hidden lg:flex lg:col-span-7 sticky top-[88px] h-[calc(100svh-6.8rem)] py-3 flex-col">
            <div className="relative flex-1 rounded-[20px] overflow-hidden border border-white/15 bg-[#000000] bg-cad-grid bg-radial-glow">
              <div className="absolute top-4 left-4 right-24 z-20 flex items-center justify-between pointer-events-none">
                <div className="glass-panel px-4 py-2.5 rounded-xl flex items-center gap-3">
                  <ActiveIcon size={16} className="text-[#A855F7]" />
                  <div>
                    <p className="text-[13px] font-medium text-white">{current.index}</p>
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
                      className="h-11 px-1 flex items-center cursor-pointer"
                      aria-label={`Selecionar capítulo ${i + 1}`}
                    >
                      <span
                        className={`block h-2 rounded-full transition-all ${
                          activeIdx === i
                            ? 'w-9 bg-[#8B5CF6]'
                            : 'w-2.5 bg-white/25 hover:bg-white/55'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {isDesktop && (
                <BoatScene3D
                  model={showcaseModel}
                  hullColor={showcaseColor}
                  motor={showcaseMotor}
                  selectedAccs={['sonar', 'led', 'trolling', 'trailer']}
                  cameraPreset={current.cameraPreset}
                  envMode={current.envMode}
                  throttle={current.throttle}
                  forceHatchesOpen={Boolean(current.openHatches)}
                  showHotspots={false}
                />
              )}

              <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between gap-4 glass-panel px-5 py-3.5 rounded-xl pointer-events-none">
                <div>
                  <span className="text-[13px] text-zinc-400 block">Embarcação em inspeção CAD</span>
                  <span className="text-[15px] font-display font-bold text-white">
                    Furius Makinus 630 • Mercury V8 300R
                  </span>
                </div>
                <div className="flex items-center gap-6">
                  <div>
                    <span className="text-[13px] text-zinc-400 block">Ambiente</span>
                    <span className="text-[14px] font-mono-tech font-semibold text-white">
                      {current.envMode === 'xray' ? 'Raio-X Solda TIG' : 'Oceano CFD'}
                    </span>
                  </div>
                  <div>
                    <span className="text-[13px] text-zinc-400 block">Aceleração</span>
                    <span className="text-[14px] font-mono-tech font-semibold text-[#A855F7]">
                      {current.throttle}% potência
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
