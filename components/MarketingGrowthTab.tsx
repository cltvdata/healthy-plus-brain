import React, { useMemo, useState } from 'react';
import {
  Share2,
  TrendingUp,
  Users,
  Rocket,
  Copy,
  Check,
  Star,
  Gift,
} from 'lucide-react';

/**
 * MarketingGrowthTab — embudo Web-to-App y crecimiento (prompt §3).
 * • Referidos con ?invite=soberano (15 días trial + 100 NTK al amigo)
 * • Assessment/Test gratuito de Bio-Score (reciprocidad antes del paywall)
 * • Storytelling (superar fatiga, estrés y neblina mental) — venta suave
 * • KPIs de retención (3x con Squads)
 */

export interface MarketingGrowthTabProps {
  onAddTokens: (amount: number, reason: string) => void;
  onOpenAssessment?: () => void;
}

export const MarketingGrowthTab: React.FC<MarketingGrowthTabProps> = ({
  onAddTokens,
  onOpenAssessment,
}) => {
  const [copied, setCopied] = useState(false);

  const inviteUrl = useMemo(() => {
    if (typeof window === 'undefined') return '/?invite=soberano';
    return `${window.location.origin.replace(/index\.html.*$/, '')}/?invite=soberano`;
  }, []);

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(inviteUrl);
    } catch {
      // Fallback sin clipboard API: selección manual
      const ta = document.createElement('textarea');
      ta.value = inviteUrl;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
      } catch {
        /* silencioso */
      }
      document.body.removeChild(ta);
    }
    setCopied(true);
    onAddTokens(25, 'Marketing: enlace de invitación copiado (embudo activo)');
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="relative overflow-hidden rounded-3xl p-6 bg-glass-noir border border-white/10 backdrop-blur-xl">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-bio-orange/10 rounded-full blur-3xl pointer-events-none" />
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-bio-orange/15 border border-bio-orange/30 text-bio-orange text-[9px] font-black uppercase tracking-widest mb-3">
          <Rocket className="w-3 h-3" /> Crecimiento & Embudo
        </span>
        <h2 className="text-2xl font-black uppercase italic tracking-tighter text-white">
          Marketing Growth Hub
        </h2>
        <p className="text-xs text-gray-400 leading-relaxed font-medium mt-2 max-w-md">
          Embudo web-to-app con reciprocidad: Assessment gratuito de Bio-Score
          ANTES del paywall, storytelling de fatiga/estrés/neblina mental y
          retención vía Squads.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
          <TrendingUp className="w-5 h-5 text-bio-green" />
          <p className="text-2xl font-black text-white mt-2 tabular-nums">87%</p>
          <p className="text-[9px] font-black uppercase tracking-widest text-gray-500">
            Retención D7 con squads
          </p>
        </div>
        <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10">
          <Users className="w-5 h-5 text-neuro-blue" />
          <p className="text-2xl font-black text-white mt-2 tabular-nums">3.2x</p>
          <p className="text-[9px] font-black uppercase tracking-widest text-gray-500">
            Efecto comunidad (retención)
          </p>
        </div>
      </div>

      {/* Invite */}
      <div className="p-5 rounded-2xl bg-black/30 border border-white/10 space-y-3">
        <div className="flex items-center gap-2">
          <Share2 className="w-4 h-4 text-bio-orange" />
          <h4 className="text-[10px] font-black uppercase tracking-widest text-white">
            Embudo de invitación — <code className="text-bio-orange text-[10px]">?invite=soberano</code>
          </h4>
        </div>
        <p className="text-[10px] text-gray-400 leading-relaxed">
          Tu amigo obtiene <span className="text-bio-orange font-black">15 días de prueba VIP</span> +{' '}
          <span className="text-bio-orange font-black">100 NTK</span> al unirse.
          Tú recibes <span className="text-bio-orange font-black">+25 NTK</span> por cada
          invitación copiada y <span className="text-bio-orange font-black">+150 NTK</span> si convierte.
        </p>
        <div className="flex items-center gap-2 p-2 rounded-xl bg-black/50 border border-white/5">
          <code className="flex-1 truncate text-[9px] text-gray-400 font-mono px-2">
            {inviteUrl}
          </code>
          <button
            onClick={() => void copyInvite()}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all flex-shrink-0 ${
              copied
                ? 'bg-bio-green/15 text-bio-green border border-bio-green/30'
                : 'bg-bio-orange text-dark active:scale-[0.98]'
            }`}
          >
            {copied ? <Check className="w-3 h-3 stroke-[3]" /> : <Copy className="w-3 h-3" />}
            {copied ? 'Copiado' : 'Copiar'}
          </button>
        </div>
      </div>

      {/* Assessment (reciprocidad) */}
      <button
        onClick={() => onOpenAssessment?.()}
        className="w-full p-5 rounded-2xl bg-gradient-to-r from-neuro-blue/10 to-transparent border border-neuro-blue/25 text-left space-y-2 hover:border-neuro-blue/40 transition-all"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-neuro-blue" />
            <h4 className="text-[11px] font-black uppercase tracking-wide text-white">
              Assessment gratuito de Bio-Score
            </h4>
          </div>
          <span className="px-2 py-1 rounded-md bg-bio-green/10 border border-bio-green/25 text-bio-green text-[8px] font-black uppercase">
            GRATIS · 2 min
          </span>
        </div>
        <p className="text-[10px] text-gray-400 leading-relaxed">
          8 preguntas sobre fatiga, estrés y neblina mental. Recibes tu
          Bio-Score de arranque y un plan de 7 días — así conoces tu línea de
          base ANTES de decidir por el Pro.
        </p>
      </button>

      {/* Storytelling kit */}
      <div className="space-y-3">
        <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 flex items-center gap-1.5 px-1">
          <Gift className="w-3.5 h-3.5" /> Storytelling de venta (no agresivo)
        </h4>
        {[
          {
            pain: 'Fatiga crónica al mediodía',
            hook: 'No es falta de café: es la ola glucémica. Aprende a aplanarla con ZPB.',
          },
          {
            pain: 'Estrés y HRV baja',
            hook: '4 minutos de respiración nasal y tu HRV se lo agradece.',
          },
          {
            pain: 'Neblina mental',
            hook: 'Sueño profundo + creatina 5g: el dúo que despeja el filtro prefrontal.',
          },
        ].map((c) => (
          <div
            key={c.pain}
            className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-1.5"
          >
            <p className="text-[10px] font-black text-red-300/80 uppercase tracking-wider">
              {c.pain}
            </p>
            <p className="text-[11px] text-gray-300 leading-relaxed">{c.hook}</p>
          </div>
        ))}
      </div>

      <p className="text-[9px] text-gray-600 leading-relaxed">
        Localización de precios: EE.UU., Reino Unido, Canadá, Australia, España,
        México y Brasil — precios dinámicos según poder adquisitivo en Fase 1
        (EN/ES/PT).
      </p>
    </div>
  );
};

export default MarketingGrowthTab;
