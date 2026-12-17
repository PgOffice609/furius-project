import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  Flame,
  Mic,
  Radio,
  RefreshCw,
  Volume2,
  VolumeX,
  Waves,
  Zap,
} from 'lucide-react';
import { soundFX } from '../utils/soundEngine';

// ============================================================================
// CONSOLE DE ÁUDIO & VOZ IA FURIUS x VOICESTUDIO (EQUALIZADOR FFT + SOUNDBOARD)
// ============================================================================
export default function VoiceStudioDock({ soundOn, setSoundOn }) {
  const [open, setOpen] = useState(false);
  const [engineState, setEngineState] = useState(() => soundFX.getState());
  const [bars, setBars] = useState(() => new Array(12).fill(0.1));
  const [showCaptionToast, setShowCaptionToast] = useState(false);
  const dockRef = useRef(null);
  const captionTimerRef = useRef(null);
  const lastCaptionSeenRef = useRef('');

  useEffect(() => {
    const unsub = soundFX.subscribe((next) => {
      setEngineState(next);
      setSoundOn(next.enabled);
      if (
        next.enabled &&
        next.lastCaption &&
        next.lastCaption !== lastCaptionSeenRef.current
      ) {
        lastCaptionSeenRef.current = next.lastCaption;
        setShowCaptionToast(true);
        if (captionTimerRef.current) clearTimeout(captionTimerRef.current);
        captionTimerRef.current = setTimeout(() => {
          setShowCaptionToast(false);
        }, 5200);
      } else if (!next.enabled) {
        setShowCaptionToast(false);
      }
    });
    return () => {
      unsub();
      if (captionTimerRef.current) clearTimeout(captionTimerRef.current);
    };
  }, [setSoundOn]);

  // Fecha popover ao clicar fora
  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (dockRef.current && !dockRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  // Loop leve do equalizador neon de 12 bandas quando som ativo ou painel aberto
  useEffect(() => {
    if (!soundOn && !open) return;
    let rafId;
    let lastTick = 0;
    const loop = (now) => {
      rafId = requestAnimationFrame(loop);
      if (now - lastTick < 48) return;
      lastTick = now;
      setBars(soundFX.getSpectrumLevels(12));
    };
    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [soundOn, open]);

  const handleToggleMaster = () => {
    const next = soundFX.toggle();
    setSoundOn(next);
  };

  return (
    <div ref={dockRef} className="relative flex items-center gap-1.5">
      {/* Botão Rápido Mute / Unmute + Equalizador Miniatura */}
      <button
        type="button"
        onClick={handleToggleMaster}
        className={`h-9 px-2.5 rounded-lg border flex items-center gap-2 transition-all cursor-pointer ${
          soundOn
            ? 'bg-[#4A0C6B]/55 border-[#A855F7] text-white shadow-[0_0_18px_rgba(168,85,247,0.35)]'
            : 'bg-white/5 border-white/10 text-zinc-400 hover:text-white hover:border-[#8B5CF6]/50'
        }`}
        title={soundOn ? 'Áudio Naval & VoiceStudio Ativos' : 'Ativar Efeitos Sonoros & VoiceStudio'}
      >
        {soundOn ? <Volume2 size={15} className="text-[#A855F7]" /> : <VolumeX size={15} />}
        <div className="hidden xl:flex items-end gap-[2px] h-3.5">
          {bars.slice(0, 5).map((lvl, idx) => (
            <span
              key={idx}
              className={`w-[2.5px] rounded-full transition-all duration-75 ${
                soundOn ? 'bg-[#A855F7]' : 'bg-zinc-600'
              }`}
              style={{ height: `${Math.round((soundOn ? lvl : 0.2) * 14)}px` }}
            />
          ))}
        </div>
      </button>

      {/* Botão Console VoiceStudio SFX */}
      <button
        type="button"
        onClick={() => {
          if (!soundOn) {
            const next = soundFX.toggle();
            setSoundOn(next);
          } else {
            soundFX.playTick();
          }
          setOpen((v) => !v);
        }}
        className={`hidden sm:inline-flex h-9 px-2.5 rounded-lg border items-center gap-1.5 text-[10px] font-mono-tech font-bold uppercase tracking-wider transition-all cursor-pointer ${
          open
            ? 'bg-furius-brand border-[#A855F7] text-white'
            : 'bg-white/5 border-white/10 text-zinc-300 hover:text-white hover:border-[#8B5CF6]/60'
        }`}
        title="Abrir Estúdio de Efeitos Sonoros & Voz IA (VoiceStudio)"
      >
        <Mic size={12} className="text-[#A855F7]" />
        <span className="hidden 2xl:inline">VoiceStudio</span>
        <span className="2xl:hidden">SFX</span>
      </button>

      {/* Popover Estúdio Acústico Furius x VoiceStudio */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 top-12 w-[330px] sm:w-[360px] rounded-2xl glass-panel-violet p-4 shadow-[0_24px_80px_rgba(0,0,0,0.95)] z-50 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <span className="text-[9px] font-mono-tech font-bold uppercase tracking-[0.22em] text-[#A855F7] block">
                  FURIUS AUDIO DSP • VOICESTUDIO
                </span>
                <h4 className="text-sm font-display font-bold uppercase text-white">
                  Estúdio Naval &amp; Voz IA
                </h4>
              </div>
              <button
                type="button"
                onClick={handleToggleMaster}
                className={`px-3 py-1 rounded-lg text-[10px] font-mono-tech font-bold uppercase border cursor-pointer transition-colors ${
                  soundOn
                    ? 'bg-[#7C3AED] border-[#A855F7] text-white'
                    : 'bg-black/60 border-white/15 text-zinc-400'
                }`}
              >
                {soundOn ? 'ON • ATIVO' : 'MUTADO'}
              </button>
            </div>

            {/* Equalizador FFT de 12 Bandas em Tempo Real */}
            <div className="h-14 px-3 py-2 rounded-xl bg-black/75 border border-white/10 flex items-end justify-between gap-1.5">
              {bars.map((lvl, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t bg-gradient-to-t from-[#4A0C6B] via-[#7C3AED] to-[#E9D5FF] transition-all duration-75"
                  style={{ height: `${Math.max(10, Math.round(lvl * 100))}%` }}
                />
              ))}
            </div>

            {/* Canais Independentes */}
            <div className="grid grid-cols-3 gap-2 text-[10px] font-mono-tech font-bold uppercase">
              <button
                type="button"
                onClick={() => soundFX.setEngineSfxEnabled(!engineState.engineSfxEnabled)}
                className={`py-2 px-2 rounded-lg border text-center cursor-pointer transition-all ${
                  engineState.engineSfxEnabled
                    ? 'bg-[#4A0C6B]/45 border-[#8B5CF6] text-white'
                    : 'bg-black/40 border-white/10 text-zinc-500'
                }`}
              >
                Motor &amp; 3D
              </button>
              <button
                type="button"
                onClick={() => soundFX.setVoiceEnabled(!engineState.voiceEnabled)}
                className={`py-2 px-2 rounded-lg border text-center cursor-pointer transition-all ${
                  engineState.voiceEnabled
                    ? 'bg-[#4A0C6B]/45 border-[#8B5CF6] text-white'
                    : 'bg-black/40 border-white/10 text-zinc-500'
                }`}
              >
                Voz IA PT
              </button>
              <button
                type="button"
                onClick={() => soundFX.setOceanEnabled(!engineState.oceanEnabled)}
                className={`py-2 px-2 rounded-lg border text-center cursor-pointer transition-all ${
                  engineState.oceanEnabled
                    ? 'bg-[#4A0C6B]/45 border-[#8B5CF6] text-white'
                    : 'bg-black/40 border-white/10 text-zinc-500'
                }`}
              >
                Mar Aberto
              </button>
            </div>

            {/* Soundboard: Teste Instantâneo de Efeitos Sonoros Topíssimos */}
            <div className="space-y-1.5">
              <span className="text-[9px] font-mono-tech uppercase tracking-widest text-zinc-400 block">
                Disparar Efeitos Sonoros de Estúdio:
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!soundOn) setSoundOn(soundFX.toggle());
                    soundFX.playEngineIgnite();
                  }}
                  className="px-2.5 py-2 rounded-lg bg-white/5 hover:bg-[#7C3AED]/40 border border-white/10 hover:border-[#A855F7] text-[10px] font-mono-tech font-bold uppercase text-white flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Flame size={13} className="text-[#A855F7] shrink-0" />
                  <span>Partida V10 400R</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!soundOn) setSoundOn(soundFX.toggle());
                    soundFX.playFlybyDoppler(1, 'boat');
                  }}
                  className="px-2.5 py-2 rounded-lg bg-white/5 hover:bg-[#7C3AED]/40 border border-white/10 hover:border-[#A855F7] text-[10px] font-mono-tech font-bold uppercase text-white flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Zap size={13} className="text-[#A855F7] shrink-0" />
                  <span>Flyby 88 Nós 3D</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!soundOn) setSoundOn(soundFX.toggle());
                    soundFX.playSonarPing();
                  }}
                  className="px-2.5 py-2 rounded-lg bg-white/5 hover:bg-[#7C3AED]/40 border border-white/10 hover:border-[#A855F7] text-[10px] font-mono-tech font-bold uppercase text-white flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Activity size={13} className="text-[#A855F7] shrink-0" />
                  <span>Sonar CHIRP UHD</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!soundOn) setSoundOn(soundFX.toggle());
                    soundFX.speakTelemetry(
                      'Furius GT-R 750 com propulsão Mercury Racing V10 quatrocentos R: oitenta e oito nós sobre casco Stepped-V soldado em TIG.',
                      { force: true }
                    );
                  }}
                  className="px-2.5 py-2 rounded-lg bg-white/5 hover:bg-[#7C3AED]/40 border border-white/10 hover:border-[#A855F7] text-[10px] font-mono-tech font-bold uppercase text-white flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Waves size={13} className="text-[#A855F7] shrink-0" />
                  <span>Voz Telemetria IA</span>
                </button>
              </div>
            </div>

            {/* Status da Ponte Local debpalash/VoiceStudio (:3900) */}
            <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-2 text-[10px] font-mono-tech">
              <div className="flex items-center gap-1.5 text-zinc-300 truncate">
                <Radio
                  size={12}
                  className={
                    engineState.voiceStudioStatus === 'connected'
                      ? 'text-emerald-400'
                      : 'text-[#A855F7]'
                  }
                />
                <span className="truncate">
                  {engineState.voiceStudioStatus === 'connected'
                    ? 'OmniVoice Local (:3900) Ativo'
                    : 'Neural PT-BR + DSP Web Audio'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => soundFX.probeVoiceStudio()}
                className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white inline-flex items-center gap-1 shrink-0 cursor-pointer"
                title="Verificar servidor local debpalash/VoiceStudio em localhost:3900"
              >
                <RefreshCw size={10} />
                <span>:3900</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast HUD Discreto da Narração de Telemetria VoiceStudio */}
      <AnimatePresence>
        {showCaptionToast && soundOn && engineState.voiceEnabled && engineState.lastCaption && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="pointer-events-none fixed bottom-20 sm:bottom-6 left-4 sm:left-8 z-40 max-w-md px-3.5 py-2.5 rounded-xl glass-panel-violet shadow-2xl flex items-start gap-2.5"
          >
            <Mic size={14} className="text-[#A855F7] mt-0.5 shrink-0 animate-pulse" />
            <div>
              <span className="text-[9px] font-mono-tech font-bold uppercase tracking-widest text-[#A855F7] block">
                VOICESTUDIO TELEMETRIA IA
              </span>
              <p className="text-[11px] text-zinc-100 leading-snug">{engineState.lastCaption}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
