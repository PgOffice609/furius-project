import React, { useState } from 'react';
import {
  ArrowRight, Check, CheckCircle2, CreditCard, Landmark, MessageCircle,
  Minus, Plus, Printer, ShieldCheck, ShoppingBag, Trash2, Truck, X, Zap
} from 'lucide-react';
import { formatBRL, SHIPPING_REGIONS } from '../data/furiusData';
import { soundFX } from '../utils/soundEngine';

export default function CheckoutDrawer({
  isOpen,
  onClose,
  cart,
  updateQty,
  removeItem,
  clearCart,
  user,
}) {
  const [step, setStep] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState('pix');
  const [shippingId, setShippingId] = useState('factory');
  const [hasTradeIn, setHasTradeIn] = useState(false);
  const [tradeInModel, setTradeInModel] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [cityUf, setCityUf] = useState('');
  const [protocolCode, setProtocolCode] = useState('');

  if (!isOpen) return null;

  const effectiveName = customerName || user?.name || '';
  const effectiveEmail = customerEmail || user?.email || '';
  const effectiveCity = cityUf || user?.city || '';

  const subtotal = cart.reduce((acc, item) => acc + item.price * item.qty, 0);
  const shipping = SHIPPING_REGIONS.find((s) => s.id === shippingId) || SHIPPING_REGIONS[0];
  const discount = paymentMethod === 'pix' ? Math.round(subtotal * 0.05) : 0;
  const grandTotal = subtotal - discount + (cart.length > 0 ? shipping.price : 0);

  const downPayment30 = Math.round(grandTotal * 0.3);
  const monthly48 = Math.round(
    ((grandTotal - downPayment30) * 0.0119) / (1 - Math.pow(1 + 0.0119, -48))
  );

  const buildWhatsAppUrl = (code) => {
    const lines = [
      `🚤 *ORDEM OFICIAL FURIUS BARCOS — ${code}*`,
      `Cliente: ${effectiveName} (${effectiveCity || 'Brasil'})`,
      `WhatsApp: ${whatsapp}`,
      '',
      '*ITENS SELECIONADOS:*',
      ...cart.map(
        (i) =>
          `• ${i.qty}x ${i.name} — ${formatBRL(i.price * i.qty)}${
            i.customDetails ? `\n  _(${i.customDetails})_` : ''
          }`
      ),
      '',
      `*Logística:* ${shipping.name} (${shipping.price === 0 ? 'Cortesia' : formatBRL(shipping.price)})`,
      `*Modalidade:* ${
        paymentMethod === 'pix'
          ? 'PIX Direto de Fábrica (-5% Desconto)'
          : paymentMethod === 'financing'
          ? `Financiamento Náutico (Entrada 30% + 48x ${formatBRL(monthly48)})`
          : 'Reserva de Lote de Produção (Sinal R$ 15.000)'
      }`,
      hasTradeIn ? `*Seminovo na Troca:* ${tradeInModel || 'Solicitar avaliação'}` : '',
      `*TOTAL FINAL:* ${formatBRL(grandTotal)}`,
    ].filter(Boolean);

    return `https://wa.me/5500000000000?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const handleConfirmOrder = (e) => {
    e.preventDefault();
    soundFX.playConfirm();
    const generated = `#FR-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    setProtocolCode(generated);
    setStep(4);
  };

  return (
    <div className="fixed inset-0 z-[95] bg-black/85 backdrop-blur-md flex justify-end">
      <div className="w-full max-w-xl bg-[#000000] h-full border-l border-white/15 flex flex-col justify-between shadow-2xl">
        {/* Cabeçalho */}
        <div className="p-5 sm:p-6 border-b border-white/10 bg-[#09080E] flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-1">
              <img src="/furius-logo.svg" alt="Furius Barcos" className="h-4 w-auto object-contain" />
              <span className="text-[10px] font-mono-tech font-bold tracking-[0.22em] uppercase text-[#A855F7]">
                • DIRECT COMMERCE
              </span>
            </div>
            <h3 className="text-xl font-display font-bold uppercase tracking-tight text-white">
              {step === 4
                ? 'ORDEM REGISTRADA'
                : `SEU PEDIDO (${cart.reduce((a, b) => a + b.qty, 0)})`}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-lg bg-white/5 hover:bg-[#7C3AED] text-zinc-300 hover:text-white flex items-center justify-center transition-colors"
            aria-label="Fechar Checkout"
          >
            <X size={20} />
          </button>
        </div>

        {/* Stepper */}
        {cart.length > 0 && step < 4 && (
          <div className="px-6 py-3 bg-[#060608] border-b border-white/10 grid grid-cols-3 gap-2">
            {[
              [1, '01. Configuração'],
              [2, '02. Pagamento'],
              [3, '03. Confirmação'],
            ].map(([num, label]) => (
              <button
                key={num}
                type="button"
                onClick={() => setStep(num)}
                className={`text-left py-1.5 px-2.5 rounded text-[10px] font-mono-tech font-bold uppercase transition-all ${
                  step === num
                    ? 'bg-furius-brand text-white'
                    : step > num
                    ? 'text-white bg-white/10'
                    : 'text-zinc-500'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        {/* Corpo */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          {cart.length === 0 && step !== 4 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-zinc-500">
                <ShoppingBag size={28} />
              </div>
              <div>
                <p className="text-base font-display font-bold uppercase text-white">
                  Sua garagem náutica está vazia
                </p>
                <p className="text-xs text-zinc-400 mt-1 max-w-xs">
                  Configure um casco em 3D, escolha uma Makinus 630 pronta ou adicione um motor Mercury oficial.
                </p>
              </div>
            </div>
          ) : step === 1 ? (
            <>
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-[#09080E] border border-white/10 flex gap-4 items-start"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-20 h-20 rounded-lg object-cover bg-zinc-900 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="text-[9px] font-mono-tech uppercase tracking-wider text-zinc-400">
                      {item.category || 'Furius Oficial'}
                    </span>
                    <h4 className="text-sm font-display font-bold uppercase text-white truncate">
                      {item.name}
                    </h4>
                    {item.customDetails && (
                      <p className="text-[11px] text-zinc-400 mt-1 leading-snug">
                        {item.customDetails}
                      </p>
                    )}
                    <div className="mt-3 flex items-center justify-between gap-2">
                      <span className="text-sm font-mono-tech font-bold text-[#A855F7]">
                        {formatBRL(item.price * item.qty)}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, -1)}
                          className="w-7 h-7 rounded bg-white/5 hover:bg-white/15 flex items-center justify-center"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="text-xs font-mono-tech font-bold w-5 text-center">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQty(item.id, 1)}
                          className="w-7 h-7 rounded bg-white/5 hover:bg-white/15 flex items-center justify-center"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="text-zinc-500 hover:text-[#A855F7] p-1"
                    aria-label="Remover item"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}

              <div className="p-4 rounded-xl bg-[#09080E] border border-white/10 space-y-3">
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="text-xs font-display font-bold uppercase text-white block">
                      Avaliar Meu Barco / Motor na Troca
                    </span>
                    <span className="text-[11px] text-zinc-400">
                      Aceitamos cascos e motores seminovos após laudo técnico
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={hasTradeIn}
                    onChange={(e) => setHasTradeIn(e.target.checked)}
                    className="w-4 h-4 accent-[#8B5CF6]"
                  />
                </label>
                {hasTradeIn && (
                  <input
                    type="text"
                    placeholder="Modelo, ano e motorização atual (ex: Lancha 6m + Mercury 115 2022)"
                    value={tradeInModel}
                    onChange={(e) => setTradeInModel(e.target.value)}
                    className="w-full bg-[#000000] border border-white/15 rounded-lg px-3.5 py-2.5 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8B5CF6]"
                  />
                )}
              </div>
            </>
          ) : step === 2 ? (
            <div className="space-y-6">
              <div className="space-y-2.5">
                <span className="text-xs font-mono-tech uppercase tracking-widest text-zinc-400 block">
                  Modalidade de Pagamento
                </span>
                {[
                  {
                    id: 'pix',
                    icon: Zap,
                    title: 'PIX Direto de Fábrica (-5% OFF)',
                    desc: `Economia imediata de ${formatBRL(Math.round(subtotal * 0.05))} no faturamento direto`,
                  },
                  {
                    id: 'financing',
                    icon: Landmark,
                    title: 'Financiamento Náutico Especializado',
                    desc: `Entrada 30% (${formatBRL(downPayment30)}) + 48x de ${formatBRL(monthly48)}`,
                  },
                  {
                    id: 'slot',
                    icon: CreditCard,
                    title: 'Sinal de Reserva de Lote (R$ 15.000)',
                    desc: 'Garante sua posição na linha de solda TIG via PIX ou Cartão em até 6x',
                  },
                ].map(({ id, icon: Icon, title, desc }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      soundFX.playTick();
                      setPaymentMethod(id);
                    }}
                    className={`w-full p-4 rounded-xl border text-left transition-all flex items-start gap-3.5 ${
                      paymentMethod === id
                        ? 'bg-zinc-900 border-[#8B5CF6]'
                        : 'bg-[#09080E] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <Icon
                      size={18}
                      className={paymentMethod === id ? 'text-[#A855F7] mt-0.5' : 'text-zinc-400 mt-0.5'}
                    />
                    <div className="flex-1">
                      <p className="text-xs font-display font-bold uppercase text-white">{title}</p>
                      <p className="text-[11px] text-zinc-400 mt-0.5">{desc}</p>
                    </div>
                    {paymentMethod === id && <Check size={16} className="text-[#A855F7]" />}
                  </button>
                ))}
              </div>

              <div className="space-y-2.5">
                <span className="text-xs font-mono-tech uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                  <Truck size={14} className="text-[#A855F7]" /> Entrega Técnica & Frete Segurado
                </span>
                {SHIPPING_REGIONS.map((reg) => (
                  <button
                    key={reg.id}
                    type="button"
                    onClick={() => {
                      soundFX.playTick();
                      setShippingId(reg.id);
                    }}
                    className={`w-full p-3.5 rounded-xl border text-left transition-all flex items-center justify-between gap-3 ${
                      shippingId === reg.id
                        ? 'bg-zinc-900 border-white/50'
                        : 'bg-[#09080E] border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div>
                      <p className="text-xs font-bold text-white">{reg.name}</p>
                      <p className="text-[10px] font-mono-tech text-zinc-400 mt-0.5">
                        Prazo estimado: {reg.days}
                      </p>
                    </div>
                    <span className="text-xs font-mono-tech font-bold text-white shrink-0">
                      {reg.price === 0 ? 'GRÁTIS' : formatBRL(reg.price)}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : step === 3 ? (
            <form id="furius-checkout-form" onSubmit={handleConfirmOrder} className="space-y-4">
              <div className="p-4 rounded-xl bg-[#09080E] border border-white/10 space-y-2 text-xs">
                <div className="flex justify-between text-zinc-400">
                  <span>Subtotal dos Itens</span>
                  <span className="font-mono-tech text-white">{formatBRL(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#A855F7] font-bold">
                    <span>Desconto PIX Fábrica (5%)</span>
                    <span className="font-mono-tech">- {formatBRL(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-400">
                  <span>Logística Segurada</span>
                  <span className="font-mono-tech text-white">
                    {shipping.price === 0 ? 'Cortesia' : formatBRL(shipping.price)}
                  </span>
                </div>
                <div className="pt-2 border-t border-white/10 flex justify-between text-base font-display font-bold text-white">
                  <span>TOTAL DA ORDEM</span>
                  <span className="text-[#A855F7]">{formatBRL(grandTotal)}</span>
                </div>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  required
                  placeholder="NOME COMPLETO OU RAZÃO SOCIAL"
                  value={effectiveName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full bg-[#09080E] border border-white/15 rounded-xl px-4 py-3.5 text-xs font-bold tracking-wider text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8B5CF6]"
                />
                <input
                  type="tel"
                  required
                  placeholder="WHATSAPP COM DDD (EX: 11 99999-9999)"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full bg-[#09080E] border border-white/15 rounded-xl px-4 py-3.5 text-xs font-bold tracking-wider text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8B5CF6]"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="email"
                    required
                    placeholder="E-MAIL PARA CONTRATO"
                    value={effectiveEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    className="w-full bg-[#09080E] border border-white/15 rounded-xl px-4 py-3.5 text-xs font-bold tracking-wider text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8B5CF6]"
                  />
                  <input
                    type="text"
                    required
                    placeholder="CIDADE / UF"
                    value={effectiveCity}
                    onChange={(e) => setCityUf(e.target.value)}
                    className="w-full bg-[#09080E] border border-white/15 rounded-xl px-4 py-3.5 text-xs font-bold tracking-wider text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#8B5CF6]"
                  />
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white/5 border border-white/15 flex items-start gap-3 text-xs text-zinc-300">
                <ShieldCheck size={18} className="text-[#A855F7] shrink-0 mt-0.5" />
                <span>
                  Sua reserva gera um protocolo oficial numerado de fábrica sem cobrança automática no cartão nesta etapa.
                </span>
              </div>
            </form>
          ) : (
            <div className="py-6 space-y-6 text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#4A0C6B]/35 border border-[#8B5CF6] text-[#A855F7] flex items-center justify-center mx-auto">
                <CheckCircle2 size={34} />
              </div>

              <div>
                <span className="text-xs font-mono-tech font-bold text-zinc-400 uppercase tracking-widest">
                  PROTOCOLO OFICIAL DE ENGENHARIA
                </span>
                <h4 className="text-3xl font-display font-bold text-white mt-1">{protocolCode}</h4>
                <p className="text-xs text-zinc-300 mt-2 max-w-md mx-auto leading-relaxed">
                  Parabéns, <strong>{effectiveName}</strong>! Sua configuração Furius foi registrada com total final de{' '}
                  <strong className="text-[#A855F7]">{formatBRL(grandTotal)}</strong>. Envie agora sua ordem direto para a diretoria comercial no WhatsApp ou salve sua proposta.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <a
                  href={buildWhatsAppUrl(protocolCode)}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-4 px-6 bg-furius-brand hover:bg-white text-white hover:text-[#000000] font-display font-bold text-xs tracking-[0.18em] uppercase rounded-xl flex items-center justify-center gap-2.5 transition-colors"
                >
                  <MessageCircle size={18} />
                  Enviar Ordem Configurada via WhatsApp
                </a>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="w-full py-3.5 px-6 bg-white/5 hover:bg-white/10 border border-white/15 text-white font-display font-bold text-xs tracking-[0.16em] uppercase rounded-xl flex items-center justify-center gap-2 transition-colors"
                >
                  <Printer size={16} />
                  Imprimir / Salvar Proposta Técnica PDF
                </button>

                <button
                  type="button"
                  onClick={() => {
                    clearCart();
                    setStep(1);
                    onClose();
                  }}
                  className="text-xs font-mono-tech text-zinc-400 hover:text-white underline pt-2"
                >
                  Concluir e voltar ao Showroom 3D
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Rodapé */}
        {cart.length > 0 && step < 4 && (
          <div className="p-5 sm:p-6 border-t border-white/10 bg-[#09080E] space-y-4">
            <div className="flex items-end justify-between">
              <div>
                <span className="text-[10px] font-mono-tech uppercase tracking-widest text-zinc-400 block">
                  Total Estimado
                </span>
                <span className="text-2xl font-display font-bold text-white">
                  {formatBRL(grandTotal)}
                </span>
              </div>
              {paymentMethod === 'pix' && (
                <span className="text-[11px] font-mono-tech text-[#A855F7] font-bold">
                  5% OFF PIX Aplicado
                </span>
              )}
            </div>

            {step < 3 ? (
              <button
                type="button"
                onClick={() => {
                  soundFX.playTick();
                  setStep((s) => s + 1);
                }}
                className="w-full py-4 bg-furius-brand hover:bg-white text-white hover:text-[#000000] font-display font-bold text-xs tracking-[0.2em] uppercase clip-chamfer flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>{step === 1 ? 'Escolher Pagamento & Frete' : 'Revisar & Gerar Ordem'}</span>
                <ArrowRight size={16} />
              </button>
            ) : (
              <button
                type="submit"
                form="furius-checkout-form"
                className="w-full py-4 bg-furius-brand hover:bg-white text-white hover:text-[#000000] font-display font-bold text-xs tracking-[0.2em] uppercase clip-chamfer flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>Confirmar Reserva de Fábrica</span>
                <Check size={16} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
