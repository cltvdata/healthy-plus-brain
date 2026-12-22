import React from 'react';
import { Apple, RefreshCw, CheckCircle2, HeartPulse, Moon, Footprints, Utensils } from 'lucide-react';

/**
 * AppleHealthDashboard — estado de sincronización Apple HealthKit (prompt §6).
 * Vista de estado (no requiere la librería nativa en web): muestra
 * flujos de datos, última sincronización y CTA "Conectar" que dispara
 * la acción de integración (en el APK nativo: HealthKit).
 */

export interface AppleHealthDashboardProps {
  lastSync: string;
  onConnect: () => void;
}

const FLOWS = [
  { icon: HeartPulse, name: 'Frecuencia cardíaca / HRV', active: true },
  { icon: Moon, name: 'Sueño (fases y duración)', active: true },
  { icon: Footprints, name: 'Pasos y movimiento', active: true },
  { icon: Utensils, name: 'Nutrición (MyFitnessPal)', active: false },
];

export const AppleHealthDashboard: React.FC<AppleHealthDashboardProps> = ({
  lastSync,
  onConnect,
}) => {
  return (
    <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-white/5 border border-white/15 flex items-center justify-center flex-shrink-0">
            <Apple className="w-5 h-5 text-white" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-black text-white uppercase tracking-wide">
              Apple Health
            </p>
            <p className="text-[9px] text-gray-500 font-bold uppercase tracking-widest">
              última sincronización: {lastSync}
            </p>
          </div>
        </div>
        <button
          onClick={onConnect}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-gray-200 text-[9px] font-black uppercase tracking-widest hover:bg-white/10 active:scale-[0.98] transition-all flex-shrink-0"
        >
          <RefreshCw className="w-3 h-3" /> Conectar
        </button>
      </div>

      <div className="space-y-2">
        {FLOWS.map((f) => (
          <div
            key={f.name}
            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-black/25 border border-white/5"
          >
            <span className="flex items-center gap-2 text-[10px] font-bold text-gray-300 min-w-0">
              <f.icon className="w-3.5 h-3.5 text-gray-500 flex-shrink-0" />
              <span className="truncate">{f.name}</span>
            </span>
            {f.active ? (
              <span className="flex items-center gap-1 text-[8px] font-black uppercase text-bio-green flex-shrink-0">
                <CheckCircle2 className="w-3 h-3" /> Sincronizado
              </span>
            ) : (
              <span className="text-[8px] font-black uppercase text-gray-600 flex-shrink-0">
                Pendiente
              </span>
            )}
          </div>
        ))}
      </div>

      <p className="text-[9px] text-gray-600 leading-snug">
        HealthKit nativo disponible en el APK (Capacitor). En web funciona el
        flujo de simulación para validar la integración.
      </p>
    </div>
  );
};

export default AppleHealthDashboard;
