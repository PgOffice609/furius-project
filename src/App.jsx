import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight, Check, ChevronRight, Compass, Eye, Layers,
  Menu, MessageCircle, Scale, ShoppingBag, Sliders, User,
  Volume2, VolumeX, Waves, Wrench, X, Zap
} from 'lucide-react';

import BoatScene3D from './components/BoatScene3D';
import TiltCard3D from './components/TiltCard3D';
import ScrollStory3D from './components/ScrollStory3D';
import StudioConfigurator3D, { EvaLiveSwatch } from './components/StudioConfigurator3D';
import CheckoutDrawer from './components/CheckoutDrawer';
import { CompareModal, SpecModal3D } from './components/SpecAndCompareModals';
import {
  MagneticButton,
  ScrambleText,
  SplitKineticHeading,
  TacticalCursor,
  VelocityScrollRibbon,
} from './components/KineticTypography';
import {
  ACCESSORIES,
  BOAT_MODELS,
  calcEvaPrice,
  describeEvaConfig,
  EVA_COLOR_COMBOS,
  EVA_LINE_PATTERNS,
  EVA_SURFACE_ZONES,
  formatBRL,
  HULL_COLORS,
  MOTOR_OPTIONS,
} from './data/furiusData';
import { soundFX } from './utils/soundEngine';

// ============================================================================
// PRELOADER RADICAL DE IGNIÇÃO (PRETO OBSIDIANA, BRANCO & VERMELHO)
// ============================================================================
function TelemetryBoot({ onDone }) {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    const start = performance.now();
    const duration = 1100;
    let raf;
    const tick = (now) => {
      const p = Math.min(100, Math.round(((now - start) / duration) * 100));
      setPct(p);
      if (p < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        setTimeout(onDone, 160);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);

  return (
    <motion.div
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.42, ease: 'easeOut' }}
      className="fixed inset-0 z-[120] bg-[#000000] bg-cad-grid flex flex-col items-center justify-between p-8"
    >
      <div className="w-full max-w-[1600px] flex justify-between items-center text-[10px] font-mono-tech uppercase tracking-widest text-zinc-500">
        <span>FURIUS BARCOS • 9 ANOS PRODUZINDO SONHOS</span>
        <button
          type="button"
          onClick={onDone}
          className="text-zinc-300 hover:text-[#A855F7] transition-colors"
        >
          ENTRAR DIRETO [ESC]
        </button>
      </div>

      <div className="text-center space-y-5 max-w-md w-full">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#A855F7]/15 border border-[#8B5CF6]/45 text-[10px] font-mono-tech font-bold text-white uppercase tracking-widest">
          <span className="w-2 h-2 rounded-full bg-[#A855F7] animate-ping" />
          <ScrambleText text="IGNIÇÃO HIDRODINÂMICA 3D" scrambleOnHover={false} />
        </div>
        <img
          src="/furius-logo.svg"
          alt="Furius Barcos"
          className="h-12 sm:h-16 w-auto mx-auto object-contain drop-shadow-[0_0_26px_rgba(139,92,246,0.48)]"
        />
        <div className="w-full h-1.5 bg-white/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#4A0C6B] via-[#8B5CF6] to-white transition-all duration-75"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex justify-between text-[11px] font-mono-tech text-zinc-400">
          <span>STEPPED-V HULL + MERCURY RACING</span>
          <span className="text-[#A855F7] font-bold">{pct}%</span>
        </div>
      </div>

      <div className="text-[10px] font-mono-tech uppercase tracking-widest text-zinc-600">
        FURIUS.COM.BR • BARCOS DE ALTA PERFORMANCE
      </div>
    </motion.div>
  );
}

