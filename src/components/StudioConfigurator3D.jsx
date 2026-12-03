import React, { useState } from 'react';
import {
  ArrowUpRight, Check, Cpu, Gauge, Layers, RotateCcw, ShieldCheck, Sparkles, Waves
} from 'lucide-react';
import BoatScene3D from './BoatScene3D';
import {
  ACCESSORIES, BOAT_MODELS, formatBRL, HULL_COLORS, MOTOR_OPTIONS
} from '../data/furiusData';
import { soundFX } from '../utils/soundEngine';

const CAM_BUTTONS = [
  { id: 'quarter', label: '3/4 Naval' },
  { id: 'profile', label: 'Perfil Casco' },
  { id: 'bow',     label: 'Proa & GPS' },
  { id: 'cockpit', label: 'Cockpit 16"' },
  { id: 'motor',   label: 'Motor Mercury' },
  { id: 'top',     label: 'Vista Aérea' },
];

const ENV_MODES = [
  { id: 'ocean',    label: 'Mar Aberto CFD', icon: Waves },
  { id: 'showroom', label: 'Showroom Carbon', icon: Sparkles },
  { id: 'xray',     label: 'Raio-X Solda TIG', icon: Layers },
];

export default function StudioConfigurator3D({
  selectedModelId,
  setSelectedModelId,
  onAddConfiguredToCart,
}) {
  const [colorId, setColorId] = useState('radical');
  const [motorId, setMotorId] = useState('m200');
  const [selectedAccs, setSelectedAccs] = useState(['eva', 'sonar', 'led']);
  const [cameraPreset, setCameraPreset] = useState('quarter');
  const [envMode, setEnvMode] = useState('ocean');
  const [throttle, setThrottle] = useState(32);
  const [activeStepTab, setActiveStepTab] = useState('hull'); // 'hull' | 'paint' | 'motor' | 'packs'
  const [activeHotspot, setActiveHotspot] = useState(null);
  const [installments, setInstallments] = useState(48);

  const model = BOAT_MODELS.find((m) => m.id === selectedModelId) || BOAT_MODELS[0];
  const hullColor = HULL_COLORS.find((c) => c.id === colorId) || HULL_COLORS[0];
  const motor = MOTOR_OPTIONS.find((m) => m.id === motorId) || MOTOR_OPTIONS[2];

  const toggleAccessory = (id) => {
    soundFX.playTick();
    setSelectedAccs((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      // Se ativar a carreta, mostra no Showroom automaticamente para visualização 3D!
      if (id === 'trailer' && !prev.includes('trailer')) {
        setEnvMode('showroom');
      }
      return next;
    });
  };

  const accsTotal = ACCESSORIES.filter((a) => selectedAccs.includes(a.id)).reduce(
    (sum, a) => sum + a.price,
    0
  );
  const totalPrice = model.basePrice + hullColor.price + motor.price + accsTotal;

  // Simulador de financiamento náutico (30% entrada + saldo parcelado)
  const downPayment = Math.round(totalPrice * 0.3);
  const financedBalance = totalPrice - downPayment;
  const monthlyRate = 0.0119; // 1.19% a.m. náutico
  const monthlyInstallment = Math.round(
    (financedBalance * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -installments))
  );

  // Telemetria simulada ao vivo de acordo com motor + throttle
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
    onAddConfiguredToCart({
      id: `${model.id}-${hullColor.id}-${motor.id}-${selectedAccs.slice().sort().join('_')}`,
      category: 'Embarcação Configurada 3D',
      name: `${model.name} — ${hullColor.name}`,
      price: totalPrice,
      image: model.image,
      customDetails: `${motor.shortName}${accNames.length ? ' • ' + accNames.join(' • ') : ''}`,
    });
  };

  return (
    <section
      id="configurador"
      className="relative py-20 md:py-32 bg-[#05060A] border-t border-white/10 overflow-hidden"
    >
      <div className="max-w-[1600px] mx-auto px-4 sm:px-8 md:px-12">
        {/* Cabeçalho da Seção */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <span className="inline-flex items-center gap-2 text-[11px] font-mono-tech font-bold tracking-[0.28em] uppercase text-[#FF2E00]">
              <Cpu size={14} /> FURIUS 3D STUDIO • WEBGL CONFIGURATOR
            </span>
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-display font-bold uppercase tracking-tight mt-2">
              CONSTRUA & PILOTE SEU <span className="text-[#00E5FF]">FURIUS EM 3D</span>
            </h2>
          </div>

          {/* Seletor de Ambiente 3D */}
          <div className="flex flex-wrap gap-2">
            {ENV_MODES.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  soundFX.playWhoosh();
                  setEnvMode(id);
                  if (id === 'xray') setCameraPreset('xray');
                }}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-mono-tech font-bold uppercase tracking-wider border transition-all ${
                  envMode === id
                    ? 'bg-[#00E5FF] text-[#05060A] border-[#00E5FF] shadow-lg shadow-[#00E5FF]/25'
                    : 'bg-[#0B0E14] text-slate-300 border-white/10 hover:border-white/30'
                }`}
              >
                <Icon size={14} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Grid Principal: Palco 3D (7 col) + Painel de Engenharia & Compra (5 col) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
          {/* COLUNA ESQUERDA: VIEWPORT 3D INTERATIVO + SIMULADOR DE MAR */}
          <div className="xl:col-span-7 xl:sticky xl:top-24 space-y-4">
            <div className="relative h-[380px] sm:h-[500px] lg:h-[560px] rounded-2xl sm:rounded-3xl overflow-hidden border border-white/10 bg-[#0B0E14] bg-cad-grid bg-radial-glow shadow-[0_20px_80px_rgba(0,0,0,0.8)]">
              {/* Badge Superior Esquerdo: Pintura & Modelo Ativo */}
              <div className="absolute top-4 left-4 z-20 flex flex-wrap items-center gap-2 pointer-events-none">
                <div className="glass-panel px-3.5 py-2 rounded-lg flex items-center gap-2.5">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/40 shrink-0"
                    style={{ backgroundColor: hullColor.hex }}
                  />
                  <span className="text-xs font-display font-bold uppercase tracking-wider text-white">
                    {model.name}
                  </span>
                  <span className="text-[10px] font-mono-tech text-[#00E5FF] uppercase">
                    • {hullColor.name}
                  </span>
                </div>
              </div>

              {/* Card Flutuante quando um Hotspot 3D é clicado */}
              {activeHotspot && (
                <div className="absolute top-16 left-4 right-4 sm:right-auto sm:max-w-xs z-30 glass-panel-hydro p-4 rounded-xl animate-[fadeIn_0.2s_ease-out]">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-mono-tech font-bold text-[#FF2E00] uppercase">
                      PONTO TÉCNICO #{activeHotspot.code}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveHotspot(null)}
                      className="text-[10px] font-mono-tech text-slate-400 hover:text-white"
                    >
                      [FECHAR]
                    </button>
                  </div>
                  <h4 className="text-sm font-display font-bold uppercase text-white">
                    {activeHotspot.title}
                  </h4>
                  <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
                    {activeHotspot.detail}
                  </p>
                </div>
              )}

              {/* CENA 3D THREE.JS */}
              <BoatScene3D
                model={model}
                hullColor={hullColor}
                motor={motor}
                selectedAccs={selectedAccs}
                cameraPreset={cameraPreset}
                envMode={envMode}
                throttle={throttle}
                showHotspots={true}
                activeHotspotId={activeHotspot?.id}
                onSelectHotspot={handleSelectHotspot}
                allowWheelZoom={false}
              />

              {/* Barra Inferior de Ângulos de Câmera 3D */}
              <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between gap-2 overflow-x-auto py-1 px-1">
                <div className="flex items-center gap-1.5">
                  {CAM_BUTTONS.map((cam) => (
                    <button
                      key={cam.id}
                      type="button"
                      onClick={() => {
                        soundFX.playWhoosh();
                        setCameraPreset(cam.id);
                      }}
                      className={`px-3 py-1.5 rounded-md text-[10px] font-mono-tech font-bold uppercase whitespace-nowrap transition-all ${
                        cameraPreset === cam.id
                          ? 'bg-[#FF2E00] text-white shadow-md shadow-[#FF2E00]/40'
                          : 'glass-panel text-slate-300 hover:text-white'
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
                  className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md glass-panel text-[10px] font-mono-tech text-slate-300 hover:text-white shrink-0"
                  title="Resetar Câmera"
                >
                  <RotateCcw size={12} /> Reset
                </button>
              </div>
            </div>

            {/* Painel de Teste Hidrodinâmico de Aceleração (Throttle Sea-Trial) */}
            <div className="glass-panel rounded-2xl p-5 border border-white/10">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FF2E00]/15 border border-[#FF2E00]/40 flex items-center justify-center text-[#FF2E00]">
                    <Gauge size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-mono-tech font-bold uppercase tracking-widest text-[#00E5FF]">
                      SIMULADOR DE ACELERAÇÃO NA ÁGUA (SEA-TRIAL 3D)
                    </p>
                    <p className="text-xs text-slate-300">
                      Arraste o manete para testar planeio, rotação da hélice inox e spray hidrodinâmico
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-5 shrink-0">
                  <div>
                    <span className="text-[10px] font-mono-tech uppercase text-slate-400 block">ROTAÇÃO</span>
                    <span className="text-base font-mono-tech font-bold text-white">{simulatedRpm} RPM</span>
                  </div>
                  <div>
                    <span className="text-[10px] font-mono-tech uppercase text-slate-400 block">VELOCIDADE</span>
                    <span className="text-xl font-display font-bold text-[#FF2E00]">{simulatedKnots} NÓS</span>
                  </div>
                </div>
              </div>

              <input
                type="range"
                min={0}
                max={100}
                value={throttle}
                onChange={(e) => {
                  if (envMode !== 'ocean') setEnvMode('ocean');
                  setThrottle(Number(e.target.value));
                }}
                aria-label="Manete de Aceleração 3D"
                className="w-full furius-slider"
              />
              <div className="flex justify-between text-[10px] font-mono-tech text-slate-500 mt-2 uppercase">
                <span>0% Marcha Lenta</span>
                <span>50% Cruzeiro & Planeio Stepped-V</span>
                <span>100% Full Racing ({model.specs.topSpeed})</span>
              </div>
            </div>
          </div>

          {/* COLUNA DIREITA: CONTROLES DE PERSONALIZAÇÃO & COMPRA IMERSIVA */}
          <div className="xl:col-span-5 bg-[#0B0E14] border border-white/10 rounded-2xl sm:rounded-3xl p-5 sm:p-7 space-y-6 shadow-2xl">
            {/* Abas de Etapas */}
            <div className="grid grid-cols-4 gap-1.5 p-1.5 rounded-xl bg-[#05060A] border border-white/5">
              {[
                { id: 'hull',  label: '01 Casco' },
                { id: 'paint', label: '02 Pintura' },
                { id: 'motor', label: '03 Mercury' },
                { id: 'packs', label: '04 Packs' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    soundFX.playTick();
                    setActiveStepTab(tab.id);
                    if (tab.id === 'motor') setCameraPreset('motor');
                    if (tab.id === 'hull') setCameraPreset('quarter');
                  }}
                  className={`py-2.5 px-2 rounded-lg text-[11px] font-display font-bold uppercase tracking-wider transition-all ${
                    activeStepTab === tab.id
                      ? 'bg-[#FF2E00] text-white shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* CONTEÚDO DA ABA 01: ESCOLHA DO CASCO */}
            {activeStepTab === 'hull' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono-tech uppercase tracking-widest text-slate-400">
                    Selecione a Plataforma Naval
                  </span>
                  <span className="text-[11px] font-mono-tech text-[#00E5FF]">{model.specs.length} • {model.specs.hullMaterial}</span>
                </div>
                <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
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
                            ? 'bg-[#121722] border-[#FF2E00] shadow-lg shadow-[#FF2E00]/10'
                            : 'bg-[#05060A]/70 border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-display font-bold uppercase text-white">
                              {m.name}
                            </span>
                            {m.id === 'makinus-630' && (
                              <span className="px-2 py-0.5 text-[9px] font-mono-tech font-bold uppercase bg-[#00E5FF]/15 text-[#00E5FF] rounded">
                                Destaque
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400 mt-0.5">{m.specSummary}</p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-sm font-mono-tech font-bold text-[#FF2E00] block">
                            {formatBRL(m.basePrice)}
                          </span>
                          <span className="text-[10px] font-mono-tech text-emerald-400">
                            {m.specs.topSpeed}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* CONTEÚDO DA ABA 02: PINTURA AUTOMOTIVA / ELETROSTÁTICA PBR */}
            {activeStepTab === 'paint' && (
              <div className="space-y-3">
                <span className="text-xs font-mono-tech uppercase tracking-widest text-slate-400 block">
                  Acabamento Eletrostático & Verniz Náutico PU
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
                            ? 'bg-[#121722] border-[#FF2E00]'
                            : 'bg-[#05060A]/70 border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span
                            className="w-7 h-7 rounded-full border-2 border-white/30 shadow-inner shrink-0"
                            style={{ backgroundColor: c.hex }}
                          />
                          <div>
                            <p className="text-xs font-display font-bold uppercase text-white">{c.name}</p>
                            <p className="text-[10px] font-mono-tech text-slate-400">
                              {c.price === 0 ? 'Incluso de Série' : `+ ${formatBRL(c.price)}`}
                            </p>
                          </div>
                        </div>
                        {isSel && <Check size={16} className="text-[#FF2E00]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* CONTEÚDO DA ABA 03: MOTORIZAÇÃO OFICIAL MERCURY */}
            {activeStepTab === 'motor' && (
              <div className="space-y-3">
                <span className="text-xs font-mono-tech uppercase tracking-widest text-slate-400 block">
                  Propulsão Oficial Mercury Marine (Montagem de Fábrica)
                </span>
                <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                  {MOTOR_OPTIONS.map((opt) => {
                    const isSel = opt.id === motor.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          soundFX.playWhoosh();
                          setMotorId(opt.id);
                          setCameraPreset('motor');
                        }}
                        className={`w-full p-4 rounded-xl border text-left transition-all ${
                          isSel
                            ? 'bg-[#121722] border-[#FF2E00]'
                            : 'bg-[#05060A]/70 border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs sm:text-sm font-display font-bold uppercase text-white">
                            {opt.name}
                          </span>
                          <span className="text-xs font-mono-tech font-bold text-[#FF2E00] shrink-0">
                            {opt.price === 0 ? 'S/ Motor' : `+ ${formatBRL(opt.price)}`}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 mt-1">{opt.desc}</p>
                        <div className="flex gap-3 mt-2 text-[10px] font-mono-tech text-[#00E5FF]">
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

            {/* CONTEÚDO DA ABA 04: OPCIONAIS & ELETRÔNICA 3D */}
            {activeStepTab === 'packs' && (
              <div className="space-y-3">
                <span className="text-xs font-mono-tech uppercase tracking-widest text-slate-400 block">
                  Equipamentos (Visíveis em Tempo Real no Barco 3D)
                </span>
                <div className="space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
                  {ACCESSORIES.map((acc) => {
                    const active = selectedAccs.includes(acc.id);
                    return (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => toggleAccessory(acc.id)}
                        className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-start justify-between gap-3 ${
                          active
                            ? 'bg-[#121722] border-[#00E5FF]/60'
                            : 'bg-[#05060A]/70 border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div
                            className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 transition-colors ${
                              active ? 'bg-[#FF2E00] text-white' : 'bg-white/10'
                            }`}
                          >
                            {active && <Check size={13} />}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-display font-bold uppercase text-white">
                                {acc.name}
                              </span>
                              <span className="text-[9px] font-mono-tech px-1.5 py-0.5 rounded bg-white/5 text-[#00E5FF]">
                                {acc.tag}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-0.5">{acc.desc}</p>
                          </div>
                        </div>
                        <span className="text-xs font-mono-tech font-bold text-slate-200 shrink-0">
                          +{formatBRL(acc.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* RESUMO FINANCEIRO & SIMULADOR DE PARCELAMENTO NÁUTICO */}
            <div className="pt-5 border-t border-white/10 space-y-4">
              <div className="p-4 rounded-xl bg-[#05060A] border border-white/5 space-y-3">
                <div className="flex items-end justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono-tech uppercase tracking-widest text-slate-400 block">
                      INVESTIMENTO TOTAL CONFIGURADO
                    </span>
                    <span className="text-2xl sm:text-3xl font-display font-bold text-white">
                      {formatBRL(totalPrice)}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-mono-tech text-emerald-400 block">
                      À VISTA PIX (-5% FÁBRICA)
                    </span>
                    <span className="text-sm font-mono-tech font-bold text-emerald-400">
                      {formatBRL(Math.round(totalPrice * 0.95))}
                    </span>
                  </div>
                </div>

                {/* Simulador rápido de financiamento */}
                <div className="pt-2.5 border-t border-white/5 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-slate-400">
                    Entrada 30% ({formatBRL(downPayment)}) +{' '}
                    <strong className="text-[#00E5FF]">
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
                          installments === m ? 'bg-[#00E5FF] text-[#05060A]' : 'bg-white/5 text-slate-400'
                        }`}
                      >
                        {m}x
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddOrder}
                className="w-full py-4 px-6 bg-[#FF2E00] hover:bg-white text-white hover:text-[#05060A] font-display font-bold text-sm tracking-[0.18em] uppercase transition-all duration-200 clip-chamfer flex items-center justify-center gap-3 shadow-xl shadow-[#FF2E00]/25 cursor-pointer"
              >
                <span>Adicionar Barco 3D ao Pedido</span>
                <ArrowUpRight size={18} />
              </button>

              <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400">
                <ShieldCheck size={14} className="text-emerald-400" />
                <span>Garantia Estrutural de 5 Anos de Fábrica • Entrega Segurada em Todo o Brasil</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
