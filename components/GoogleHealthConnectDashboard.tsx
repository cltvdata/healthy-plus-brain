import React from 'react';
import {
  RefreshCw,
  CheckCircle2,
  HeartPulse,
  Footprints,
  Droplet,
  Battery,
} from 'lucide-react';

/**
 * GoogleHealthConnectDashboard — sincronización Google Health Connect (prompt §6).
 * Flujos de datos + última sincronización + CTA de reconexión. En el
 * APK nativo usa el proveedor Health Connect; en web valida el estado.
 */

export interface GoogleHealthConnectDashboardProps {
  lastSync: string;
  onConnect: () => void;
}

const FLOWS = [
  { icon: HeartPulse, name: 'HRV y frecuencia cardíaca', active: true },
  { icon: Footprints, name: 'Pasos (Google Fit)', active: true },
  { icon: Droplet, name: 'Hidratación manual', active: true },
  { icon: Battery, name: 'Samsung Health (wearable)', active: false },
];

export const GoogleHealthConnectDashboard: React.FC<GoogleHealthConnectDashboardProps> = ({
  lastSync,
  onConnect,
}) => {
  return (
    <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-neuro-blue/10 border border-neuro-blue/25 flex items-center justify-center flex-shrink-0">
            <CheckCircle2 className="w-5 h-5 text-neuro-blue" />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-black text-white uppercase tracking-wide">
              Health Connect
            </p>
            <p className="text-[9px] text-gray-500 font-bold uppercase tracking-widest">
              última sincronización: {lastSync}
            </p>
          </div>
        </div>
        <button
          onClick={onConnect}
          className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-neuro-blue/10 border border-neuro-blue/25 text-neuro-blue text-[9px] font-black uppercase tracking-widest hover:bg-neuro-blue/20 active:scale-[0.98] transition-all flex-shrink-0"
        >
          <RefreshCw className="w-3 h-3" /> Sincronizar
        </button>
      </div>

      <div className="space-y-2">
        {FLOWS.map((f) => (
          <div
            key={f.name}
            className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-black/25 border border-white/5"
          >
            <span className="flex items-center gap-2 text-[10px] font-bold text-gray-300 min-w-0">
              <f.icon className="w-3.5 h-3.5 text-neuro-blue/60 flex-shrink-0" />
              <span className="truncate">{f.name}</span>
            </span>
            {f.active ? (
              <span className="flex items-center gap-1 text-[8px] font-black uppercase text-bio-green flex-shrink-0">
                <CheckCircle2 className="w-3 h-3" /> Activo
              </span>
            ) : (
              <span className="text-[8px] font-black uppercase text-gray-600 flex-shrink-0">
                Agregar
              </span>
            )}
          </div>
        ))}
      </div>

      <p className="text-[9px] text-gray-600 leading-snug">
        Health Connect unifica MyFitnessPal, Google Fit y Samsung Health.
        En el APK: permisos nativos por flujo de dato.
      </p>
    </div>
  );
};

export default GoogleHealthConnectDashboard;
