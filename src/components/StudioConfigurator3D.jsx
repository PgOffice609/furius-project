import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight, Check, Cpu, Gauge, Grid, Layers, Palette, RotateCcw, ShieldCheck, Sparkles, Waves
} from 'lucide-react';
import BoatScene3D from './BoatScene3D';
import { paintEvaDualToneCanvases } from '../utils/evaTextureEngine';
import {
  MagneticButton, ScrambleText, SpeedTachometerHUD, SplitKineticHeading
} from './KineticTypography';
import {
  ACCESSORIES,
  BOAT_MODELS,
  calcEvaPrice,
  DEFAULT_EVA_CONFIG,
  describeEvaConfig,
  EVA_COLOR_COMBOS,
  EVA_INSTALL_MODES,
  EVA_LINE_PATTERNS,
  EVA_SURFACE_ZONES,
  formatBRL,
  HULL_COLORS,
  MOTOR_OPTIONS,
} from '../data/furiusData';
import { soundFX } from '../utils/soundEngine';

export function EvaLiveSwatch({ baseHex, lineHex, patternId, className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    paintEvaDualToneCanvases(el, null, baseHex, lineHex, patternId);
  }, [baseHex, lineHex, patternId]);

  return (
    <canvas
      ref={canvasRef}
      width={256}
      height={256}
      className={`rounded-xl border border-white/20 shadow-inner object-cover ${className}`}
    />
  );
}

const CAM_BUTTONS = [
  { id: 'quarter',  label: '3/4 Naval' },
  { id: 'trailer',  label: 'Carreta Furius' },
  { id: 'interior', label: 'Piso EVA & 90°' },
  { id: 'bow',      label: 'Proa & GPS' },
  { id: 'stern',    label: 'Popa & Viveiros' },
  { id: 'deck',     label: 'Tampas & Bancos' },
  { id: 'profile',  label: 'Perfil Casco' },
  { id: 'cockpit',  label: 'Cockpit 16"' },
  { id: 'motor',    label: 'Motor Mercury' },
  { id: 'top',      label: 'Vista Aérea' },
];

const ENV_MODES = [
  { id: 'ocean',    label: 'Mar Aberto CFD', icon: Waves },
  { id: 'showroom', label: 'Showroom & Carreta', icon: Sparkles },
  { id: 'xray',     label: 'Raio-X Solda TIG', icon: Layers },
];

const SURFACE_PRESETS = [
  { label: 'Só Proa',          zones: ['bow'],                      cam: 'bow' },
  { label: 'Só Cockpit',       zones: ['cockpit'],                  cam: 'interior' },
  { label: 'Só Popa',          zones: ['stern'],                    cam: 'stern' },
  { label: 'Proa + Popa',      zones: ['bow', 'stern'],             cam: 'interior' },
  { label: 'Proa + Cockpit',   zones: ['bow', 'cockpit'],           cam: 'interior' },
  { label: 'Cockpit + Popa',   zones: ['cockpit', 'stern'],         cam: 'interior' },
  { label: 'Todas Superfícies',zones: ['bow', 'cockpit', 'stern'],  cam: 'interior' },
];

