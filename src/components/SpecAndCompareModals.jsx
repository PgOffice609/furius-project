import React, { useState } from 'react';
import { Check, Compass, FileCode2, Layers, Scale, ShoppingBag, Sliders, Waves, X } from 'lucide-react';
import BoatScene3D from './BoatScene3D';
import { BOAT_MODELS, formatBRL, HULL_COLORS, MOTOR_OPTIONS } from '../data/furiusData';
import { soundFX } from '../utils/soundEngine';

export function SpecModal3D({ boat, onClose, onConfigure, onQuickBuy }) {
  const [activeTab, setActiveTab] = useState('dimensoes');
  const [modalEnv, setModalEnv] = useState('ocean');
  const [modalCam, setModalCam] = useState('quarter');

  if (!boat) return null;

  const defaultColor =
    HULL_COLORS.find((c) => c.id === boat.hullProfile?.defaultColor) || HULL_COLORS[0];
  const defaultMotor =
    MOTOR_OPTIONS.find((m) => m.id === boat.hullProfile?.defaultMotor) || MOTOR_OPTIONS[2];

  const specEntries = [
    ['Comprimento Total', boat.specs.length],
    ['Boca Máxima', boat.specs.beam],
    ['Calado Operacional', boat.specs.draft],
    ['Peso Seco Casco', boat.specs.dryWeight],
    ['Tanque Estrutural', boat.specs.fuelCapacity],
    ['Potência Máxima', boat.specs.maxPower],
    ['Homologação', boat.specs.passengers],
    ['Liga Naval', boat.specs.hullMaterial],
    ['Velocidade Máx.', boat.specs.topSpeed],
  ];

  const telemetryBars = [
    { label: 'Velocidade Final Hidrodinâmica', value: boat.telemetry.speed },
    { label: 'Resposta de Planeio Imediato', value: boat.telemetry.planing },
    { label: 'Estabilidade Lateral de Pesca', value: boat.telemetry.stability },
    { label: 'Autonomia de Cruzeiro', value: boat.telemetry.range },
  ];

  return (
    <div className="fixed inset-0 z-[95] bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-[#09080E] border border-white/15 rounded-2xl sm:rounded-3xl w-full max-w-5xl overflow-hidden shadow-2xl my-auto">
        <div className="relative h-64 sm:h-80 bg-[#000000] bg-cad-grid border-b border-white/10">
          <BoatScene3D
            model={boat}
            hullColor={defaultColor}
            motor={defaultMotor}
            selectedAccs={['sonar', 'led', 'trailer']}
            cameraPreset={modalEnv === 'xray' ? 'xray' : modalCam}
            envMode={modalEnv}
            throttle={38}
            showHotspots={false}
            enableFullscreenToggle={false}
            controlsClassName="top-4 right-16"
          />

          <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2 z-20">
            <button
              type="button"
              onClick={() => {
                setModalEnv('ocean');
                setModalCam('quarter');
              }}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-mono-tech font-bold uppercase inline-flex items-center gap-1.5 cursor-pointer ${
                modalEnv === 'ocean' && modalCam === 'quarter'
                  ? 'bg-white text-[#000000]'
                  : 'glass-panel text-zinc-300'
              }`}
            >
              <Waves size={12} /> Visão 3D Mar
            </button>
            <button
              type="button"
              onClick={() => {
                setModalEnv('showroom');
                setModalCam('trailer');
              }}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-mono-tech font-bold uppercase inline-flex items-center gap-1.5 cursor-pointer ${
                modalEnv === 'showroom'
                  ? 'bg-furius-brand text-white'
                  : 'glass-panel text-zinc-300'
              }`}
            >
              <Sliders size={12} /> Showroom & Carreta
            </button>
            <button
              type="button"
              onClick={() => {
                setModalEnv('ocean');
                setModalCam('deck');
              }}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-mono-tech font-bold uppercase inline-flex items-center gap-1.5 ${
                modalEnv === 'ocean' && modalCam === 'deck'
                  ? 'bg-furius-brand text-white'
                  : 'glass-panel text-zinc-300'
              }`}
            >
              <Compass size={12} /> Convés & Bancos
            </button>
            <button
              type="button"
              onClick={() => setModalEnv('xray')}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-mono-tech font-bold uppercase inline-flex items-center gap-1.5 ${
                modalEnv === 'xray' ? 'bg-furius-brand text-white' : 'glass-panel text-zinc-300'
              }`}
            >
              <Layers size={12} /> Raio-X Solda TIG
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="absolute top-4 right-4 z-20 w-10 h-10 rounded-xl glass-panel text-white hover:bg-[#7C3AED] flex items-center justify-center transition-colors"
          >
            <X size={18} />
          </button>

          <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between pointer-events-none z-20">
            <div>
              <span className="text-[10px] font-mono-tech font-bold tracking-[0.25em] text-[#A855F7] uppercase">
                INSPEÇÃO 3D INTERATIVA • {boat.category}
              </span>
              <h2 className="text-2xl sm:text-4xl font-display font-bold uppercase text-white">
                {boat.name}
              </h2>
            </div>
            <span className="hidden sm:inline-block text-[10px] font-mono-tech text-zinc-300 glass-panel px-3 py-1 rounded">
              ARRASTE PARA GIRAR 360°
            </span>
          </div>
        </div>

        <div className="px-5 sm:px-8 border-b border-white/10 flex gap-6 overflow-x-auto text-xs font-display font-bold tracking-widest uppercase">
          {[
            { id: 'dimensoes', label: 'Engenharia & Casco' },
            { id: 'blueprint', label: 'Blueprint Forma CAD' },
            { id: 'telemetria', label: 'Telemetria CFD' },
            { id: 'serie', label: 'Itens de Série' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                soundFX.playTick();
                setActiveTab(tab.id);
              }}
              className={`py-4 border-b-2 whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'border-[#8B5CF6] text-white'
                  : 'border-transparent text-zinc-500 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-5 sm:p-8 min-h-[240px]">
          {activeTab === 'dimensoes' && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3.5">
              {specEntries.map(([label, value]) => (
                <div key={label} className="bg-[#000000] border border-white/10 rounded-xl p-4">
                  <p className="text-[10px] font-mono-tech uppercase tracking-widest text-zinc-500">
                    {label}
                  </p>
                  <p className="text-sm font-display font-bold text-white mt-1">{value}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'blueprint' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#000000] border border-white/10 rounded-xl px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <FileCode2 size={16} className="text-[#A855F7] shrink-0" />
                  <span className="text-[11px] font-mono-tech font-bold uppercase tracking-wider text-white">
                    PROJEÇÃO ORTOGRÁFICA FORMA-3D B-REP • MALHA 100% ESTANQUE
                  </span>
                </div>
                <span className="text-[10px] font-mono-tech uppercase text-zinc-400">
                  TAMPAS + FUROS 3/4&quot; + STEPPED-V
                </span>
              </div>

              <div className="rounded-xl border border-white/15 bg-[#050507] p-3 overflow-hidden">
                <img
                  src={boat.blueprintPath}
                  alt={`Blueprint CAD Forma 3D — ${boat.name}`}
                  className="w-full max-h-[340px] object-contain invert grayscale contrast-125 mix-blend-screen"
                />
              </div>
            </div>
          )}

          {activeTab === 'telemetria' && (
            <div className="space-y-5 max-w-2xl">
              {telemetryBars.map((bar) => (
                <div key={bar.label} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-mono-tech uppercase">
                    <span className="text-zinc-200">{bar.label}</span>
                    <span className="text-[#A855F7] font-bold">{bar.value} / 100</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#000000] overflow-hidden border border-white/10">
                    <div
                      className="h-full bg-gradient-to-r from-[#4A0C6B] via-[#8B5CF6] to-[#A855F7] transition-all duration-700"
                      style={{ width: `${bar.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'serie' && (
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {boat.standardEquipment.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 text-sm text-zinc-300 bg-[#000000] p-3.5 rounded-xl border border-white/10"
                >
                  <Check size={16} className="text-[#A855F7] shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="px-5 sm:px-8 py-5 bg-[#000000] border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-mono-tech uppercase tracking-widest text-zinc-500 block">
              Casco Base de Fábrica
            </span>
            <span className="text-2xl font-display font-bold text-white">
              {formatBRL(boat.basePrice)}
            </span>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                onQuickBuy(boat);
                onClose();
              }}
              className="px-5 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-display font-bold uppercase tracking-wider inline-flex items-center gap-2 transition-colors"
            >
              <ShoppingBag size={15} /> Reservar Série
            </button>
            <button
              type="button"
              onClick={() => {
                onConfigure(boat.id);
                onClose();
              }}
              className="px-6 py-3.5 bg-furius-brand hover:bg-white text-white hover:text-[#000000] text-xs font-display font-bold uppercase tracking-widest clip-chamfer-sm inline-flex items-center gap-2 transition-colors"
            >
              <Sliders size={15} /> Personalizar no Estúdio 3D
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CompareModal({ isOpen, onClose, onConfigure }) {
  const [ids, setIds] = useState(['makinus-630', 'falcus-z570', 'brabus-600']);

  if (!isOpen) return null;

  const selectedBoats = ids.map((id) => BOAT_MODELS.find((b) => b.id === id) || BOAT_MODELS[0]);

  const handleChangeSlot = (slotIdx, newId) => {
    setIds((prev) => prev.map((item, idx) => (idx === slotIdx ? newId : item)));
  };

  const rows = [
    ['Categoria', (b) => b.category],
    ['Comprimento', (b) => b.specs.length],
    ['Boca Máxima', (b) => b.specs.beam],
    ['Liga Naval', (b) => b.specs.hullMaterial],
    ['Peso Seco', (b) => b.specs.dryWeight],
    ['Combustível', (b) => b.specs.fuelCapacity],
    ['Motor Máx.', (b) => b.specs.maxPower],
    ['Velocidade Est.', (b) => b.specs.topSpeed],
    ['Investimento Base', (b) => formatBRL(b.basePrice)],
  ];

  return (
    <div className="fixed inset-0 z-[95] bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-[#09080E] border border-white/15 rounded-2xl sm:rounded-3xl w-full max-w-5xl overflow-hidden shadow-2xl my-auto">
        <div className="p-5 sm:p-7 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Scale size={20} className="text-[#A855F7]" />
            <div>
              <span className="text-[10px] font-mono-tech uppercase tracking-widest text-[#A855F7] block">
                COMPARATIVO DE ENGENHARIA
              </span>
              <h3 className="text-xl sm:text-2xl font-display font-bold uppercase text-white">
                COMPARE OS CASCOS FURIUS
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-white/5 hover:bg-[#7C3AED] text-white flex items-center justify-center"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5 sm:p-7 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10">
                <th className="py-3 pr-4 text-xs font-mono-tech uppercase text-zinc-500 w-44">
                  Parâmetro
                </th>
                {selectedBoats.map((boat, idx) => (
                  <th key={idx} className="py-3 px-3">
                    <select
                      value={boat.id}
                      onChange={(e) => handleChangeSlot(idx, e.target.value)}
                      className="w-full bg-[#000000] border border-white/20 rounded-lg px-3 py-2 text-xs font-display font-bold uppercase text-white focus:outline-none focus:border-[#8B5CF6]"
                    >
                      {BOAT_MODELS.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs">
              {rows.map(([label, getter]) => (
                <tr key={label} className="hover:bg-white/[0.03]">
                  <td className="py-3.5 pr-4 font-mono-tech text-zinc-400 uppercase text-[11px]">
                    {label}
                  </td>
                  {selectedBoats.map((boat, idx) => (
                    <td key={idx} className="py-3.5 px-3 font-bold text-white">
                      {getter(boat)}
                    </td>
                  ))}
                </tr>
              ))}
              <tr>
                <td className="pt-4" />
                {selectedBoats.map((boat, idx) => (
                  <td key={idx} className="pt-4 px-3">
                    <button
                      type="button"
                      onClick={() => {
                        onConfigure(boat.id);
                        onClose();
                      }}
                      className="w-full py-2.5 bg-furius-brand hover:bg-white text-white hover:text-[#000000] rounded-lg text-[11px] font-display font-bold uppercase tracking-wider transition-colors"
                    >
                      Configurar 3D
                    </button>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
