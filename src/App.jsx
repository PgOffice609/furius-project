import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight, Check, Compass, Eye, Layers,
  Menu, Play, Scale, ShoppingBag, Sliders, User,
  Volume2, VolumeX, Waves, Wrench, X, Zap
} from 'lucide-react';

import BoatScene3D from './components/BoatScene3D';
import FuriusImmersiveIntro from './components/FuriusImmersiveIntro';
import TiltCard3D from './components/TiltCard3D';
import ScrollStory3D from './components/ScrollStory3D';
import StudioConfigurator3D, { EvaLiveSwatch } from './components/StudioConfigurator3D';
import CheckoutDrawer from './components/CheckoutDrawer';
import { CompareModal, SpecModal3D } from './components/SpecAndCompareModals';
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
// MODAL VIP OWNERS CLUB (Formulário Acessível 48px c/ Labels Visíveis - taste-skill)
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
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="vip-modal-title"
      className="fixed inset-0 z-[98] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div className="bg-[#09080E] border border-white/15 rounded-[20px] w-full max-w-md p-6 sm:p-8 space-y-6 relative shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar janela VIP"
          className="absolute top-4 right-4 w-11 h-11 rounded-lg flex items-center justify-center text-zinc-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
        >
          <X size={20} />
        </button>

        <div>
          <img
            src="/furius-logo.svg"
            alt="Furius Barcos"
            className="h-5 w-auto object-contain mb-3"
          />
          <span className="text-[13px] font-medium text-[#A855F7] block">
            Furius Owners Club
          </span>
          <h2
            id="vip-modal-title"
            className="text-2xl sm:text-3xl font-display font-bold mt-1 text-white"
          >
            Acesso direto de fábrica
          </h2>
          <p className="text-[15px] text-zinc-300 mt-2 leading-relaxed">
            Salve configurações 3D, preencha seus dados automaticamente no pedido e tenha prioridade nos lotes Makinus e GT-R.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="vip-name" className="ts-label">
              Nome completo
            </label>
            <input
              id="vip-name"
              type="text"
              name="name"
              autoComplete="name"
              required
              placeholder="Ex.: Pedro Gabriel"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="ts-field"
            />
          </div>

          <div>
            <label htmlFor="vip-email" className="ts-label">
              E-mail para propostas
            </label>
            <input
              id="vip-email"
              type="email"
              name="email"
              autoComplete="email"
              required
              placeholder="voce@empresa.com.br"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="ts-field"
            />
          </div>

          <div>
            <label htmlFor="vip-city" className="ts-label">
              Cidade e UF (opcional)
            </label>
            <input
              id="vip-city"
              type="text"
              name="address-level2"
              autoComplete="address-level2"
              placeholder="Goiânia - GO"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="ts-field"
            />
          </div>

          <button type="submit" className="ts-btn ts-btn--primary w-full">
            <span>Ativar credencial VIP</span>
            <ArrowRight size={16} className="m-arrow" />
          </button>
        </form>
      </div>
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
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-white flex items-center gap-2.5">
          <Layers size={22} className="text-[#A855F7]" /> Kits de piso náutico EVA 8mm CNC sob medida
        </h2>
        <button
          type="button"
          onClick={() => onOpenIn3D(boatId)}
          className="inline-flex items-center gap-1.5 min-h-[44px] text-[14px] font-semibold text-[#A855F7] hover:text-white transition-colors cursor-pointer"
        >
          <span>Visualizar no barco 3D</span>
          <ArrowRight size={15} className="m-arrow" />
        </button>
      </div>

      <div className="ts-card p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-4 space-y-4">
          <EvaLiveSwatch
            baseHex={baseHex}
            lineHex={lineHex}
            patternId={evaCfg.patternId}
            className="w-full h-56"
          />
          <div className="p-5 rounded-xl bg-[#000000] border border-white/10 space-y-2.5">
            <span className="text-[13px] text-[#A855F7] font-medium block">
              Especificação do gabarito CNC
            </span>
            <p className="text-[15px] text-zinc-200 leading-relaxed">{kitDesc}</p>
            <div className="pt-3 border-t border-white/10 flex items-baseline justify-between">
              <span className="text-[13px] text-zinc-400">
                Kit completo ({targetBoat.name.replace('FURIUS ', '')})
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
            className="ts-btn ts-btn--primary w-full"
          >
            <span>Adicionar kit EVA ao pedido</span>
            <ArrowRight size={16} className="m-arrow" />
          </button>
        </div>

        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="store-eva-boat" className="ts-label">
                Embarcação destino (gabarito CNC oficial)
              </label>
              <select
                id="store-eva-boat"
                value={boatId}
                onChange={(e) => setBoatId(e.target.value)}
                className="ts-field"
              >
                {BOAT_MODELS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.specs.length})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="ts-label">Modalidade de revestimento</span>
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
                  className={`min-h-[48px] px-3 rounded-xl border text-[14px] font-semibold transition-colors cursor-pointer ${
                    evaCfg.mode === 'surfaces'
                      ? 'bg-furius-brand text-white border-[#8B5CF6]'
                      : 'bg-[#000000] text-zinc-300 border-white/15'
                  }`}
                >
                  Por superfícies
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
                  className={`min-h-[48px] px-3 rounded-xl border text-[14px] font-semibold transition-colors cursor-pointer ${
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
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {EVA_SURFACE_ZONES.map((z) => {
                const active = evaCfg.zones.includes(z.id);
                return (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => toggleZone(z.id)}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#4A0C6B]/40 border-[#A855F7] text-white'
                        : 'bg-[#000000] border-white/10 text-zinc-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[15px] font-display font-bold">{z.name}</span>
                      {active && <Check size={15} className="text-[#A855F7]" />}
                    </div>
                    <span className="text-[13px] font-mono-tech text-zinc-300 block mt-0.5">
                      {formatBRL(z.price)}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-[#4A0C6B]/20 border border-[#8B5CF6]/40 text-[15px] text-zinc-200 leading-relaxed">
              <strong className="text-white font-semibold">Envelopado total 90°:</strong> inclui pisos integrais de proa, cockpit e popa, tampas CNC, paredes laterais internas, junção contínua de 90° parede com piso e bordas ({formatBRL(14800)}).
            </div>
          )}

          <div className="space-y-2">
            <span className="ts-label">Layout das linhas fresadas CNC</span>
            <div className="flex flex-wrap gap-2">
              {EVA_LINE_PATTERNS.map((pat) => (
                <button
                  key={pat.id}
                  type="button"
                  onClick={() => {
                    soundFX.playTick();
                    setEvaCfg((p) => ({ ...p, patternId: pat.id }));
                  }}
                  className={`min-h-[44px] px-4 py-2 rounded-xl text-[14px] font-medium border transition-colors cursor-pointer ${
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
            <span className="ts-label">Dupla de cores (camada superior + linha CNC)</span>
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
                    className={`min-h-[48px] p-2.5 rounded-xl border text-left transition-colors flex items-center gap-2.5 cursor-pointer ${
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
                    <span className="text-[13px] font-medium text-white leading-tight line-clamp-2">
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
// APLICAÇÃO PRINCIPAL FURIUS BARCOS — SISTEMA TASTE-SKILL 2.5 + PALETA OFICIAL
// ============================================================================
export default function App() {
  const [booting, setBooting] = useState(true);
  const [view, setView] = useState('home');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [soundOn, setSoundOn] = useState(false);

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
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setBooting(false);
        setSpecBoat(null);
        setCompareOpen(false);
        setVipModalOpen(false);
        setIsCartOpen(false);
        setMobileMenu(false);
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
    }, 60);
  };

  const jumpToConfigurator = (modelId) => {
    setConfigModelId(modelId);
    navigateSection('configurador');
  };

  const heroModel = BOAT_MODELS.find((b) => b.id === heroModelId) || BOAT_MODELS[0];
  const heroColor =
    HULL_COLORS.find((c) => c.id === heroModel.hullProfile.defaultColor) || HULL_COLORS[0];
  const heroMotor =
    MOTOR_OPTIONS.find((m) => m.id === heroModel.hullProfile.defaultMotor) || MOTOR_OPTIONS[2];

  const filteredFleet =
    fleetFilter === 'Todos'
      ? BOAT_MODELS
      : BOAT_MODELS.filter((b) => b.category === fleetFilter);

  const cartCount = cart.reduce((a, b) => a + b.qty, 0);

  return (
    <div className="min-h-screen bg-[#000000] text-[#F6F6F9] relative pb-16 md:pb-0">
      <AnimatePresence>
        {booting && <FuriusImmersiveIntro onDone={() => setBooting(false)} />}
      </AnimatePresence>

      {/* Toast de Confirmação */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-20 md:bottom-8 left-1/2 -translate-x-1/2 z-[90] glass-panel-violet px-5 py-3.5 rounded-xl flex items-center gap-3 shadow-2xl"
          >
            <Check size={16} className="text-[#A855F7] shrink-0" />
            <span className="text-[14px] font-medium text-white">{toastMsg}</span>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="text-[13px] font-semibold text-[#A855F7] underline ml-2 cursor-pointer"
            >
              Ver pedido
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
      {/* SKIP-LINK ACESSÍVEL + HEADER FIXO OPACO 72PX COM SUBLINHADO DESENHADO */}
      {/* ==================================================================== */}
      <a href="#top" className="skip-link">
        Pular para o conteúdo
      </a>

      <header className="fixed top-0 left-0 w-full h-[60px] sm:h-[72px] z-50 bg-[#000000] border-b border-white/12">
        <div className="ts-wrap h-full flex items-center justify-between gap-2 sm:gap-4">
          <button
            type="button"
            onClick={() => {
              soundFX.playTick();
              setView('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-3 text-left min-h-[44px] cursor-pointer shrink-0"
          >
            <img
              src="/furius-logo.svg"
              alt="Furius Barcos"
              className="h-5 sm:h-7 w-auto object-contain"
            />
          </button>

          <nav
            aria-label="Navegação principal"
            className="hidden lg:flex items-center gap-7"
          >
            <button
              type="button"
              aria-current={view === 'home' ? 'page' : undefined}
              onClick={() => {
                setView('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="ts-nav-link"
            >
              Showroom 3D
            </button>
            <button
              type="button"
              onClick={() => navigateSection('modelos')}
              className="ts-nav-link"
            >
              Frota
            </button>
            <button
              type="button"
              onClick={() => navigateSection('engenharia-3d')}
              className="ts-nav-link"
            >
              Engenharia
            </button>
            <button
              type="button"
              onClick={() => navigateSection('configurador')}
              className="ts-nav-link"
            >
              Estúdio 360°
            </button>
            <button
              type="button"
              onClick={() => navigateSection('propulsao')}
              className="ts-nav-link"
            >
              Mercury
            </button>
            <button
              type="button"
              aria-current={view === 'store' ? 'page' : undefined}
              onClick={() => {
                soundFX.playTick();
                setView('store');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="ts-nav-link"
            >
              <span>Loja</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#A855F7]" />
            </button>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                soundFX.playWhoosh();
                setBooting(true);
              }}
              aria-label="Rever introdução imersiva"
              title="Rever introdução imersiva Furius"
              className="w-11 h-11 rounded-[10px] border bg-white/[0.04] border-white/12 text-zinc-300 hover:text-white hover:border-[#8B5CF6] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Play size={15} />
            </button>

            <button
              type="button"
              onClick={() => setSoundOn(soundFX.toggle())}
              aria-pressed={soundOn}
              aria-label={soundOn ? 'Desativar som da interface' : 'Ativar som da interface'}
              title={soundOn ? 'Som ativado' : 'Ativar áudio de telemetria'}
              className={`hidden sm:flex w-11 h-11 rounded-[10px] border items-center justify-center transition-colors cursor-pointer ${
                soundOn
                  ? 'bg-[#4A0C6B]/45 border-[#8B5CF6] text-white'
                  : 'bg-white/[0.04] border-white/12 text-zinc-300 hover:text-white'
              }`}
            >
              {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
            </button>

            <button
              type="button"
              onClick={() => {
                soundFX.playTick();
                setCompareOpen(true);
              }}
              className="hidden xl:inline-flex ts-btn ts-btn--secondary px-3.5 text-[14px]"
            >
              <Scale size={15} />
              <span>Comparar</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundFX.playTick();
                setVipModalOpen(true);
              }}
              className="hidden sm:inline-flex ts-btn ts-btn--secondary px-3.5 text-[14px]"
            >
              <User size={15} className="text-[#A855F7]" />
              <span>{user ? user.name.split(' ')[0] : 'VIP'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundFX.playTick();
                setIsCartOpen(true);
              }}
              className="ts-btn ts-btn--primary px-3 sm:px-4 text-[14px]"
            >
              <ShoppingBag size={15} />
              <span className="hidden sm:inline">Pedido</span>
              <span className="px-1.5 py-0.5 rounded bg-black/40 font-mono-tech text-[13px]">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenu((v) => !v)}
              aria-expanded={mobileMenu}
              aria-label={mobileMenu ? 'Fechar menu' : 'Abrir menu'}
              className="lg:hidden w-11 h-11 rounded-[10px] bg-white/[0.04] border border-white/15 flex items-center justify-center text-white cursor-pointer"
            >
              {mobileMenu ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Full-Screen Sheet Menu Mobile/Tablet (taste-skill 56px rows) */}
        <AnimatePresence>
          {mobileMenu && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="lg:hidden fixed inset-x-0 top-[60px] sm:top-[72px] bottom-0 bg-[#000000] border-t border-white/12 px-6 py-6 flex flex-col justify-between overflow-y-auto"
            >
              <div className="divide-y divide-white/10">
                {[
                  ['Showroom 3D', () => { setView('home'); setMobileMenu(false); window.scrollTo(0, 0); }],
                  ['Frota Furius & Makinus', () => navigateSection('modelos')],
                  ['Engenharia & Raio-X TIG', () => navigateSection('engenharia-3d')],
                  ['Estúdio Configurador 3D', () => navigateSection('configurador')],
                  ['Motores Mercury Racing', () => navigateSection('propulsao')],
                  ['Loja Oficial & Kits EVA', () => { setView('store'); setMobileMenu(false); window.scrollTo(0, 0); }],
                  ['Agendar Sea-Trial', () => navigateSection('contato')],
                ].map(([label, fn]) => (
                  <button
                    key={label}
                    type="button"
                    onClick={fn}
                    className="w-full h-14 flex items-center justify-between text-left text-[17px] font-medium text-zinc-100 hover:text-[#A855F7] cursor-pointer"
                  >
                    <span>{label}</span>
                    <ArrowRight size={17} className="text-zinc-500" />
                  </button>
                ))}
              </div>

              <div className="pt-6 border-t border-white/10 space-y-3">
                <button
                  type="button"
                  onClick={() => setSoundOn(soundFX.toggle())}
                  aria-pressed={soundOn}
                  className="ts-btn ts-btn--secondary w-full"
                >
                  {soundOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
                  <span>{soundOn ? 'Som da interface ativado' : 'Ativar som da interface'}</span>
                </button>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setCompareOpen(true);
                      setMobileMenu(false);
                    }}
                    className="ts-btn ts-btn--secondary w-full"
                  >
                    Comparar barcos
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setVipModalOpen(true);
                      setMobileMenu(false);
                    }}
                    className="ts-btn ts-btn--primary w-full"
                  >
                    {user ? user.name.split(' ')[0] : 'Acesso VIP'}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ==================================================================== */}
      {/* VIEW 1: SHOWROOM PRINCIPAL 3D (ARQUITETURA TASTE-SKILL)              */}
      {/* ==================================================================== */}
      {view === 'home' ? (
        <main id="top">
          {/* 1. PRIMEIRA TELA: HERO 100SVH COM ENTRADA ÚNICA (data-enter) */}
          <section
            data-enter
            aria-labelledby="hero-h"
            className="relative min-h-[100svh] pt-[92px] sm:pt-[108px] pb-10 sm:pb-12 flex flex-col justify-between overflow-hidden bg-[#000000] bg-radial-glow"
          >
            <div className="ts-wrap grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center my-auto">
              {/* Coluna Esquerda: Proposta Direta + Fato Concreto + 2 Ações */}
              <div className="lg:col-span-5 space-y-6">
                <p className="text-[14px] font-medium text-[#A855F7]">
                  Estaleiro Furius Barcos • Goiânia, Brasil • Liga naval 5052-H34
                </p>

                <h1
                  id="hero-h"
                  className="text-4xl sm:text-5xl xl:text-[58px] font-display font-bold tracking-tight leading-[1.02] text-white"
                >
                  <span className="ts-enter-line">
                    <span>Lanchas e bass boats</span>
                  </span>
                  <span className="ts-enter-line ts-enter-line--2">
                    <span>
                      em alumínio <span className="text-[#A855F7]">soldado em TIG.</span>
                    </span>
                  </span>
                </h1>

                <p className="ts-enter-sub text-[16px] sm:text-[17px] text-[#D8D8E0] leading-[1.62] max-w-[54ch]">
                  Cinco cascos Stepped-V de 5,70&nbsp;m a 7,50&nbsp;m projetados para até 88&nbsp;nós, com pisos náuticos em EVA CNC, carreta rodoviária esportiva e motores Mercury Racing inspecionáveis em 3D.
                </p>

                <div className="ts-enter-sub space-y-2.5">
                  <span className="text-[13px] font-medium text-[#9E9EA8] block">
                    Modelo ativo no palco 3D:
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
                            setHeroCamera(heroEnvMode === 'showroom' ? 'trailer' : 'hero');
                          }}
                          className={`min-h-[44px] px-3.5 py-2 rounded-xl text-[13px] font-semibold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-furius-brand text-white border-[#8B5CF6]'
                              : 'bg-[#09080E] text-zinc-300 border-white/15 hover:border-white/40 hover:text-white'
                          }`}
                        >
                          {b.name.replace('FURIUS ', '')}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="ts-enter-actions pt-1 flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => jumpToConfigurator(heroModel.id)}
                    className="ts-btn ts-btn--primary"
                  >
                    <span>Configurar barco em 3D</span>
                    <ArrowRight size={17} className="m-arrow" />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playTick();
                      setView('store');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="ts-btn ts-btn--secondary"
                  >
                    <span>Ver loja e motores</span>
                  </button>
                </div>
              </div>

              {/* Coluna Direita: Palco 3D Interativo */}
              <div className="ts-enter-stage lg:col-span-7 relative h-[360px] sm:h-[460px] lg:h-[520px] rounded-[20px] border border-white/15 bg-[#09080E] overflow-hidden shadow-[0_24px_80px_rgba(0,0,0,0.85)]">
                <div className="absolute top-4 left-4 z-20 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playWhoosh();
                      setHeroEnvMode('ocean');
                      setHeroCamera('hero');
                    }}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      heroEnvMode === 'ocean'
                        ? 'bg-white text-[#000000] font-semibold'
                        : 'glass-panel text-zinc-200 hover:text-white'
                    }`}
                  >
                    <Waves size={14} /> Mar aberto
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playWhoosh();
                      setHeroEnvMode('showroom');
                      setHeroCamera('trailer');
                    }}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      heroEnvMode === 'showroom'
                        ? 'bg-furius-brand text-white font-semibold'
                        : 'glass-panel text-zinc-200 hover:text-white'
                    }`}
                  >
                    <Compass size={14} /> Showroom & carreta
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      soundFX.playWhoosh();
                      setHeroEnvMode('xray');
                      setHeroCamera('xray');
                    }}
                    className={`min-h-[38px] px-3.5 py-1.5 rounded-lg text-[13px] font-medium inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                      heroEnvMode === 'xray'
                        ? 'bg-furius-brand text-white font-semibold'
                        : 'glass-panel text-zinc-200 hover:text-white'
                    }`}
                  >
                    <Layers size={14} /> Raio-X TIG
                  </button>
                </div>

                {heroHotspot && (
                  <div className="absolute top-16 left-4 right-4 sm:right-auto sm:max-w-xs z-30 glass-panel-violet p-4 rounded-xl">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-[13px] font-mono-tech font-semibold text-[#A855F7]">
                        Detalhe técnico #{heroHotspot.code}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setHeroHotspot(null);
                          setHeroCamera(heroEnvMode === 'showroom' ? 'trailer' : 'hero');
                        }}
                        className="text-[13px] text-zinc-300 hover:text-white cursor-pointer"
                      >
                        Fechar
                      </button>
                    </div>
                    <p className="text-[15px] font-display font-bold text-white">
                      {heroHotspot.title}
                    </p>
                    <p className="text-[14px] text-zinc-200 mt-1 leading-relaxed">
                      {heroHotspot.detail}
                    </p>
                  </div>
                )}

                <BoatScene3D
                  model={heroModel}
                  hullColor={heroColor}
                  motor={heroMotor}
                  selectedAccs={['sonar', 'led', 'trolling', 'trailer']}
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

                <div className="absolute bottom-4 left-4 right-4 z-20 flex items-center justify-between gap-3 px-4 py-3 rounded-xl glass-panel pointer-events-none">
                  <div>
                    <span className="text-[13px] text-[#A855F7] font-medium block">
                      {heroModel.badge}
                    </span>
                    <span className="text-[15px] font-display font-bold text-white">
                      {heroModel.name} • a partir de {formatBRL(heroModel.basePrice)}
                    </span>
                  </div>
                  <span className="hidden sm:inline-block text-[13px] text-zinc-300">
                    Arraste em 360° ou toque nos pontos
                  </span>
                </div>
              </div>
            </div>

            {/* Faixa Docked de 4 Fatos Técnicos (taste-skill Hero Docked Facts Strip) */}
            <div className="ts-wrap mt-8 pt-6 border-t border-white/12">
              <dl className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                  ['Velocidade máxima', '88\u00A0nós', 'Casco Stepped-V no flagship GT-R 750'],
                  ['Construção estrutural', '5052-H34', 'Chapas navais de 3,5\u00A0mm a 5,0\u00A0mm em TIG'],
                  ['Motorização homologada', '115 a 400\u00A0HP', 'Integração oficial Mercury Pro XS e Racing'],
                  ['Acabamento interno', 'EVA 8\u00A0mm CNC', 'Superfícies modulares ou envelopamento 90°'],
                ].map(([label, val, sub]) => (
                  <div key={label} className="space-y-1">
                    <dt className="text-[13px] font-medium text-[#9E9EA8]">{label}</dt>
                    <dd className="text-2xl sm:text-[28px] font-display font-bold text-white tracking-tight">
                      {val}
                    </dd>
                    <p className="text-[13px] text-zinc-400">{sub}</p>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          {/* 2. FROTA OFICIAL FURIUS (Equal Edges, 2px Lift, 1.03 Photo Zoom, Zero Scroll Fade) */}
          <section id="modelos" className="relative py-20 md:py-28 bg-[#000000] border-t border-white/10">
            <div className="ts-wrap">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
                <div className="max-w-3xl space-y-2">
                  <span className="text-[13px] font-medium text-[#A855F7] block">
                    Frota oficial Furius Barcos
                  </span>
                  <h2 className="text-3xl sm:text-4xl xl:text-[44px] font-display font-bold tracking-tight leading-[1.08] text-white">
                    Cinco cascos para pesca e performance.{' '}
                    <span className="text-[#9E9EA8] font-normal">
                      Inspecione tampas, bases de 3/4&quot; e blueprint CAD em cada modelo.
                    </span>
                  </h2>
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
                        className={`min-h-[44px] px-4 py-2 rounded-xl text-[13px] font-medium transition-colors cursor-pointer ${
                          fleetFilter === cat
                            ? 'bg-furius-brand text-white font-semibold'
                            : 'bg-[#09080E] text-zinc-300 border border-white/12 hover:text-white'
                        }`}
                      >
                        {cat}
                      </button>
                    )
                  )}
                  <button
                    type="button"
                    onClick={() => setCompareOpen(true)}
                    className="ts-btn ts-btn--secondary !text-[13px] !px-4"
                  >
                    <Scale size={14} />
                    <span>Comparar modelos</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredFleet.map((boat) => (
                  <TiltCard3D key={boat.id} className="overflow-hidden flex flex-col">
                    <div
                      onClick={() => setSpecBoat(boat)}
                      className="ts-zoom relative h-64 overflow-hidden cursor-pointer bg-[#050508]"
                    >
                      <img
                        src={boat.image}
                        alt={boat.name}
                        className="ts-zoom-img w-full h-full object-cover"
                      />

                      <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                        <span className="px-3 py-1 rounded-lg bg-[#000000]/88 border border-white/15 text-[13px] font-medium text-white">
                          {boat.category}
                        </span>
                        <span className="px-3 py-1 rounded-lg bg-furius-brand text-[13px] font-mono-tech font-semibold text-white">
                          {boat.specs.topSpeed}
                        </span>
                      </div>

                      <div className="absolute bottom-3.5 right-3.5">
                        <span className="px-3 py-1.5 rounded-lg glass-panel text-[13px] font-medium text-white inline-flex items-center gap-1.5">
                          <Eye size={14} className="text-[#A855F7]" /> Inspecionar 3D e CAD
                        </span>
                      </div>
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between gap-6">
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="text-xl font-display font-bold text-white">
                            {boat.name}
                          </h3>
                          <span className="text-[17px] font-mono-tech font-bold text-[#A855F7] shrink-0">
                            {formatBRL(boat.basePrice)}
                          </span>
                        </div>
                        <p className="text-[14px] font-mono-tech text-zinc-400 mt-1">
                          {boat.specSummary}
                        </p>
                        <p className="text-[15px] text-zinc-300 leading-relaxed mt-3">
                          {boat.tagline}
                        </p>

                        <dl className="grid grid-cols-3 gap-3 mt-5 pt-4 border-t border-white/10 text-[13px]">
                          <div>
                            <dt className="text-zinc-500">Boca</dt>
                            <dd className="text-white font-medium mt-0.5">{boat.specs.beam}</dd>
                          </div>
                          <div>
                            <dt className="text-zinc-500">Tanque</dt>
                            <dd className="text-white font-medium mt-0.5">
                              {boat.specs.fuelCapacity}
                            </dd>
                          </div>
                          <div>
                            <dt className="text-zinc-500">Lotação</dt>
                            <dd className="text-white font-medium mt-0.5">
                              {boat.specs.passengers}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => jumpToConfigurator(boat.id)}
                          className="ts-btn ts-btn--secondary !px-3 !text-[14px]"
                        >
                          Configurar 3D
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
                          className="ts-btn ts-btn--primary !px-3 !text-[14px]"
                        >
                          <span>Reservar</span>
                          <ArrowRight size={15} className="m-arrow" />
                        </button>
                      </div>
                    </div>
                  </TiltCard3D>
                ))}
              </div>
            </div>
          </section>

          {/* 3. MOMENTO STICKY DE ENGENHARIA (Dealt Sticky Moment) */}
          <ScrollStory3D onJumpToStudio={jumpToConfigurator} />

          {/* 4. CONFIGURADOR 3D COMPLETO */}
          <StudioConfigurator3D
            selectedModelId={configModelId}
            setSelectedModelId={setConfigModelId}
            onAddConfiguredToCart={(item) => addToCart(item, true)}
          />

          {/* 5. PROPULSÃO MERCURY MARINE (Split Editorial + .ts-rows — Zero Imagens Repetidas!) */}
          <section id="propulsao" className="py-20 md:py-28 bg-[#09080E] border-t border-white/10">
            <div className="ts-wrap">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
                <div className="max-w-3xl space-y-2">
                  <span className="text-[13px] font-medium text-[#A855F7] block">
                    Integração oficial Mercury Marine
                  </span>
                  <h2 className="text-3xl sm:text-4xl xl:text-[44px] font-display font-bold tracking-tight leading-[1.08] text-white">
                    Propulsão Pro XS e Racing de fábrica.{' '}
                    <span className="text-[#9E9EA8] font-normal">
                      Montagem com Jack Plate hidráulico, direção e rabeta Sport Master.
                    </span>
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setView('store');
                    setStoreTab('motors');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="ts-btn ts-btn--secondary shrink-0"
                >
                  <span>Abrir catálogo na loja</span>
                  <ArrowRight size={16} className="m-arrow" />
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
                {/* Único Quadro Visual de Estúdio (sem repetição e sem legenda sob imagem) */}
                <div className="lg:col-span-5 rounded-[20px] overflow-hidden border border-white/12 bg-[#000000] min-h-[320px]">
                  <img
                    src="/renders/mercury-racing.jpg"
                    alt="Motor de popa Mercury Racing com rabeta Sport Master em inox"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Tabela Arquitetônica .ts-rows dos 4 Motores Homologados */}
                <div className="lg:col-span-7 flex flex-col justify-between">
                  <div>
                    {MOTOR_OPTIONS.filter((m) => m.id !== 'none').map((m) => (
                      <div
                        key={m.id}
                        className="ts-row py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="space-y-1 max-w-xl">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <span className="px-2.5 py-0.5 rounded-md bg-[#4A0C6B]/45 border border-[#8B5CF6]/40 font-mono-tech text-[13px] font-semibold text-white">
                              {m.hp}
                            </span>
                            <h3 className="text-lg sm:text-xl font-display font-bold text-white">
                              {m.name}
                            </h3>
                          </div>
                          <p className="text-[15px] text-zinc-300 leading-relaxed">{m.desc}</p>
                          <p className="text-[13px] font-mono-tech text-zinc-400">
                            {m.cylinders} • Peso seco {m.weight}
                          </p>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
                          <span className="text-xl font-mono-tech font-bold text-white">
                            {formatBRL(m.price)}
                          </span>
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
                            className="ts-btn ts-btn--secondary !min-h-[42px] !py-2 !px-4 !text-[14px]"
                          >
                            Adicionar motor
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 6. FECHAMENTO & DIRETÓRIO DO ESTALEIRO (footer.closing unificado - taste-skill) */}
          <footer id="contato" className="pt-20 pb-14 bg-[#000000] border-t border-white/10">
            <div className="ts-wrap space-y-16">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                <div className="lg:col-span-6 space-y-5">
                  <img
                    src="/furius-logo.svg"
                    alt="Furius Barcos"
                    className="h-7 sm:h-8 w-auto object-contain"
                  />
                  <span className="text-[13px] font-medium text-[#A855F7] block">
                    Atendimento direto do estaleiro
                  </span>
                  <h2 className="text-3xl sm:text-5xl font-display font-bold tracking-tight leading-[1.06] text-white">
                    Agende seu sea-trial na água.{' '}
                    <span className="text-[#9E9EA8] font-normal">
                      Fale direto com a engenharia em Goiânia.
                    </span>
                  </h2>
                  <p className="text-[#D8D8E0] text-[16px] max-w-lg leading-relaxed">
                    Teste a aceleração de uma Makinus 630, Brabus 600 ou GT-R 750 pessoalmente, solicite simulação de financiamento ou configure o frete segurado até sua marina.
                  </p>

                  <dl className="pt-3 space-y-2.5 text-[15px] text-zinc-300">
                    <div>
                      <dt className="text-[13px] text-zinc-500">Estaleiro e showroom</dt>
                      <dd className="text-white font-medium">
                        Av. Perimetral Norte, Granja Cruzeiro do Sul — Goiânia, GO
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[13px] text-zinc-500">Canal técnico comercial</dt>
                      <dd className="text-white font-medium">
                        www.furius.com.br • Expedição segurada para todos os estados
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="lg:col-span-6 ts-card p-6 sm:p-8">
                  {contactSent ? (
                    <div className="py-10 text-center space-y-3">
                      <div className="w-12 h-12 rounded-xl bg-[#4A0C6B]/40 text-[#A855F7] flex items-center justify-center mx-auto">
                        <Check size={24} />
                      </div>
                      <h3 className="text-xl font-display font-bold text-white">
                        Solicitação enviada à engenharia
                      </h3>
                      <p className="text-[15px] text-zinc-300 max-w-sm mx-auto">
                        Um consultor técnico da Furius Barcos responderá com a ficha da embarcação selecionada.
                      </p>
                      <button
                        type="button"
                        onClick={() => setContactSent(false)}
                        className="ts-btn ts-btn--secondary mt-2"
                      >
                        Enviar nova solicitação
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
                      <h3 className="text-xl font-display font-bold text-white">
                        Solicitar proposta ou test-drive
                      </h3>

                      <div>
                        <label htmlFor="contact-name" className="ts-label">
                          Nome completo
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          name="name"
                          autoComplete="name"
                          required
                          placeholder="Seu nome"
                          className="ts-field"
                        />
                      </div>

                      <div>
                        <label htmlFor="contact-phone" className="ts-label">
                          WhatsApp ou telefone com DDD
                        </label>
                        <input
                          id="contact-phone"
                          type="tel"
                          name="tel"
                          autoComplete="tel"
                          required
                          placeholder="(62) 99999-0000"
                          className="ts-field"
                        />
                      </div>

                      <div>
                        <label htmlFor="contact-interest" className="ts-label">
                          Embarcação ou conjunto de interesse
                        </label>
                        <select id="contact-interest" name="interest" className="ts-field">
                          {BOAT_MODELS.map((b) => (
                            <option key={b.id} value={b.name}>
                              {b.name} ({b.specs.length})
                            </option>
                          ))}
                          <option value="Motores Mercury">
                            Motores Mercury Pro XS / Racing
                          </option>
                          <option value="Kit EVA + Carreta Furius">
                            Kit Piso EVA CNC + Carreta Furius Tandem Sport
                          </option>
                        </select>
                      </div>

                      <button type="submit" className="ts-btn ts-btn--primary w-full">
                        <span>Solicitar atendimento técnico</span>
                        <ArrowRight size={17} className="m-arrow" />
                      </button>
                    </form>
                  )}
                </div>
              </div>

              <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4 text-[13px] text-zinc-400">
                <div className="flex items-center gap-3">
                  <img src="/furius-logo.svg" alt="Furius Barcos" className="h-4 w-auto opacity-85" />
                  <span>© 2026 Furius Barcos • Engenharia Naval Brasileira.</span>
                </div>
                <span>Modelagem CAD B-Rep Forma 3D • Sistema WebGL</span>
              </div>
            </div>
          </footer>
        </main>
      ) : (
        /* ================================================================== */
        /* VIEW 2: LOJA OFICIAL COMPLETA FURIUS & MERCURY                     */
        /* ================================================================== */
        <main id="top" className="pt-[96px] sm:pt-[112px] pb-24 ts-wrap space-y-12">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-white/10 pb-8">
            <div className="space-y-2">
              <span className="text-[13px] font-medium text-[#A855F7] block">
                Comercial direto de fábrica • Pronta reserva e encomenda
              </span>
              <h1 className="text-3xl sm:text-5xl font-display font-bold tracking-tight text-white">
                Loja oficial Furius &amp; Mercury
              </h1>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                ['all', 'Tudo na loja'],
                ['boats', 'Barcos & Makinus'],
                ['eva', 'Pisos EVA CNC'],
                ['motors', 'Motores Mercury'],
                ['accs', 'Equipamentos & carretas'],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    soundFX.playTick();
                    setStoreTab(id);
                  }}
                  className={`min-h-[44px] px-4 py-2.5 rounded-xl text-[14px] font-medium transition-colors cursor-pointer ${
                    storeTab === id
                      ? 'bg-furius-brand text-white font-semibold'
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
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-white flex items-center gap-2.5">
                <Compass size={22} className="text-[#A855F7]" /> Embarcações Furius &amp; Makinus
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {BOAT_MODELS.map((boat) => (
                  <TiltCard3D
                    key={boat.id}
                    className="overflow-hidden flex flex-col justify-between"
                  >
                    <div
                      onClick={() => setSpecBoat(boat)}
                      className="ts-zoom relative h-60 overflow-hidden cursor-pointer"
                    >
                      <img
                        src={boat.image}
                        alt={boat.name}
                        className="ts-zoom-img w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSpecBoat(boat);
                        }}
                        className="absolute bottom-3 right-3 px-3.5 py-2 rounded-lg glass-panel text-[13px] font-medium text-white hover:border-[#8B5CF6] cursor-pointer"
                      >
                        Inspecionar em 3D
                      </button>
                    </div>
                    <div className="p-6 space-y-5 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-[13px] text-zinc-300">
                          <span className="text-[#A855F7] mr-1.5">●</span>
                          {boat.stockStatus}
                        </span>
                        <div className="flex justify-between items-baseline gap-2 mt-1.5">
                          <h3 className="text-xl font-display font-bold text-white">
                            {boat.name}
                          </h3>
                          <span className="text-[17px] font-mono-tech font-bold text-[#A855F7]">
                            {formatBRL(boat.basePrice)}
                          </span>
                        </div>
                        <p className="text-[14px] text-zinc-400 mt-1">{boat.specSummary}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => jumpToConfigurator(boat.id)}
                          className="ts-btn ts-btn--secondary !px-3 !text-[14px]"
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
                          className="ts-btn ts-btn--primary !px-3 !text-[14px]"
                        >
                          Reservar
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
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-white flex items-center gap-2.5">
                <Zap size={22} className="text-[#A855F7]" /> Motores de popa Mercury Marine
              </h2>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                <div className="lg:col-span-5 rounded-[20px] overflow-hidden border border-white/12 bg-[#000000] min-h-[300px]">
                  <img
                    src="/renders/mercury-racing.jpg"
                    alt="Motor Mercury Racing V10 com rabeta Sport Master"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="lg:col-span-7">
                  {MOTOR_OPTIONS.filter((m) => m.id !== 'none').map((m) => (
                    <div
                      key={m.id}
                      className="ts-row py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 max-w-xl">
                        <span className="text-[13px] font-mono-tech font-semibold text-[#A855F7]">
                          {m.hp} • {m.cylinders}
                        </span>
                        <h3 className="text-xl font-display font-bold text-white">{m.name}</h3>
                        <p className="text-[15px] text-zinc-300 leading-relaxed">{m.desc}</p>
                      </div>
                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
                        <span className="text-xl font-mono-tech font-bold text-white">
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
                          className="ts-btn ts-btn--primary !min-h-[42px] !py-2 !px-4 !text-[14px]"
                        >
                          Comprar motor
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {(storeTab === 'all' || storeTab === 'accs') && (
            <section className="space-y-6 pt-4">
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-white flex items-center gap-2.5">
                <Wrench size={22} className="text-[#A855F7]" /> Equipamentos, sonares &amp; carretas
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {ACCESSORIES.map((acc) => (
                  <TiltCard3D
                    key={acc.id}
                    className="p-6 flex flex-col justify-between gap-5"
                  >
                    <div>
                      <span className="text-[13px] font-medium text-[#A855F7]">
                        {acc.tag}
                      </span>
                      <h3 className="text-lg font-display font-bold text-white mt-1">
                        {acc.name}
                      </h3>
                      <p className="text-[15px] text-zinc-300 mt-2 leading-relaxed">{acc.desc}</p>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-white/10">
                      <span className="text-lg font-mono-tech font-bold text-white">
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
                        className="ts-btn ts-btn--secondary !min-h-[42px] !py-2 !px-4 !text-[14px]"
                      >
                        Adicionar
                      </button>
                    </div>
                  </TiltCard3D>
                ))}
              </div>
            </section>
          )}
        </main>
      )}

      {/* BARRA MOBILE DE AÇÃO FIXA (taste-skill actionbar >= 48px tap targets) */}
      <nav
        aria-label="Ações rápidas mobile"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#000000] border-t border-white/15 px-3 py-2 grid grid-cols-4 gap-1.5"
      >
        <button
          type="button"
          onClick={() => {
            setView('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`min-h-[48px] rounded-lg flex flex-col items-center justify-center gap-0.5 text-[12px] font-medium ${
            view === 'home' ? 'text-white font-semibold' : 'text-zinc-400'
          }`}
        >
          <Compass size={16} />
          <span>Showroom</span>
        </button>
        <button
          type="button"
          onClick={() => navigateSection('configurador')}
          className="min-h-[48px] rounded-lg flex flex-col items-center justify-center gap-0.5 text-[12px] font-medium text-zinc-200"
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
          className={`min-h-[48px] rounded-lg flex flex-col items-center justify-center gap-0.5 text-[12px] font-medium ${
            view === 'store' ? 'text-[#A855F7] font-semibold' : 'text-zinc-200'
          }`}
        >
          <Zap size={16} />
          <span>Loja</span>
        </button>
        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="min-h-[48px] rounded-lg bg-furius-brand text-white flex flex-col items-center justify-center gap-0.5 text-[12px] font-semibold"
        >
          <ShoppingBag size={16} />
          <span>Pedido ({cartCount})</span>
        </button>
      </nav>
    </div>
  );
}