export default function StudioConfigurator3D({
  selectedModelId,
  setSelectedModelId,
  onAddConfiguredToCart,
}) {
  const [colorId, setColorId] = useState('furius');
  const [motorId, setMotorId] = useState('m200');
  const [evaConfig, setEvaConfig] = useState(DEFAULT_EVA_CONFIG);
  const [selectedAccs, setSelectedAccs] = useState(['sonar', 'led', 'trailer']);
  const [cameraPreset, setCameraPreset] = useState('quarter');
  const [envMode, setEnvMode] = useState('ocean');
  const [throttle, setThrottle] = useState(34);
  const [activeStepTab, setActiveStepTab] = useState('hull');
  const [activeHotspot, setActiveHotspot] = useState(null);
  const [installments, setInstallments] = useState(48);

  const model = BOAT_MODELS.find((m) => m.id === selectedModelId) || BOAT_MODELS[0];
  const hullColor = HULL_COLORS.find((c) => c.id === colorId) || HULL_COLORS[0];
  const motor = MOTOR_OPTIONS.find((m) => m.id === motorId) || MOTOR_OPTIONS[2];

  const activeCombo =
    EVA_COLOR_COMBOS.find((c) => c.id === evaConfig.colorId) || EVA_COLOR_COMBOS[0];
  const effectiveEvaBase = evaConfig.customBaseHex || activeCombo.baseHex;
  const effectiveEvaLine = evaConfig.customLineHex || activeCombo.lineHex;
  const activePattern =
    EVA_LINE_PATTERNS.find((p) => p.id === evaConfig.patternId) || EVA_LINE_PATTERNS[0];

  const toggleAccessory = (id) => {
    soundFX.playTick();
    setSelectedAccs((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      if (id === 'trailer' && !prev.includes('trailer')) {
        setEnvMode('showroom');
        setCameraPreset('trailer');
      }
      return next;
    });
  };

  const toggleSurfaceZone = (zoneId) => {
    soundFX.playTick();
    if (envMode === 'xray') setEnvMode('ocean');
    const baseZones = evaConfig.mode === 'surfaces' ? evaConfig.zones : [];
    const nextZones = baseZones.includes(zoneId)
      ? baseZones.filter((z) => z !== zoneId)
      : [...baseZones, zoneId];

    setEvaConfig((prev) =>
      nextZones.length === 0
        ? { ...prev, mode: 'none', zones: [] }
        : { ...prev, mode: 'surfaces', zones: nextZones }
    );

    if (nextZones.length === 1 && nextZones[0] === 'bow') setCameraPreset('bow');
    else if (nextZones.length === 1 && nextZones[0] === 'stern') setCameraPreset('stern');
    else setCameraPreset('interior');
  };

  const evaPrice = calcEvaPrice(evaConfig);
  const accsTotal = ACCESSORIES.filter((a) => selectedAccs.includes(a.id)).reduce(
    (sum, a) => sum + a.price,
    0
  );
  const totalPrice = model.basePrice + hullColor.price + motor.price + evaPrice + accsTotal;

  const downPayment = Math.round(totalPrice * 0.3);
  const financedBalance = totalPrice - downPayment;
  const monthlyRate = 0.0119;
  const monthlyInstallment = Math.round(
    (financedBalance * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -installments))
  );

  const powerFactor = motor.hpNumeric > 0 ? Math.min(1.12, 0.65 + motor.hpNumeric / 680) : 0;
  const simulatedKnots = Math.round(
    model.hullProfile.maxKnotsNumeric * powerFactor * (throttle / 100)
  );
  const simulatedRpm = motor.hpNumeric > 0 ? Math.round(750 + (throttle / 100) * 5450) : 0;

  const handleSelectHotspot = (hs) => {
    setActiveHotspot(hs);
    if (hs?.cameraPreset) {
      setCameraPreset(hs.cameraPreset);
    }
  };

  const handleAddOrder = () => {
    soundFX.playConfirm();
    const accNames = ACCESSORIES.filter((a) => selectedAccs.includes(a.id)).map((a) => a.name);
    const evaDesc = describeEvaConfig(evaConfig);
    const detailParts = [motor.shortName, evaDesc, ...accNames].filter(Boolean);

    onAddConfiguredToCart({
      id: `${model.id}-${hullColor.id}-${motor.id}-${evaConfig.mode}-${evaConfig.zones.join('')}-${evaConfig.colorId}-${evaConfig.patternId}-${selectedAccs.slice().sort().join('_')}`,
      category: 'Embarcação Configurada 3D',
      name: `${model.name} — ${hullColor.name}`,
      price: totalPrice,
      image: model.image,
      customDetails: detailParts.join(' • '),
    });
  };

  return (
    <section
      id="configurador"
      className="relative py-20 md:py-32 bg-[#000000] border-t border-white/10 overflow-hidden"
    >
      {/* Marca d'água monumental de fundo */}
      <div className="pointer-events-none select-none absolute top-10 right-6 text-[18vw] leading-none font-display font-bold uppercase text-white/[0.02] tracking-tighter">
        STUDIO
      </div>

      <div className="relative z-10 max-w-[1600px] mx-auto px-4 sm:px-8 md:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <span className="inline-flex items-center gap-2 text-[11px] font-mono-tech font-bold tracking-[0.28em] uppercase text-[#A855F7]">
              <Cpu size={14} /> <ScrambleText text="FURIUS 3D STUDIO • FORMA CAD B-REP + PISOS EVA CNC" />
            </span>
            <SplitKineticHeading
              text="CONSTRUA & PILOTE SEU FURIUS EM 3D"
              highlightWords={['FURIUS', '3D']}
              className="text-3xl sm:text-5xl md:text-6xl font-display font-bold uppercase tracking-tight mt-2"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {ENV_MODES.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  if (id === 'xray') {
                    soundFX.playSonarPing();
                    soundFX.speakTelemetry('Modo Raio-X ativado: estrutura interna em alumínio naval soldada cem por cento em TIG.');
                    setCameraPreset('xray');
                  } else if (id === 'showroom') {
                    soundFX.playWhoosh();
                    setCameraPreset('trailer');
                  } else {
                    soundFX.playWhoosh();
                  }
                  setEnvMode(id);
                }}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-mono-tech font-bold uppercase tracking-wider border transition-all ${
                  envMode === id
                    ? 'bg-furius-brand text-white border-[#8B5CF6] shadow-lg shadow-[#7C3AED]/30'
                    : 'bg-[#09080E] text-zinc-300 border-white/10 hover:border-white/35'
                }`}
              >
                <Icon size={14} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* VIEWPORT 3D + SIMULADOR */}
          <div className="xl:col-span-7 xl:sticky xl:top-24 space-y-4">
            <div className="relative h-[380px] sm:h-[500px] lg:h-[560px] rounded-2xl sm:rounded-3xl overflow-hidden border border-white/15 bg-[#09080E] bg-cad-grid bg-radial-glow shadow-[0_20px_80px_rgba(0,0,0,0.9)]">
              <div className="absolute top-4 left-4 z-20 flex flex-wrap items-center gap-2 pointer-events-none">
                <div className="glass-panel px-3.5 py-2 rounded-lg flex items-center gap-2.5">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/40 shrink-0"
                    style={{ backgroundColor: hullColor.hex }}
                  />
                  <span className="text-xs font-display font-bold uppercase tracking-wider text-white">
                    {model.name}
                  </span>
                  <span className="text-[10px] font-mono-tech text-[#A855F7] uppercase">
                    • {hullColor.name}
                  </span>
                </div>

                {evaConfig.mode !== 'none' && (
                  <div className="hidden md:flex glass-panel px-3 py-2 rounded-lg items-center gap-2">
                    <span
                      className="w-3.5 h-3.5 rounded-full border border-white/40 shrink-0"
                      style={{
                        background: `linear-gradient(135deg, ${effectiveEvaBase} 50%, ${effectiveEvaLine} 50%)`,
                      }}
                    />
                    <span className="text-[10px] font-mono-tech font-bold uppercase text-zinc-200">
                      {evaConfig.mode === 'wrapped'
                        ? 'EVA ENVELOPADO 90°'
                        : `EVA: ${evaConfig.zones.map((z) => (z === 'bow' ? 'PROA' : z === 'cockpit' ? 'COCKPIT' : 'POPA')).join('+')}`}
                    </span>
                  </div>
                )}
              </div>

              {activeHotspot && (
                <div className="absolute top-16 left-4 right-4 sm:right-auto sm:max-w-xs z-30 glass-panel-violet p-4 rounded-xl">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-mono-tech font-bold text-[#A855F7] uppercase">
                      PONTO TÉCNICO #{activeHotspot.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveHotspot(null)}
                      className="text-[10px] font-mono-tech text-zinc-400 hover:text-white"
                    >
                      [FECHAR]
                    </button>
                  </div>
                  <h4 className="text-sm font-display font-bold uppercase text-white">
                    {activeHotspot.title}
                  </h4>
                  <p className="text-xs text-zinc-300 mt-1.5 leading-relaxed">
                    {activeHotspot.detail}
                  </p>
                </div>
              )}

              <BoatScene3D
                model={model}
                hullColor={hullColor}
                motor={motor}
                evaConfig={evaConfig}
                selectedAccs={selectedAccs}
                cameraPreset={cameraPreset}
                envMode={envMode}
                throttle={throttle}
                showHotspots={true}
                activeHotspotId={activeHotspot?.id}
                onSelectHotspot={handleSelectHotspot}
                allowWheelZoom={false}
              />

              <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between gap-2 overflow-x-auto py-1 px-1">
                <div className="flex items-center gap-1.5">
                  {CAM_BUTTONS.map((cam) => (
                    <button
                      key={cam.id}
                      type="button"
                      onClick={() => {
                        soundFX.playWhoosh();
                        if (cam.id === 'trailer') {
                          setEnvMode('showroom');
                          setSelectedAccs((prev) =>
                            prev.includes('trailer') ? prev : [...prev, 'trailer']
                          );
                        }
                        setCameraPreset(cam.id);
                      }}
                      className={`px-3 py-1.5 rounded-md text-[10px] font-mono-tech font-bold uppercase whitespace-nowrap transition-all ${
                        cameraPreset === cam.id
                          ? 'bg-furius-brand text-white shadow-md shadow-[#7C3AED]/40'
                          : 'glass-panel text-zinc-300 hover:text-white'
                      }`}
                    >
                      {cam.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    soundFX.playTick();
                    setCameraPreset('quarter');
                    setEnvMode('ocean');
                    setActiveHotspot(null);
                  }}
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md glass-panel text-[10px] font-mono-tech text-zinc-300 hover:text-white shrink-0"
                  title="Resetar Câmera"
                >
                  <RotateCcw size={12} /> Reset
                </button>
              </div>
            </div>

            {/* Simulador de Aceleração com Tacômetro Curvo Overdrive */}
            <div className="glass-panel rounded-2xl p-5 border border-white/10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#4A0C6B]/35 border border-[#8B5CF6]/50 flex items-center justify-center text-[#A855F7]">
                    <Gauge size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono-tech font-bold uppercase tracking-widest text-[#A855F7]">
                      MANETE DE ACELERAÇÃO RADICAL (SEA-TRIAL 3D)
                    </p>
                    <p className="text-xs text-zinc-400">
                      Acima de 72% ativa o modo Overdrive Violet com abertura de FOV e vibração de alta rotação
                    </p>
                  </div>
                </div>

                <SpeedTachometerHUD
                  knots={simulatedKnots}
                  maxKnots={model.hullProfile.maxKnotsNumeric}
                  rpm={simulatedRpm}
                />
              </div>

              <input
                type="range"
                min={0}
                max={100}
                value={throttle}
                onChange={(e) => {
                  if (envMode !== 'ocean') setEnvMode('ocean');
                  const nextThr = Number(e.target.value);
                  setThrottle(nextThr);
                  if (motor.id !== 'none') {
                    soundFX.pulseThrottleRev(nextThr);
                  }
                }}
                aria-label="Manete de Aceleração 3D"
                className="w-full furius-slider"
              />
              <div className="flex justify-between text-[10px] font-mono-tech text-zinc-500 mt-2 uppercase">
                <span>0% Marcha Lenta</span>
                <span>50% Cruzeiro Stepped-V</span>
                <span className="text-[#A855F7] font-bold">
                  100% Overdrive Racing ({model.specs.topSpeed})
                </span>
              </div>
            </div>
          </div>

          {/* PAINEL DE ENGENHARIA & COMPRA */}
          <div className="xl:col-span-5 bg-[#09080E] border border-white/15 rounded-2xl sm:rounded-3xl p-5 sm:p-7 space-y-6 shadow-2xl">
            <div className="grid grid-cols-5 gap-1 p-1.5 rounded-xl bg-[#000000] border border-white/10">
              {[
                { id: 'hull',  label: '01 Casco' },
                { id: 'paint', label: '02 Pintura' },
                { id: 'eva',   label: '03 Piso EVA' },
                { id: 'motor', label: '04 Mercury' },
                { id: 'packs', label: '05 Packs' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundFX.playTick();
                    setActiveStepTab(tab.id);
                    if (tab.id === 'motor') setCameraPreset('motor');
                    if (tab.id === 'hull') setCameraPreset('quarter');
                    if (tab.id === 'eva') {
                      if (envMode === 'xray') setEnvMode('ocean');
                      setCameraPreset('interior');
                    }
                  }}
                  className={`py-2.5 px-1.5 rounded-lg text-[10px] sm:text-[11px] font-display font-bold uppercase tracking-wider transition-all ${
                    activeStepTab === tab.id
                      ? 'bg-furius-brand text-white shadow-md'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeStepTab === 'hull' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono-tech uppercase tracking-widest text-zinc-400">
                    Selecione a Plataforma Naval
                  </span>
                  <span className="text-[11px] font-mono-tech text-white">{model.specs.length}</span>
                </div>
                <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {BOAT_MODELS.map((m) => {
                    const isSel = m.id === model.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          soundFX.playTick();
                          setSelectedModelId(m.id);
                        }}
                        className={`w-full p-4 rounded-xl border text-left transition-all flex items-center justify-between gap-3 ${
                          isSel
                            ? 'bg-zinc-900 border-[#8B5CF6] shadow-lg shadow-[#7C3AED]/15'
                            : 'bg-[#050507] border-white/10 hover:border-white/30'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-display font-bold uppercase text-white">
                              {m.name}
                            </span>
                            {m.id === 'makinus-630' && (
                              <span className="px-2 py-0.5 text-[9px] font-mono-tech font-bold uppercase bg-furius-brand text-white rounded">
                                Ícone
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-zinc-400 mt-0.5">{m.specSummary}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-sm font-mono-tech font-bold text-white block">
                            {formatBRL(m.basePrice)}
                          </span>
                          <span className="text-[10px] font-mono-tech text-[#A855F7] font-bold">
                            {m.specs.topSpeed}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeStepTab === 'paint' && (
              <div className="space-y-3">
                <span className="text-xs font-mono-tech uppercase tracking-widest text-zinc-400 block">
                  Acabamento Eletrostático Monocromático & Racing
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {HULL_COLORS.map((c) => {
                    const isSel = c.id === hullColor.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          soundFX.playTick();
                          setColorId(c.id);
                        }}
                        className={`p-3.5 rounded-xl border text-left transition-all flex items-center justify-between ${
                          isSel
                            ? 'bg-zinc-900 border-[#8B5CF6]'
                            : 'bg-[#050507] border-white/10 hover:border-white/30'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="w-7 h-7 rounded-full border-2 border-white/35 shadow-inner shrink-0"
                            style={{ backgroundColor: c.hex }}
                          />
                          <div>
                            <p className="text-xs font-display font-bold uppercase text-white">{c.name}</p>
                            <p className="text-[10px] font-mono-tech text-zinc-400">
                              {c.price === 0 ? 'Série' : `+ ${formatBRL(c.price)}`}
                            </p>
                          </div>
                        </div>
                        {isSel && <Check size={16} className="text-[#A855F7]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ============================================================== */}
            {/* ABA 03: SISTEMA COMPLETO DE PISOS NÁUTICOS EVA 8MM CNC         */}
            {/* ============================================================== */}
            {activeStepTab === 'eva' && (
              <div className="space-y-4 max-h-[430px] overflow-y-auto pr-1.5">
                {/* Macro Amostra CNC Ao Vivo */}
                <div className="p-3.5 rounded-xl bg-[#000000] border border-[#8B5CF6]/40 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <EvaLiveSwatch
                      baseHex={effectiveEvaBase}
                      lineHex={effectiveEvaLine}
                      patternId={evaConfig.patternId}
                      className="w-14 h-14 shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="text-[9px] font-mono-tech font-bold uppercase tracking-widest text-[#A855F7] block">
                        AMOSTRA MACRO CNC 8MM
                      </span>
                      <p className="text-xs font-display font-bold uppercase text-white truncate">
                        {evaConfig.customBaseHex ? 'Dupla Personalizada' : activeCombo.name}
                      </p>
                      <p className="text-[10px] font-mono-tech text-zinc-400 truncate">
                        {activePattern.name}
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-mono-tech font-bold text-[#A855F7] block">
                      {evaPrice === 0 ? 'Série' : `+ ${formatBRL(evaPrice)}`}
                    </span>
                    <span className="text-[9px] font-mono-tech uppercase text-zinc-400">
                      {evaConfig.mode === 'wrapped'
                        ? 'Envelopado 90°'
                        : evaConfig.mode === 'surfaces'
                        ? `${evaConfig.zones.length} área(s)`
                        : 'Alumínio'}
                    </span>
                  </div>
                </div>

                {/* 1. Modalidade: Sem EVA / Superfícies / Envelopado 90° */}
                <div className="space-y-2">
                  <span className="text-[11px] font-mono-tech uppercase tracking-widest text-zinc-400 block">
                    1. Cobertura da Instalação (Superfícies vs Envelopado 90°)
                  </span>
                  <div className="space-y-2">
                    {EVA_INSTALL_MODES.map((m) => {
                      const isSel = evaConfig.mode === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            soundFX.playWhoosh();
                            if (envMode === 'xray') setEnvMode('ocean');
                            setCameraPreset('interior');
                            setEvaConfig((prev) => ({
                              ...prev,
                              mode: m.id,
                              zones:
                                m.id === 'none'
                                  ? []
                                  : prev.zones.length > 0
                                  ? prev.zones
                                  : ['bow', 'cockpit', 'stern'],
                            }));
                          }}
                          className={`w-full p-3 rounded-xl border text-left transition-all ${
                            isSel
                              ? 'bg-zinc-900 border-[#8B5CF6] shadow-md shadow-[#7C3AED]/15'
                              : 'bg-[#050507] border-white/10 hover:border-white/30'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-display font-bold uppercase text-white">
                                {m.name}
                              </span>
                              <span
                                className={`px-1.5 py-0.5 rounded text-[9px] font-mono-tech font-bold uppercase ${
                                  m.id === 'wrapped'
                                    ? 'bg-furius-brand text-white'
                                    : 'bg-white/10 text-zinc-300'
                                }`}
                              >
                                {m.badge}
                              </span>
                            </div>
                            {m.fixedPrice ? (
                              <span className="text-xs font-mono-tech font-bold text-[#A855F7] shrink-0">
                                +{formatBRL(m.fixedPrice)}
                              </span>
                            ) : m.id === 'none' ? (
                              <span className="text-[11px] font-mono-tech text-zinc-400 shrink-0">
                                R$ 0
                              </span>
                            ) : null}
                          </div>
                          <p className="text-[11px] text-zinc-400 mt-1 leading-snug">{m.desc}</p>
                        </button>
                      );
                    })}
                  </div>

                  {/* Seletor Modular de Superfícies (Só Proa, Só Cockpit, Só Popa ou Ambos!) */}
                  {evaConfig.mode === 'surfaces' && (
                    <div className="p-3.5 rounded-xl bg-[#040307] border border-white/15 space-y-3 mt-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono-tech font-bold uppercase text-[#A855F7]">
                          Selecione as Superfícies (1, 2 ou Todas):
                        </span>
                        <span className="text-[10px] font-mono-tech text-zinc-400">
                          Combo 3 Áreas = {formatBRL(8900)}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        {EVA_SURFACE_ZONES.map((z) => {
                          const active = evaConfig.zones.includes(z.id);
                          return (
                            <button
                              key={z.id}
                              type="button"
                              onClick={() => toggleSurfaceZone(z.id)}
                              className={`p-2.5 rounded-lg border text-left transition-all ${
                                active
                                  ? 'bg-[#4A0C6B]/40 border-[#A855F7] text-white'
                                  : 'bg-[#09080E] border-white/10 text-zinc-400 hover:text-white'
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-xs font-display font-bold uppercase">
                                  {z.name}
                                </span>
                                {active && <Check size={13} className="text-[#A855F7]" />}
                              </div>
                              <span className="text-[10px] font-mono-tech text-zinc-300 block mt-0.5">
                                +{formatBRL(z.price)}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {SURFACE_PRESETS.map((preset) => {
                          const isExact =
                            evaConfig.zones.length === preset.zones.length &&
                            preset.zones.every((z) => evaConfig.zones.includes(z));
                          return (
                            <button
                              key={preset.label}
                              type="button"
                              onClick={() => {
                                soundFX.playTick();
                                setEvaConfig((prev) => ({
                                  ...prev,
                                  mode: 'surfaces',
                                  zones: preset.zones,
                                }));
                                setCameraPreset(preset.cam);
                              }}
                              className={`px-2.5 py-1 rounded text-[10px] font-mono-tech font-bold uppercase border transition-colors ${
                                isExact
                                  ? 'bg-furius-brand text-white border-[#A855F7]'
                                  : 'bg-white/5 text-zinc-300 border-white/10 hover:border-white/30'
                              }`}
                            >
                              {preset.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Detalhamento Técnico quando Envelopado 90° está Ativo */}
                  {evaConfig.mode === 'wrapped' && (
                    <div className="p-3 rounded-xl bg-[#4A0C6B]/20 border border-[#8B5CF6]/40 grid grid-cols-2 gap-2 text-[10px] font-mono-tech text-zinc-200">
                      <span>✓ Proa, Cockpit & Popa</span>
                      <span>✓ Paredes Laterais Internas</span>
                      <span>✓ Junção 90° Parede c/ Piso</span>
                      <span>✓ Corrimões & Bordas 360°</span>
                    </div>
                  )}
                </div>

                {/* 2. Layout das Linhas Fresadas CNC */}
                {evaConfig.mode !== 'none' && (
                  <div className="space-y-2 pt-2 border-t border-white/10">
                    <span className="text-[11px] font-mono-tech uppercase tracking-widest text-zinc-400 flex items-center gap-1.5">
                      <Grid size={13} className="text-[#A855F7]" /> 2. Layout das Linhas CNC no Piso
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {EVA_LINE_PATTERNS.map((pat) => {
                        const isSel = evaConfig.patternId === pat.id;
                        return (
                          <button
                            key={pat.id}
                            type="button"
                            onClick={() => {
                              soundFX.playTick();
                              setEvaConfig((prev) => ({ ...prev, patternId: pat.id }));
                            }}
                            className={`p-2.5 rounded-xl border text-left transition-all ${
                              isSel
                                ? 'bg-zinc-900 border-[#8B5CF6]'
                                : 'bg-[#050507] border-white/10 hover:border-white/30'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-display font-bold uppercase text-white">
                                {pat.shortName}
                              </span>
                              {isSel && <Check size={14} className="text-[#A855F7]" />}
                            </div>
                            <p className="text-[10px] text-zinc-400 mt-0.5 leading-snug">
                              {pat.desc}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 3. Combinações de Duas Cores (Base + Linha CNC) */}
                {evaConfig.mode !== 'none' && (
                  <div className="space-y-2.5 pt-2 border-t border-white/10">
                    <span className="text-[11px] font-mono-tech uppercase tracking-widest text-zinc-400 flex items-center gap-1.5">
                      <Palette size={13} className="text-[#A855F7]" /> 3. Dupla de Cores (Topo EVA + Linha CNC)
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {EVA_COLOR_COMBOS.map((combo) => {
                        const isSel =
                          !evaConfig.customBaseHex && evaConfig.colorId === combo.id;
                        return (
                          <button
                            key={combo.id}
                            type="button"
                            onClick={() => {
                              soundFX.playTick();
                              setEvaConfig((prev) => ({
                                ...prev,
                                colorId: combo.id,
                                customBaseHex: null,
                                customLineHex: null,
                              }));
                            }}
                            className={`p-2.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2 ${
                              isSel
                                ? 'bg-zinc-900 border-[#8B5CF6]'
                                : 'bg-[#050507] border-white/10 hover:border-white/30'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className="w-7 h-7 rounded-full border-2 border-white/35 shrink-0 shadow-inner"
                                style={{
                                  background: `linear-gradient(135deg, ${combo.baseHex} 50%, ${combo.lineHex} 50%)`,
                                }}
                              />
                              <div className="min-w-0">
                                <p className="text-[11px] font-display font-bold uppercase text-white truncate">
                                  {combo.name}
                                </p>
                                <p className="text-[9px] font-mono-tech text-zinc-400 uppercase">
                                  {combo.tag}
                                </p>
                              </div>
                            </div>
                            {isSel && <Check size={14} className="text-[#A855F7] shrink-0" />}
                          </button>
                        );
                      })}
                    </div>

                    {/* Mistura Livre Personalizada de 2 Cores */}
                    <div className="p-3 rounded-xl bg-[#040307] border border-white/15 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="text-[10px] font-mono-tech font-bold uppercase text-white block">
                          Criar Sua Própria Dupla Bicolor
                        </span>
                        <span className="text-[10px] text-zinc-400">
                          Escolha qualquer cor de topo e de friso CNC
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <label className="flex items-center gap-1.5 text-[10px] font-mono-tech uppercase text-zinc-300 cursor-pointer">
                          <span>Topo</span>
                          <input
                            type="color"
                            value={effectiveEvaBase}
                            onChange={(e) =>
                              setEvaConfig((prev) => ({
                                ...prev,
                                customBaseHex: e.target.value,
                                customLineHex: prev.customLineHex || effectiveEvaLine,
                              }))
                            }
                            className="w-7 h-7 rounded bg-transparent border border-white/25 cursor-pointer"
                          />
                        </label>
                        <label className="flex items-center gap-1.5 text-[10px] font-mono-tech uppercase text-zinc-300 cursor-pointer">
                          <span>Linha</span>
                          <input
                            type="color"
                            value={effectiveEvaLine}
                            onChange={(e) =>
                              setEvaConfig((prev) => ({
                                ...prev,
                                customBaseHex: prev.customBaseHex || effectiveEvaBase,
                                customLineHex: e.target.value,
                              }))
                            }
                            className="w-7 h-7 rounded bg-transparent border border-white/25 cursor-pointer"
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeStepTab === 'motor' && (
              <div className="space-y-3">
                <span className="text-xs font-mono-tech uppercase tracking-widest text-zinc-400 block">
                  Propulsão Oficial Mercury Marine
                </span>
                <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {MOTOR_OPTIONS.map((opt) => {
                    const isSel = opt.id === motor.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          if (opt.id !== 'none') {
                            soundFX.playEngineIgnite();
                            soundFX.speakTelemetry(`${opt.name} selecionado na popa.`);
                          } else {
                            soundFX.playTick();
                          }
                          setMotorId(opt.id);
                          setCameraPreset('motor');
                        }}
                        className={`w-full p-4 rounded-xl border text-left transition-all ${
                          isSel
                            ? 'bg-zinc-900 border-[#8B5CF6]'
                            : 'bg-[#050507] border-white/10 hover:border-white/30'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs sm:text-sm font-display font-bold uppercase text-white">
                            {opt.name}
                          </span>
                          <span className="text-xs font-mono-tech font-bold text-[#A855F7] shrink-0">
                            {opt.price === 0 ? 'S/ Motor' : `+ ${formatBRL(opt.price)}`}
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-1">{opt.desc}</p>
                        <div className="flex gap-3 mt-2 text-[10px] font-mono-tech text-zinc-300">
                          <span>{opt.cylinders}</span>
                          <span>•</span>
                          <span>Peso: {opt.weight}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {activeStepTab === 'packs' && (
              <div className="space-y-3">
                <span className="text-xs font-mono-tech uppercase tracking-widest text-zinc-400 block">
                  Equipamentos (Visíveis em Tempo Real no Barco 3D)
                </span>
                <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
                  {ACCESSORIES.map((acc) => {
                    const active = selectedAccs.includes(acc.id);
                    return (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => toggleAccessory(acc.id)}
                        className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-start justify-between gap-3 ${
                          active
                            ? 'bg-zinc-900 border-white/45'
                            : 'bg-[#050507] border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 transition-colors ${
                              active ? 'bg-furius-brand text-white' : 'bg-white/10'
                            }`}
                          >
                            {active && <Check size={13} />}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-display font-bold uppercase text-white">
                                {acc.name}
                              </span>
                              <span className="text-[9px] font-mono-tech px-1.5 py-0.5 rounded bg-white/10 text-zinc-200">
                                {acc.tag}
                              </span>
                            </div>
                            <p className="text-[11px] text-zinc-400 mt-0.5">{acc.desc}</p>
                          </div>
                        </div>
                        <span className="text-xs font-mono-tech font-bold text-white shrink-0">
                          +{formatBRL(acc.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="pt-5 border-t border-white/10 space-y-4">
              <div className="p-4 rounded-xl bg-[#000000] border border-white/10 space-y-3">
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono-tech uppercase tracking-widest text-zinc-500 block">
                      INVESTIMENTO TOTAL CONFIGURADO
                    </span>
                    <span className="text-2xl sm:text-3xl font-display font-bold text-white">
                      {formatBRL(totalPrice)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-mono-tech text-[#A855F7] font-bold block">
                      À VISTA PIX (-5% FÁBRICA)
                    </span>
                    <span className="text-sm font-mono-tech font-bold text-white">
                      {formatBRL(Math.round(totalPrice * 0.95))}
                    </span>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-zinc-400">
                    Entrada 30% ({formatBRL(downPayment)}) +{' '}
                    <strong className="text-white">
                      {installments}x de {formatBRL(monthlyInstallment)}
                    </strong>
                  </span>
                  <div className="flex gap-1">
                    {[24, 36, 48, 60].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setInstallments(m)}
                        className={`px-2 py-0.5 rounded text-[10px] font-mono-tech font-bold ${
                          installments === m ? 'bg-furius-brand text-white' : 'bg-white/5 text-zinc-400'
                        }`}
                      >
                        {m}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <MagneticButton
                onClick={handleAddOrder}
                variant="primary"
                className="w-full py-4 px-6 text-sm"
              >
                <span>Adicionar Barco 3D ao Pedido</span>
                <ArrowUpRight size={18} />
              </MagneticButton>

              <div className="flex items-center justify-center gap-2 text-[11px] text-zinc-400">
                <ShieldCheck size={14} className="text-[#A855F7]" />
                <span>Garantia Estrutural de 5 Anos de Fábrica • Entrega Segurada Brasil</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