// ============================================================================
// MODAL VIP OWNERS CLUB
// ============================================================================
function VipAccessModal({ isOpen, onClose, onRegister }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    soundFX.playConfirm();
    onRegister({ name, email, city: city || 'Brasil' });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[98] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="bg-[#09080E] border border-white/15 rounded-2xl w-full max-w-md p-6 sm:p-8 space-y-6 relative shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-zinc-400 hover:text-white"
        >
          <X size={20} />
        </button>
        <div>
          <img
            src="/furius-logo.svg"
            alt="Furius Barcos"
            className="h-5 w-auto object-contain mb-3"
          />
          <span className="text-[10px] font-mono-tech font-bold tracking-[0.25em] uppercase text-[#A855F7]">
            FURIUS OWNERS CLUB
          </span>
          <h2 className="text-2xl sm:text-3xl font-display font-bold uppercase mt-1 text-white">
            ACESSO VIP DE FÁBRICA
          </h2>
          <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
            Preencha seus dados automaticamente no checkout, salve configurações 3D e tenha prioridade nos lotes Makinus & GT-R.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <input
            type="text"
            required
            placeholder="SEU NOME COMPLETO"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full bg-[#000000] border border-white/15 rounded-xl px-4 py-3.5 text-xs font-bold tracking-wider text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8B5CF6]"
          />
          <input
            type="email"
            required
            placeholder="E-MAIL CORPORATIVO OU PESSOAL"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-[#000000] border border-white/15 rounded-xl px-4 py-3.5 text-xs font-bold tracking-wider text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8B5CF6]"
          />
          <input
            type="text"
            placeholder="CIDADE / UF (OPCIONAL)"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="w-full bg-[#000000] border border-white/15 rounded-xl px-4 py-3.5 text-xs font-bold tracking-wider text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8B5CF6]"
          />
          <button
            type="submit"
            className="w-full py-4 bg-furius-brand hover:bg-white text-white hover:text-[#000000] font-display font-bold text-xs tracking-[0.2em] uppercase clip-chamfer transition-colors cursor-pointer"
          >
            Ativar Credencial VIP
          </button>
        </form>
      </motion.div>
    </div>
  );
}

// ============================================================================
// CONFIGURADOR RÁPIDO DE KIT PISO NÁUTICO EVA CNC PARA A LOJA OFICIAL
// ============================================================================
function StoreEvaKitSection({ onAddKit, onOpenIn3D }) {
  const [boatId, setBoatId] = useState('makinus-630');
  const [evaCfg, setEvaCfg] = useState({
    mode: 'wrapped',
    zones: ['bow', 'cockpit', 'stern'],
    colorId: 'ocre-preto',
    patternId: 'chevron',
    customBaseHex: null,
    customLineHex: null,
  });

  const targetBoat = BOAT_MODELS.find((b) => b.id === boatId) || BOAT_MODELS[0];
  const combo = EVA_COLOR_COMBOS.find((c) => c.id === evaCfg.colorId) || EVA_COLOR_COMBOS[0];
  const baseHex = evaCfg.customBaseHex || combo.baseHex;
  const lineHex = evaCfg.customLineHex || combo.lineHex;
  const kitPrice = calcEvaPrice(evaCfg);
  const kitDesc = describeEvaConfig(evaCfg);

  const toggleZone = (zId) => {
    soundFX.playTick();
    setEvaCfg((prev) => {
      const curr = prev.mode === 'surfaces' ? prev.zones : [];
      const next = curr.includes(zId) ? curr.filter((x) => x !== zId) : [...curr, zId];
      if (next.length === 0) return prev;
      return { ...prev, mode: 'surfaces', zones: next };
    });
  };

  return (
    <section className="space-y-6 pt-4">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <h2 className="text-2xl font-display font-bold uppercase text-white flex items-center gap-2.5">
          <Layers size={20} className="text-[#A855F7]" /> Kits de Piso Náutico EVA 8mm CNC Sob Medida
        </h2>
        <button
          type="button"
          onClick={() => onOpenIn3D(boatId)}
          className="text-xs font-mono-tech font-bold uppercase text-[#A855F7] hover:text-white transition-colors cursor-pointer"
        >
          Visualizar no Barco 3D →
        </button>
      </div>

      <div className="rounded-2xl bg-[#09080E] border border-white/15 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 space-y-4">
          <EvaLiveSwatch
            baseHex={baseHex}
            lineHex={lineHex}
            patternId={evaCfg.patternId}
            className="w-full h-56"
          />
          <div className="p-4 rounded-xl bg-[#000000] border border-white/10 space-y-2">
            <span className="text-[10px] font-mono-tech uppercase text-[#A855F7] font-bold block">
              ESPECIFICAÇÃO DO KIT FRESADO CNC
            </span>
            <p className="text-xs text-zinc-300 leading-relaxed">{kitDesc}</p>
            <div className="pt-2 border-t border-white/10 flex items-baseline justify-between">
              <span className="text-[10px] font-mono-tech uppercase text-zinc-400">
                Kit Sob Medida ({targetBoat.name.replace('FURIUS ', '')})
              </span>
              <span className="text-2xl font-display font-bold text-white">
                {formatBRL(kitPrice)}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() =>
              onAddKit({
                id: `eva-kit-${boatId}-${evaCfg.mode}-${evaCfg.zones.join('')}-${evaCfg.colorId}-${evaCfg.patternId}`,
                category: 'Piso Náutico EVA 8mm CNC',
                name: `Kit Piso EVA — ${targetBoat.name.replace('FURIUS ', '')}`,
                price: kitPrice,
                image: targetBoat.image,
                customDetails: kitDesc,
              })
            }
            className="w-full py-4 bg-furius-brand hover:bg-white text-white hover:text-[#000000] text-xs font-display font-bold uppercase tracking-wider clip-chamfer-sm transition-colors cursor-pointer"
          >
            + Adicionar Kit EVA ao Pedido
          </button>
        </div>

        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-mono-tech uppercase text-zinc-400 block mb-1.5">
                Embarcação Destino (Gabarito CNC Oficial)
              </label>
              <select
                value={boatId}
                onChange={(e) => setBoatId(e.target.value)}
                className="w-full bg-[#000000] border border-white/15 rounded-xl px-4 py-3 text-xs font-display font-bold uppercase text-white focus:outline-none focus:border-[#8B5CF6]"
              >
                {BOAT_MODELS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.specs.length})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="text-[10px] font-mono-tech uppercase text-zinc-400 block mb-1.5">
                Modalidade de Revestimento
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playTick();
                    setEvaCfg((p) => ({
                      ...p,
                      mode: 'surfaces',
                      zones: p.zones.length ? p.zones : ['bow', 'cockpit', 'stern'],
                    }));
                  }}
                  className={`py-3 px-3 rounded-xl border text-xs font-display font-bold uppercase transition-all cursor-pointer ${
                    evaCfg.mode === 'surfaces'
                      ? 'bg-furius-brand text-white border-[#8B5CF6]'
                      : 'bg-[#000000] text-zinc-300 border-white/15'
                  }`}
                >
                  Por Superfícies
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playTick();
                    setEvaCfg((p) => ({
                      ...p,
                      mode: 'wrapped',
                      zones: ['bow', 'cockpit', 'stern'],
                    }));
                  }}
                  className={`py-3 px-3 rounded-xl border text-xs font-display font-bold uppercase transition-all cursor-pointer ${
                    evaCfg.mode === 'wrapped'
                      ? 'bg-furius-brand text-white border-[#8B5CF6]'
                      : 'bg-[#000000] text-zinc-300 border-white/15'
                  }`}
                >
                  Envelopado 90°
                </button>
              </div>
            </div>
          </div>

          {evaCfg.mode === 'surfaces' ? (
            <div className="grid grid-cols-3 gap-2.5">
              {EVA_SURFACE_ZONES.map((z) => {
                const active = evaCfg.zones.includes(z.id);
                return (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => toggleZone(z.id)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#4A0C6B]/40 border-[#A855F7] text-white'
                        : 'bg-[#000000] border-white/10 text-zinc-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-display font-bold uppercase">{z.name}</span>
                      {active && <Check size={14} className="text-[#A855F7]" />}
                    </div>
                    <span className="text-[10px] font-mono-tech text-zinc-300 block mt-0.5">
                      {formatBRL(z.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-[#4A0C6B]/20 border border-[#8B5CF6]/40 text-xs text-zinc-200">
              <strong className="text-white uppercase font-display">Envelopado Total 90°:</strong>{' '}
              inclui pisos de proa, cockpit e popa, tampas CNC, paredes laterais internas, anteparas, acabamento contínuo de <strong>90° parede com piso</strong> e corrimões/bordas ({formatBRL(14800)}).
            </div>
          )}

          <div className="space-y-2">
            <span className="text-[10px] font-mono-tech uppercase text-zinc-400 block">
              Layout das Linhas CNC
            </span>
            <div className="flex flex-wrap gap-2">
              {EVA_LINE_PATTERNS.map((pat) => (
                <button
                  key={pat.id}
                  type="button"
                  onClick={() => {
                    soundFX.playTick();
                    setEvaCfg((p) => ({ ...p, patternId: pat.id }));
                  }}
                  className={`px-3.5 py-2 rounded-lg text-xs font-display font-bold uppercase border transition-all cursor-pointer ${
                    evaCfg.patternId === pat.id
                      ? 'bg-furius-brand text-white border-[#8B5CF6]'
                      : 'bg-[#000000] text-zinc-300 border-white/15 hover:text-white'
                  }`}
                >
                  {pat.shortName}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-mono-tech uppercase text-zinc-400 block">
              Dupla de Cores (Camada Superior + Linha CNC)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {EVA_COLOR_COMBOS.map((c) => {
                const isSel = evaCfg.colorId === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      soundFX.playTick();
                      setEvaCfg((p) => ({ ...p, colorId: c.id }));
                    }}
                    className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2 cursor-pointer ${
                      isSel
                        ? 'bg-zinc-900 border-[#8B5CF6]'
                        : 'bg-[#000000] border-white/10 hover:border-white/30'
                    }`}
                  >
                    <span
                      className="w-6 h-6 rounded-full border border-white/40 shrink-0"
                      style={{
                        background: `linear-gradient(135deg, ${c.baseHex} 50%, ${c.lineHex} 50%)`,
                      }}
                    />
                    <span className="text-[10px] font-display font-bold uppercase text-white leading-tight line-clamp-2">
                      {c.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================================
// APLICAÇÃO PRINCIPAL FURIUS BARCOS — ROXO FURIUS OFICIAL & VIOLETA
// ============================================================================
export default function App() {
  const [booting, setBooting] = useState(true);
  const [view, setView] = useState('home');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);

  const [heroModelId, setHeroModelId] = useState('makinus-630');
  const [heroEnvMode, setHeroEnvMode] = useState('ocean');
  const [heroCamera, setHeroCamera] = useState('hero');
  const [heroHotspot, setHeroHotspot] = useState(null);

  const [configModelId, setConfigModelId] = useState('makinus-630');
  const [fleetFilter, setFleetFilter] = useState('Todos');
  const [storeTab, setStoreTab] = useState('all');
  const [specBoat, setSpecBoat] = useState(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [vipModalOpen, setVipModalOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);
  const [contactSent, setContactSent] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      setScrollPct(total > 0 ? Math.min(100, Math.max(0, (window.scrollY / total) * 100)) : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setBooting(false);
        setSpecBoat(null);
        setCompareOpen(false);
        setVipModalOpen(false);
        setIsCartOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const triggerToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  const addToCart = (item, openDrawer = true) => {
    soundFX.playConfirm();
    setCart((prev) => {
      const existing = prev.find((i) => i.id === item.id);
      if (existing) {
        return prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...item, qty: 1 }];
    });
    if (openDrawer) {
      setIsCartOpen(true);
    } else {
      triggerToast(`${item.name} adicionado ao seu pedido!`);
    }
  };

  const updateQty = (id, delta) => {
    setCart((prev) =>
      prev.map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i)).filter((i) => i.qty > 0)
    );
  };

  const removeItem = (id) => setCart((prev) => prev.filter((i) => i.id !== id));

  const navigateSection = (sectionId) => {
    soundFX.playTick();
    setMobileMenu(false);
    setView('home');
    setTimeout(() => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    }, 80);
  };

  const jumpToConfigurator = (modelId) => {
    setConfigModelId(modelId);
    navigateSection('configurador');
  };

  const heroModel = BOAT_MODELS.find((b) => b.id === heroModelId) || BOAT_MODELS[0];
  const heroColor =
    HULL_COLORS.find((c) => c.id === heroModel.hullProfile.defaultColor) || HULL_COLORS[1];
  const heroMotor =
    MOTOR_OPTIONS.find((m) => m.id === heroModel.hullProfile.defaultMotor) || MOTOR_OPTIONS[2];

  const filteredFleet =
    fleetFilter === 'Todos'
      ? BOAT_MODELS
      : BOAT_MODELS.filter((b) => b.category === fleetFilter);

  const cartCount = cart.reduce((a, b) => a + b.qty, 0);

  return (
    <div className="min-h-screen bg-[#000000] text-white relative pb-16 md:pb-0">
      <TacticalCursor />

      <AnimatePresence>
        {booting && <TelemetryBoot onDone={() => setBooting(false)} />}
      </AnimatePresence>

      {/* Barra Superior de Progresso Laser Branca & Vermelha */}
      <div className="fixed top-0 left-0 w-full h-[2px] z-[80] bg-white/10">
        <div
          className="h-full bg-gradient-to-r from-[#4A0C6B] via-[#8B5CF6] to-white transition-all duration-75"
          style={{ width: `${scrollPct}%` }}
        />
      </div>

      {/* Toast Flutuante */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            className="fixed bottom-20 md:bottom-8 left-1/2 -translate-x-1/2 z-[90] glass-panel-violet px-5 py-3 rounded-xl flex items-center gap-3 shadow-2xl"
          >
            <Check size={16} className="text-[#A855F7] shrink-0" />
            <span className="text-xs font-display font-bold uppercase tracking-wider text-white">
              {toastMsg}
            </span>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="text-[11px] font-mono-tech font-bold text-[#A855F7] underline ml-2"
            >
              Ver Pedido
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modais */}
      <VipAccessModal
        isOpen={vipModalOpen}
        onClose={() => setVipModalOpen(false)}
        onRegister={(u) => {
          setUser(u);
          triggerToast(`Bem-vindo ao Furius Owners Club, ${u.name.split(' ')[0]}!`);
        }}
      />
      <SpecModal3D
        boat={specBoat}
        onClose={() => setSpecBoat(null)}
        onConfigure={jumpToConfigurator}
        onQuickBuy={(boat) =>
          addToCart({
            id: `${boat.id}-std`,
            category: 'Embarcação de Série',
            name: boat.name,
            price: boat.basePrice,
            image: boat.image,
            customDetails: `${boat.specSummary} • Configuração Padrão de Fábrica`,
          })
        }
      />
      <CompareModal
        isOpen={compareOpen}
        onClose={() => setCompareOpen(false)}
        onConfigure={jumpToConfigurator}
      />
      <CheckoutDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        updateQty={updateQty}
        removeItem={removeItem}
        clearCart={() => setCart([])}
        user={user}
      />

      {/* ==================================================================== */}
      {/* NAVBAR GLASS STEALTH BLACK                                           */}
      {/* ==================================================================== */}
      <header className="fixed top-0 left-0 w-full z-50 bg-[#000000]/85 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-8 md:px-12 h-20 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              soundFX.playTick();
              setView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-3 text-left group cursor-pointer shrink-0"
          >
            <img
              src="/furius-logo.svg"
              alt="Furius Barcos"
              className="h-6 sm:h-8 w-auto object-contain drop-shadow-[0_0_16px_rgba(168,85,247,0.35)] transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <span className="hidden 2xl:inline-block px-2 py-0.5 rounded bg-white/5 border border-[#8B5CF6]/35 text-[9px] font-mono-tech uppercase tracking-widest text-zinc-300">
              FORMA 3D
            </span>
          </button>

          <nav className="hidden lg:flex items-center gap-7 text-[11px] font-mono-tech font-bold tracking-[0.18em] uppercase">
            <button
              type="button"
              onClick={() => {
                setView('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`transition-colors cursor-pointer ${
                view === 'home' ? 'text-white' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <ScrambleText text="SHOWROOM 3D" />
            </button>
            <button
              type="button"
              onClick={() => navigateSection('modelos')}
              className="text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <ScrambleText text="FROTA & MAKINUS" />
            </button>
            <button
              type="button"
              onClick={() => navigateSection('engenharia-3d')}
              className="text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <ScrambleText text="RAIO-X TIG" />
            </button>
            <button
              type="button"
              onClick={() => navigateSection('configurador')}
              className="text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <ScrambleText text="ESTÚDIO 360°" />
            </button>
            <button
              type="button"
              onClick={() => {
                soundFX.playTick();
                setView('store');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`transition-colors cursor-pointer flex items-center gap-1.5 ${
                view === 'store' ? 'text-[#A855F7]' : 'text-zinc-300 hover:text-[#A855F7]'
              }`}
            >
              <ScrambleText text="LOJA & MERCURY" />
              <span className="w-1.5 h-1.5 rounded-full bg-[#A855F7]" />
            </button>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSoundOn(soundFX.toggle())}
              className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-all cursor-pointer ${
                soundOn
                  ? 'bg-[#4A0C6B]/40 border-[#8B5CF6] text-white'
                  : 'bg-white/5 border-white/10 text-zinc-400 hover:text-white'
              }`}
              title={soundOn ? 'Som Telemétrico Ativado' : 'Ativar Som de Telemetria UI'}
            >
              {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
            </button>

            <button
              type="button"
              onClick={() => {
                soundFX.playTick();
                setCompareOpen(true);
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-mono-tech font-bold uppercase text-zinc-300 hover:text-white transition-colors cursor-pointer"
            >
              <Scale size={14} className="text-[#A855F7]" />
              <span className="hidden xl:inline">Comparar</span>
            </button>

            <button
              type="button"
              onClick={() => setVipModalOpen(true)}
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-mono-tech font-bold uppercase text-zinc-300 hover:text-white transition-colors cursor-pointer"
            >
              <User size={14} className="text-[#A855F7]" />
              <span>{user ? user.name.split(' ')[0] : 'VIP'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundFX.playTick();
                setIsCartOpen(true);
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-furius-brand hover:bg-white text-white hover:text-[#000000] text-xs font-display font-bold tracking-wider uppercase clip-chamfer-sm transition-colors cursor-pointer shadow-lg shadow-[#7C3AED]/30"
            >
              <ShoppingBag size={15} />
              <span className="hidden sm:inline">Pedido</span>
              <span className="px-1.5 py-0.5 rounded bg-black/30 text-[11px] font-mono-tech">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenu((m) => !m)}
              className="lg:hidden w-10 h-10 rounded-lg bg-white/5 border border-white/15 flex items-center justify-center text-white"
              aria-label="Abrir menu"
            >
              {mobileMenu ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenu && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-[#09080E] border-b border-white/15 px-6 py-5 flex flex-col gap-4 text-xs font-display font-bold tracking-widest uppercase overflow-hidden"
            >
              <button
                type="button"
                onClick={() => {
                  setView('home');
                  setMobileMenu(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-left text-white py-1"
              >
                01 • Showroom 3D Interativo
              </button>
              <button
                type="button"
                onClick={() => navigateSection('modelos')}
                className="text-left text-zinc-300 py-1"
              >
                02 • Frota Furius & Makinus 630
              </button>
              <button
                type="button"
                onClick={() => navigateSection('engenharia-3d')}
                className="text-left text-zinc-300 py-1"
              >
                03 • Tour 3D & Raio-X TIG
              </button>
              <button
                type="button"
                onClick={() => navigateSection('configurador')}
                className="text-left text-white py-1"
              >
                04 • Estúdio Configurador 360°
              </button>
              <button
                type="button"
                onClick={() => {
                  setView('store');
                  setMobileMenu(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="text-left text-[#A855F7] py-1"
              >
                05 • Loja Oficial & Motores Mercury
              </button>
              <div className="pt-3 border-t border-white/10 flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setCompareOpen(true);
                    setMobileMenu(false);
                  }}
                  className="flex-1 py-2.5 rounded-lg bg-white/5 border border-white/10 text-center text-[11px]"
                >
                  Comparar Cascos
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVipModalOpen(true);
                    setMobileMenu(false);
                  }}
                  className="flex-1 py-2.5 rounded-lg bg-white/5 border border-white/10 text-center text-[11px]"
                >
                  {user ? user.name.split(' ')[0] : 'Acesso VIP'}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ==================================================================== */}
      {/* VIEW 1: SHOWROOM PRINCIPAL RADICAL 3D                                */}
      {/* ==================================================================== */}
      {view === 'home' ? (
        <main>
          {/* 1. HERO 3D WEBGL COM LETRAS CINÉTICAS */}
          <section className="relative min-h-screen pt-24 pb-12 md:pt-28 md:pb-16 flex flex-col justify-between overflow-hidden bg-cad-grid bg-radial-glow">
            {/* Marca d'água monumental vazada no fundo */}
            <div className="pointer-events-none select-none absolute top-24 left-1/2 -translate-x-1/2 text-[22vw] leading-none font-display font-bold uppercase text-white/[0.022] tracking-tighter whitespace-nowrap">
              FURIUS RACING
            </div>

            <div className="relative z-10 max-w-[1600px] w-full mx-auto px-4 sm:px-8 md:px-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center my-auto">
              {/* Coluna Esquerda: Tipografia Cinética 3D */}
              <div className="lg:col-span-5 space-y-6 z-10">
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5 }}
                  className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-lg glass-panel-violet"
                >
                  <span className="w-2 h-2 rounded-full bg-[#A855F7] animate-ping" />
                  <span className="text-[10px] sm:text-[11px] font-mono-tech font-bold tracking-[0.22em] uppercase text-white">
                    <ScrambleText text="FORMA 3D CAD B-REP • FURIUS GOIÂNIA OFICIAL" />
                  </span>
                </motion.div>

                <SplitKineticHeading
                  as="h1"
                  text="DOMINE A ÁGUA SEM LIMITES."
                  highlightWords={['DOMINE', 'LIMITES.']}
                  delay={0.1}
                  className="text-5xl sm:text-6xl xl:text-7xl font-display font-bold tracking-tight uppercase leading-[0.9]"
                />

                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.35 }}
                  className="text-sm sm:text-base text-zinc-300 font-light leading-relaxed max-w-xl"
                >
                  Da ágil <strong className="text-white font-semibold">Falcus Z-570</strong> e do consagrado{' '}
                  <strong className="text-white font-semibold">Brabus 600</strong> à lendária{' '}
                  <strong className="text-white font-semibold">Makinus 630</strong> e ao{' '}
                  <strong className="text-white font-semibold">GT-R 750</strong>. Abra as tampas 3D projetadas no{' '}
                  <strong className="text-[#A855F7] font-semibold">Forma CAD</strong>, inspecione os furos usinados dos bancos e pilote motores{' '}
                  <strong className="text-[#A855F7] font-semibold">Mercury Racing</strong> em tempo real.
                </motion.p>

                <div className="space-y-2">
                  <span className="text-[10px] font-mono-tech uppercase tracking-widest text-zinc-500 block">
                    Alternar Embarcação Forma 3D no Palco Ao Vivo:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {['makinus-630', 'falcus-z570', 'brabus-600', 'furius-gt'].map((id) => {
                      const b = BOAT_MODELS.find((m) => m.id === id);
                      if (!b) return null;
                      const active = heroModelId === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => {
                            soundFX.playWhoosh();
                            setHeroModelId(id);
                            setHeroCamera('hero');
                          }}
                          className={`px-3.5 py-1.5 rounded-lg text-[11px] font-mono-tech font-bold uppercase border transition-all cursor-pointer ${
                            active
                              ? 'bg-furius-brand text-white border-[#8B5CF6] shadow-lg shadow-[#7C3AED]/30'
                              : 'bg-[#09080E] text-zinc-300 border-white/15 hover:border-white/40'
                          }`}
                        >
                          {b.name.replace('FURIUS ', '')}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-3.5">
                  <MagneticButton
                    onClick={() => jumpToConfigurator(heroModel.id)}
                    variant="primary"
                    className="px-7 py-4 text-xs"
                  >
                    <span>Abrir Estúdio 3D</span>
                    <Sliders size={16} />
                  </MagneticButton>

                  <MagneticButton
                    onClick={() => {
                      soundFX.playTick();
                      setView('store');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    variant="outline"
                    className="px-7 py-4 text-xs"
                  >
                    <span>Loja & Motores Mercury</span>
                    <ArrowUpRight size={16} />
                  </MagneticButton>
                </div>
              </div>

              {/* Coluna Direita: Palco 3D */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.75, delay: 0.15 }}
                className="lg:col-span-7 relative h-[360px] sm:h-[470px] lg:h-[540px] rounded-2xl sm:rounded-3xl border border-white/15 bg-[#09080E] overflow-hidden shadow-[0_25px_100px_rgba(0,0,0,0.95)]"
              >
                <div className="absolute top-4 left-5 z-20 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playWhoosh();
                      setHeroEnvMode('ocean');
                      setHeroCamera('hero');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-mono-tech font-bold uppercase inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                      heroEnvMode === 'ocean'
                        ? 'bg-white text-[#000000]'
                        : 'glass-panel text-zinc-300 hover:text-white'
                    }`}
                  >
                    <Waves size={12} /> Mar Aberto 3D
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playWhoosh();
                      setHeroEnvMode('xray');
                      setHeroCamera('xray');
                    }}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-mono-tech font-bold uppercase inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                      heroEnvMode === 'xray'
                        ? 'bg-furius-brand text-white'
                        : 'glass-panel text-zinc-300 hover:text-white'
                    }`}
                  >
                    <Layers size={12} /> Raio-X Solda TIG
                  </button>
                </div>

                {heroHotspot && (
                  <div className="absolute top-16 left-5 right-5 sm:right-auto sm:max-w-xs z-30 glass-panel-violet p-4 rounded-xl">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[10px] font-mono-tech font-bold text-[#A855F7]">
                        ENGENHARIA #{heroHotspot.code}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setHeroHotspot(null);
                          setHeroCamera('hero');
                        }}
                        className="text-[10px] font-mono-tech text-zinc-400 hover:text-white"
                      >
                        [X]
                      </button>
                    </div>
                    <p className="text-xs font-display font-bold uppercase text-white">
                      {heroHotspot.title}
                    </p>
                    <p className="text-[11px] text-zinc-300 mt-1 leading-relaxed">
                      {heroHotspot.detail}
                    </p>
                  </div>
                )}

                <BoatScene3D
                  model={heroModel}
                  hullColor={heroColor}
                  motor={heroMotor}
                  selectedAccs={['eva', 'sonar', 'led', 'trolling']}
                  cameraPreset={heroCamera}
                  envMode={heroEnvMode}
                  throttle={38}
                  showHotspots={true}
                  activeHotspotId={heroHotspot?.id}
                  onSelectHotspot={(hs) => {
                    setHeroHotspot(hs);
                    setHeroCamera(hs ? hs.cameraPreset : 'hero');
                  }}
                />

                <div className="absolute bottom-4 left-5 right-5 z-20 flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl glass-panel pointer-events-none">
                  <div>
                    <span className="text-[10px] font-mono-tech text-[#A855F7] font-bold uppercase block">
                      {heroModel.badge}
                    </span>
                    <span className="text-xs sm:text-sm font-display font-bold uppercase text-white">
                      {heroModel.name} • A partir de {formatBRL(heroModel.basePrice)}
                    </span>
                  </div>
                  <span className="hidden sm:inline-block text-[10px] font-mono-tech uppercase text-zinc-400">
                    Arraste 360° • Clique nos Pontos
                  </span>
                </div>
              </motion.div>
            </div>

            {/* 4 Cards HUD de Telemetria */}
            <div className="relative z-10 max-w-[1600px] w-full mx-auto px-4 sm:px-8 md:px-12 mt-10">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {[
                  ['VELOCIDADE FINAL', '88 NÓS', 'Casco Stepped-V Aeroespacial'],
                  ['CONSTRUÇÃO NAVAL', '5052-H34', 'Liga 3.2mm a 5.0mm 100% TIG'],
                  ['PROPULSÃO OFICIAL', 'ATÉ 400 HP', 'Parceria Oficial Mercury Racing'],
                  ['COMPRA IMERSIVA', '100% DIGITAL', 'Configurador 3D + Frete Segurado'],
                ].map(([label, val, sub], idx) => (
                  <motion.div
                    key={label}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.08 }}
                    className="group p-4 sm:p-5 rounded-xl bg-[#09080E]/95 border border-white/10 hover:border-[#8B5CF6]/60 transition-all"
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-mono-tech font-bold uppercase tracking-wider text-zinc-500">
                        {label}
                      </span>
                      <span className="w-1.5 h-1.5 rounded-full bg-[#A855F7] group-hover:scale-150 transition-transform" />
                    </div>
                    <p className="text-2xl sm:text-3xl font-display font-bold text-white">
                      <ScrambleText text={val} />
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-1">{sub}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* 2. FAIXA CINÉTICA DUPLA REATIVA À VELOCIDADE DO SCROLL */}
          <VelocityScrollRibbon />

          {/* 3. FROTA OFICIAL COM CARDS TILT 3D */}
          <section id="modelos" className="relative py-20 md:py-32 bg-[#000000] overflow-hidden">
            <div className="pointer-events-none select-none absolute top-16 left-6 text-[17vw] leading-none font-display font-bold uppercase text-white/[0.02] tracking-tighter">
              FLEET
            </div>

            <div className="relative z-10 max-w-[1600px] mx-auto px-4 sm:px-8 md:px-12">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
                <div>
                  <span className="text-[11px] font-mono-tech font-bold tracking-[0.28em] text-[#A855F7] uppercase">
                    <ScrambleText text="FROTA OFICIAL • CARDS COM FÍSICA 3D & INSPEÇÃO WEBGL" />
                  </span>
                  <SplitKineticHeading
                    text="ENGENHARIA EXTREMA EM CADA CASCO"
                    highlightWords={['EXTREMA', 'CASCO']}
                    className="text-3xl sm:text-5xl md:text-6xl font-display font-bold uppercase tracking-tight mt-2"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {['Todos', 'Lancha Performance', 'Bass Boat', 'Performance', 'Pesca Esportiva'].map(
                    (cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          soundFX.playTick();
                          setFleetFilter(cat);
                        }}
                        className={`px-3.5 py-2 rounded-lg text-[11px] font-mono-tech font-bold uppercase transition-all cursor-pointer ${
                          fleetFilter === cat
                            ? 'bg-furius-brand text-white'
                            : 'bg-[#09080E] text-zinc-400 border border-white/10 hover:text-white'
                        }`}
                      >
                        {cat}
                      </button>
                    )
                  )}
                  <button
                    type="button"
                    onClick={() => setCompareOpen(true)}
                    className="px-3.5 py-2 rounded-lg text-[11px] font-mono-tech font-bold uppercase bg-white/5 text-white border border-white/20 hover:border-[#8B5CF6] hover:bg-[#7C3AED] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Scale size={13} /> Comparar Lado a Lado
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-7">
                {filteredFleet.map((boat, idx) => (
                  <motion.div
                    key={boat.id}
                    initial={{ opacity: 0, y: 28 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.5, delay: idx * 0.07 }}
                  >
                    <TiltCard3D className="rounded-2xl bg-[#09080E] border border-white/10 hover:border-[#8B5CF6]/60 overflow-hidden flex flex-col shadow-2xl">
                      <div
                        onClick={() => setSpecBoat(boat)}
                        className="relative h-64 overflow-hidden cursor-pointer group"
                      >
                        <img
                          src={boat.image}
                          alt={boat.name}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0C] via-[#0A0A0C]/25 to-transparent" />

                        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                          <span className="px-2.5 py-1 rounded bg-[#000000]/90 backdrop-blur-md border border-white/15 text-[10px] font-mono-tech font-bold uppercase text-white">
                            {boat.badge}
                          </span>
                          <span className="px-2.5 py-1 rounded bg-furius-brand text-[10px] font-mono-tech font-bold uppercase text-white">
                            {boat.specs.topSpeed}
                          </span>
                        </div>

                        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                          <span className="text-[10px] font-mono-tech uppercase text-zinc-200">
                            <span className="text-[#A855F7] mr-1">●</span>
                            {boat.stockStatus}
                          </span>
                          <span className="px-2.5 py-1 rounded glass-panel text-[10px] font-mono-tech font-bold uppercase text-white inline-flex items-center gap-1">
                            <Eye size={12} className="text-[#A855F7]" /> Inspecionar 3D
                          </span>
                        </div>
                      </div>

                      <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-xl font-display font-bold uppercase text-white">
                              {boat.name}
                            </h3>
                            <span className="text-base font-mono-tech font-bold text-[#A855F7] shrink-0">
                              {formatBRL(boat.basePrice)}
                            </span>
                          </div>
                          <p className="text-xs font-mono-tech text-zinc-400 mt-1">
                            {boat.specSummary}
                          </p>
                          <p className="text-xs text-zinc-300 font-light leading-relaxed mt-3">
                            {boat.tagline}
                          </p>

                          <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-white/10 text-[10px] font-mono-tech">
                            <div>
                              <div className="flex justify-between text-zinc-400 mb-1">
                                <span>VELOCIDADE</span>
                                <span className="text-white">{boat.telemetry.speed}%</span>
                              </div>
                              <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-[#A855F7]"
                                  style={{ width: `${boat.telemetry.speed}%` }}
                                />
                              </div>
                            </div>
                            <div>
                              <div className="flex justify-between text-zinc-400 mb-1">
                                <span>ESTABILIDADE</span>
                                <span className="text-white">{boat.telemetry.stability}%</span>
                              </div>
                              <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-white"
                                  style={{ width: `${boat.telemetry.stability}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => jumpToConfigurator(boat.id)}
                            className="py-3 px-3 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-xs font-display font-bold uppercase tracking-wider text-white transition-colors cursor-pointer"
                          >
                            Personalizar 3D
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              addToCart({
                                id: `${boat.id}-std`,
                                category: 'Embarcação Pronta Reserva',
                                name: boat.name,
                                price: boat.basePrice,
                                image: boat.image,
                                customDetails: `${boat.specSummary} • Série Oficial`,
                              })
                            }
                            className="py-3 px-3 bg-furius-brand hover:bg-white text-white hover:text-[#000000] text-xs font-display font-bold uppercase tracking-wider clip-chamfer-sm transition-colors cursor-pointer"
                          >
                            Comprar / Reservar
                          </button>
                        </div>
                      </div>
                    </TiltCard3D>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* 4. TOUR DE ENGENHARIA GUIADO POR SCROLL 3D */}
          <ScrollStory3D onJumpToStudio={jumpToConfigurator} />

          {/* 5. CONFIGURADOR 3D COMPLETO */}
          <StudioConfigurator3D
            selectedModelId={configModelId}
            setSelectedModelId={setConfigModelId}
            onAddConfiguredToCart={(item) => addToCart(item, true)}
          />

          {/* 6. VITRINE DE MOTORES MERCURY OFICIAIS */}
          <section className="py-20 md:py-28 bg-[#070709] border-t border-white/10">
            <div className="max-w-[1600px] mx-auto px-4 sm:px-8 md:px-12">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                <div>
                  <span className="text-[11px] font-mono-tech font-bold tracking-[0.28em] text-[#A855F7] uppercase">
                    <ScrambleText text="REVENDA & INTEGRAÇÃO OFICIAL MERCURY MARINE" />
                  </span>
                  <SplitKineticHeading
                    text="MOTORES MERCURY PRO XS & RACING"
                    highlightWords={['MERCURY', 'RACING']}
                    className="text-3xl sm:text-5xl font-display font-bold uppercase tracking-tight mt-2"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setView('store');
                    setStoreTab('motors');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 text-xs font-display font-bold uppercase tracking-widest text-white hover:text-[#A855F7] transition-colors cursor-pointer"
                >
                  Ver Catálogo Completo na Loja <ChevronRight size={16} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {MOTOR_OPTIONS.filter((m) => m.id !== 'none').map((m) => (
                  <TiltCard3D
                    key={m.id}
                    intensity={10}
                    className="rounded-2xl bg-[#09080E] border border-white/10 hover:border-[#8B5CF6]/60 overflow-hidden flex flex-col justify-between"
                  >
                    <div className="relative h-44 bg-[#000000] overflow-hidden border-b border-white/10">
                      <img
                        src="/renders/mercury-racing.jpg"
                        alt={m.name}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded bg-furius-brand text-white text-[10px] font-mono-tech font-bold uppercase">
                        {m.hp}
                      </span>
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                      <div>
                        <span className="text-[11px] font-mono-tech text-zinc-400 block mb-1">
                          {m.cylinders}
                        </span>
                        <h3 className="text-lg font-display font-bold uppercase text-white">
                          {m.name}
                        </h3>
                        <p className="text-xs text-zinc-400 mt-2 leading-relaxed">{m.desc}</p>
                      </div>

                      <div className="pt-4 border-t border-white/10 space-y-3">
                        <div className="flex items-baseline justify-between">
                          <span className="text-[10px] font-mono-tech uppercase text-zinc-500">
                            Pronta Instalação
                          </span>
                          <span className="text-lg font-mono-tech font-bold text-white">
                            {formatBRL(m.price)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            addToCart(
                              {
                                id: `motor-${m.id}`,
                                category: 'Motor de Popa Oficial Mercury',
                                name: m.name,
                                price: m.price,
                                image: '/renders/mercury-racing.jpg',
                                customDetails: `${m.cylinders} • Peso ${m.weight} • Garantia Oficial Mercury`,
                              },
                              false
                            )
                          }
                          className="w-full py-3 rounded-xl bg-white/10 hover:bg-[#7C3AED] text-white text-xs font-display font-bold uppercase tracking-wider transition-colors cursor-pointer"
                        >
                          + Adicionar Motor ao Pedido
                        </button>
                      </div>
                    </div>
                  </TiltCard3D>
                ))}
              </div>
            </div>
          </section>

          {/* 7. FOOTER & TEST-DRIVE */}
          <footer id="contato" className="pt-20 pb-14 bg-[#000000] border-t border-white/10">
            <div className="max-w-[1600px] mx-auto px-4 sm:px-8 md:px-12">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-14 pb-16">
                <div className="space-y-5">
                  <img
                    src="/furius-logo.svg"
                    alt="Furius Barcos"
                    className="h-7 sm:h-8 w-auto object-contain opacity-95"
                  />
                  <span className="text-[11px] font-mono-tech font-bold tracking-[0.3em] uppercase text-[#A855F7] block">
                    ATENDIMENTO DIRETO DO ESTALEIRO
                  </span>
                  <SplitKineticHeading
                    text="AGENDE SEU SEA-TRIAL REAL."
                    highlightWords={['SEA-TRIAL']}
                    className="text-4xl sm:text-5xl md:text-6xl font-display font-bold uppercase leading-[0.95]"
                  />
                  <p className="text-zinc-400 font-light text-sm max-w-md leading-relaxed">
                    Quer sentir a aceleração de uma Makinus 630 ou GT-R 750 pessoalmente na água? Fale direto com nossos engenheiros navais para test-drive, financiamento ou faturamento direto.
                  </p>
                  <div className="pt-2 space-y-1.5 text-xs font-mono-tech text-zinc-400">
                    <p className="text-white font-bold">WWW.FURIUS.COM.BR</p>
                    <p>AV. PERIMETRAL NORTE, Nº 6410 – GRANJA CRUZEIRO DO SUL, GOIÂNIA - GO</p>
                    <p>COMERCIAL@FURIUS.COM.BR</p>
                    <p className="text-zinc-200">
                      <span className="text-[#A855F7] mr-1.5">●</span>EXPEDIÇÃO SEGURADA PARA TODOS OS ESTADOS
                    </p>
                  </div>
                </div>

                <div className="bg-[#09080E] border border-white/15 rounded-2xl p-6 sm:p-8">
                  {contactSent ? (
                    <div className="py-10 text-center space-y-3">
                      <div className="w-12 h-12 rounded-xl bg-[#4A0C6B]/40 text-[#A855F7] flex items-center justify-center mx-auto">
                        <Check size={24} />
                      </div>
                      <h3 className="text-xl font-display font-bold uppercase text-white">
                        SOLICITAÇÃO ENVIADA À ENGENHARIA
                      </h3>
                      <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                        Um especialista técnico da Furius Barcos entrará em contato via WhatsApp em instantes.
                      </p>
                      <button
                        type="button"
                        onClick={() => setContactSent(false)}
                        className="text-xs font-mono-tech text-[#A855F7] underline pt-2"
                      >
                        Enviar nova mensagem
                      </button>
                    </div>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        soundFX.playConfirm();
                        setContactSent(true);
                      }}
                      className="space-y-4"
                    >
                      <h3 className="text-lg font-display font-bold uppercase text-white">
                        Falar com Consultor Técnico Naval
                      </h3>
                      <input
                        type="text"
                        required
                        placeholder="SEU NOME COMPLETO"
                        className="w-full bg-[#000000] border border-white/15 rounded-xl px-4 py-3.5 text-xs font-bold tracking-wider text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8B5CF6]"
                      />
                      <input
                        type="tel"
                        required
                        placeholder="WHATSAPP COM DDD"
                        className="w-full bg-[#000000] border border-white/15 rounded-xl px-4 py-3.5 text-xs font-bold tracking-wider text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8B5CF6]"
                      />
                      <select className="w-full bg-[#000000] border border-white/15 rounded-xl px-4 py-3.5 text-xs font-bold tracking-wider text-zinc-200 focus:outline-none focus:border-[#8B5CF6]">
                        <option>INTERESSE PRINCIPAL: MAKINUS 630 PRO</option>
                        {BOAT_MODELS.map((b) => (
                          <option key={b.id} value={b.name}>
                            EMBARCAÇÃO: {b.name}
                          </option>
                        ))}
                        <option>MOTORES MERCURY PRO XS / RACING</option>
                      </select>
                      <MagneticButton type="submit" variant="primary" className="w-full py-4 text-xs">
                        Solicitar Atendimento Prioritário
                      </MagneticButton>
                    </form>
                  )}
                </div>
              </div>

              <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] font-mono-tech uppercase text-zinc-500">
                <div className="flex items-center gap-3">
                  <img src="/furius-logo.svg" alt="Furius" className="h-4 w-auto opacity-80" />
                  <span>© 2026 FURIUS BARCOS • ENGENHARIA NAVAL BRASILEIRA.</span>
                </div>
                <span>FORMA 3D CAD & WEBGL EDITION</span>
              </div>
            </div>
          </footer>
        </main>
      ) : (
        /* ================================================================== */
        /* VIEW 2: LOJA OFICIAL COMPLETA (BLACK, ZINC, WHITE & RED)           */
        /* ================================================================== */
        <main className="pt-28 pb-24 max-w-[1600px] mx-auto px-4 sm:px-8 md:px-12 space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-white/10 pb-8">
            <div>
              <span className="text-[11px] font-mono-tech font-bold tracking-[0.28em] uppercase text-[#A855F7]">
                FURIUS DIRECT E-COMMERCE • PRONTA ENTREGA & ENCOMENDA
              </span>
              <SplitKineticHeading
                as="h1"
                text="LOJA OFICIAL FURIUS & MERCURY"
                highlightWords={['FURIUS', 'MERCURY']}
                className="text-4xl sm:text-6xl font-display font-bold uppercase tracking-tight mt-2"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                ['all', 'Tudo na Loja'],
                ['boats', 'Barcos & Makinus'],
                ['eva', 'Pisos Náuticos EVA'],
                ['motors', 'Motores Mercury'],
                ['accs', 'Acessórios & Carretas'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    soundFX.playTick();
                    setStoreTab(id);
                  }}
                  className={`px-4 py-2.5 rounded-xl text-xs font-mono-tech font-bold uppercase transition-all cursor-pointer ${
                    storeTab === id
                      ? 'bg-furius-brand text-white'
                      : 'bg-[#09080E] border border-white/15 text-zinc-300 hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {(storeTab === 'all' || storeTab === 'boats') && (
            <section className="space-y-6">
              <h2 className="text-2xl font-display font-bold uppercase text-white flex items-center gap-2.5">
                <Compass size={20} className="text-[#A855F7]" /> Embarcações Furius & Makinus
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {BOAT_MODELS.map((boat) => (
                  <TiltCard3D
                    key={boat.id}
                    className="rounded-2xl bg-[#09080E] border border-white/10 overflow-hidden flex flex-col justify-between"
                  >
                    <div className="relative h-60 overflow-hidden">
                      <img src={boat.image} alt={boat.name} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setSpecBoat(boat)}
                        className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg glass-panel text-[10px] font-mono-tech font-bold uppercase text-white hover:border-[#8B5CF6] cursor-pointer"
                      >
                        Inspecionar em 3D
                      </button>
                    </div>
                    <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] font-mono-tech text-zinc-300 uppercase">
                          <span className="text-[#A855F7] mr-1">●</span>
                          {boat.stockStatus}
                        </span>
                        <div className="flex justify-between items-start gap-2 mt-1">
                          <h3 className="text-lg font-display font-bold uppercase text-white">
                            {boat.name}
                          </h3>
                          <span className="text-base font-mono-tech font-bold text-[#A855F7]">
                            {formatBRL(boat.basePrice)}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400 mt-1">{boat.specSummary}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => jumpToConfigurator(boat.id)}
                          className="py-3 rounded-xl bg-white/5 hover:bg-white/15 border border-white/15 text-xs font-display font-bold uppercase text-white cursor-pointer"
                        >
                          Configurar 3D
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            addToCart({
                              id: `${boat.id}-store`,
                              category: 'Embarcação Oficial',
                              name: boat.name,
                              price: boat.basePrice,
                              image: boat.image,
                              customDetails: boat.specSummary,
                            })
                          }
                          className="py-3 bg-furius-brand hover:bg-white text-white hover:text-[#000000] text-xs font-display font-bold uppercase clip-chamfer-sm transition-colors cursor-pointer"
                        >
                          Reservar Agora
                        </button>
                      </div>
                    </div>
                  </TiltCard3D>
                ))}
              </div>
            </section>
          )}

          {(storeTab === 'all' || storeTab === 'eva') && (
            <StoreEvaKitSection
              onAddKit={(item) => addToCart(item, true)}
              onOpenIn3D={(bId) => jumpToConfigurator(bId)}
            />
          )}

          {(storeTab === 'all' || storeTab === 'motors') && (
            <section className="space-y-6 pt-4">
              <h2 className="text-2xl font-display font-bold uppercase text-white flex items-center gap-2.5">
                <Zap size={20} className="text-[#A855F7]" /> Motores de Popa Mercury Marine
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {MOTOR_OPTIONS.filter((m) => m.id !== 'none').map((m) => (
                  <div
                    key={m.id}
                    className="rounded-2xl bg-[#09080E] border border-white/10 overflow-hidden flex flex-col justify-between"
                  >
                    <div className="relative h-44 bg-[#000000] border-b border-white/10">
                      <img src="/renders/mercury-racing.jpg" alt={m.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                      <div>
                        <span className="px-2.5 py-1 rounded bg-[#4A0C6B]/30 text-[#A855F7] text-[10px] font-mono-tech font-bold uppercase">
                          {m.hp} • {m.cylinders}
                        </span>
                        <h3 className="text-lg font-display font-bold uppercase text-white mt-3">
                          {m.name}
                        </h3>
                        <p className="text-xs text-zinc-400 mt-2 leading-relaxed">{m.desc}</p>
                      </div>
                      <div className="space-y-3 pt-4 border-t border-white/10">
                        <span className="text-xl font-mono-tech font-bold text-white block">
                          {formatBRL(m.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            addToCart({
                              id: `motor-${m.id}`,
                              category: 'Motor Mercury Oficial',
                              name: m.name,
                              price: m.price,
                              image: '/renders/mercury-racing.jpg',
                              customDetails: `${m.cylinders} • Peso ${m.weight}`,
                            })
                          }
                          className="w-full py-3 bg-white text-[#000000] hover:bg-[#7C3AED] hover:text-white text-xs font-display font-bold uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
                        >
                          Comprar Motor
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {(storeTab === 'all' || storeTab === 'accs') && (
            <section className="space-y-6 pt-4">
              <h2 className="text-2xl font-display font-bold uppercase text-white flex items-center gap-2.5">
                <Wrench size={20} className="text-[#A855F7]" /> Equipamentos, Sonares & Carretas
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {ACCESSORIES.map((acc) => (
                  <div
                    key={acc.id}
                    className="p-6 rounded-2xl bg-[#09080E] border border-white/10 flex flex-col justify-between gap-5"
                  >
                    <div>
                      <span className="text-[10px] font-mono-tech font-bold uppercase text-zinc-400">
                        {acc.tag}
                      </span>
                      <h3 className="text-base font-display font-bold uppercase text-white mt-1">
                        {acc.name}
                      </h3>
                      <p className="text-xs text-zinc-400 mt-2 leading-relaxed">{acc.desc}</p>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-white/10">
                      <span className="text-lg font-mono-tech font-bold text-[#A855F7]">
                        {formatBRL(acc.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          addToCart(
                            {
                              id: `acc-${acc.id}`,
                              category: 'Equipamento Oficial Furius',
                              name: acc.name,
                              price: acc.price,
                              image: '/renders/furius-x1.jpg',
                              customDetails: acc.desc,
                            },
                            false
                          )
                        }
                        className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-[#7C3AED] text-white text-xs font-display font-bold uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        + Adicionar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      )}

      {/* BARRA MOBILE INFERIOR */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#09080E]/95 backdrop-blur-xl border-t border-white/15 px-3 py-2 grid grid-cols-4 gap-1.5">
        <button
          type="button"
          onClick={() => {
            setView('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`py-2 rounded-lg flex flex-col items-center gap-0.5 text-[10px] font-mono-tech uppercase ${
            view === 'home' ? 'text-white font-bold' : 'text-zinc-400'
          }`}
        >
          <Compass size={16} />
          <span>3D Home</span>
        </button>
        <button
          type="button"
          onClick={() => navigateSection('configurador')}
          className="py-2 rounded-lg flex flex-col items-center gap-0.5 text-[10px] font-mono-tech uppercase text-zinc-300"
        >
          <Sliders size={16} className="text-[#A855F7]" />
          <span>Estúdio 3D</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setView('store');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`py-2 rounded-lg flex flex-col items-center gap-0.5 text-[10px] font-mono-tech uppercase ${
            view === 'store' ? 'text-[#A855F7] font-bold' : 'text-zinc-300'
          }`}
        >
          <Zap size={16} />
          <span>Loja</span>
        </button>
        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="py-2 rounded-lg bg-furius-brand text-white flex flex-col items-center gap-0.5 text-[10px] font-mono-tech font-bold uppercase"
        >
          <ShoppingBag size={16} />
          <span>Pedido ({cartCount})</span>
        </button>
      </div>

      {/* WhatsApp Flutuante */}
      <a
        href="https://wa.me/5500000000000"
        target="_blank"
        rel="noreferrer"
        aria-label="WhatsApp Engenharia Furius"
        className="hidden md:flex fixed bottom-6 right-6 z-40 w-14 h-14 rounded-2xl bg-furius-brand hover:bg-white text-white hover:text-[#000000] items-center justify-center shadow-2xl shadow-[#7C3AED]/40 transition-all hover:scale-105"
      >
        <MessageCircle size={24} />
      </a>
    </div>
  );
}
