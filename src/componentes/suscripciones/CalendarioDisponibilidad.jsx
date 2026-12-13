import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Clock } from 'lucide-react';

const DIAS_SEMANA = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];

function claveDia(fecha) {
  const y = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, '0');
  const d = String(fecha.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function CalendarioDisponibilidad({ ocupadas = [], fechaInicio, fechaFin, onSeleccionarDia }) {
  const [modo, setModo] = useState('inicio');
  const hoy = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const diaInicio = useMemo(() => {
    if (!fechaInicio) return claveDia(hoy);
    const d = new Date(fechaInicio);
    return Number.isNaN(d.getTime()) ? claveDia(hoy) : claveDia(d);
  }, [fechaInicio, hoy]);

  const diaFin = useMemo(() => {
    if (!fechaFin) return diaInicio;
    const d = new Date(fechaFin);
    return Number.isNaN(d.getTime()) ? diaInicio : claveDia(d);
  }, [fechaFin, diaInicio]);

  const diaActivo = modo === 'fin' ? diaFin : diaInicio;

  const [mesActual, setMesActual] = useState(() => {
    const base = fechaInicio ? new Date(fechaInicio) : new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });

  const ocupadasPorDia = useMemo(() => {
    const mapa = new Map();
    for (const slot of ocupadas) {
      const ini = new Date(slot.fecha_inicio);
      const fin = new Date(slot.fecha_fin);
      if (Number.isNaN(ini.getTime()) || Number.isNaN(fin.getTime())) continue;
      const cursor = new Date(ini.getFullYear(), ini.getMonth(), ini.getDate());
      const limite = new Date(fin.getFullYear(), fin.getMonth(), fin.getDate());
      while (cursor <= limite) {
        const k = claveDia(cursor);
        if (!mapa.has(k)) mapa.set(k, []);
        mapa.get(k).push({ ini, fin, motivo: slot.motivo });
        cursor.setDate(cursor.getDate() + 1);
      }
    }
    return mapa;
  }, [ocupadas]);

  const celdas = useMemo(() => {
    const anio = mesActual.getFullYear();
    const mes = mesActual.getMonth();
    const primerDia = new Date(anio, mes, 1);
    const offset = (primerDia.getDay() + 6) % 7; // Lunes = 0
    const diasEnMes = new Date(anio, mes + 1, 0).getDate();
    const lista = [];
    for (let i = 0; i < offset; i++) lista.push(null);
    for (let d = 1; d <= diasEnMes; d++) lista.push(new Date(anio, mes, d));
    return lista;
  }, [mesActual]);

  const reservasDelDia = ocupadasPorDia.get(diaActivo) || [];
  const tituloMes = mesActual.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-3">
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setModo('inicio')}
          className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
            modo === 'inicio'
              ? 'bg-[var(--color-luna-300)] text-[var(--color-luna-900)] border-[var(--color-luna-300)]'
              : 'bg-white/5 text-white/70 border-white/10 hover:bg-white/10'
          }`}
        >
          📅 Fecha inicio
        </button>
        <button
          type="button"
          onClick={() => setModo('fin')}
          className={`py-2 px-3 rounded-xl text-xs font-bold transition-all border ${
            modo === 'fin'
              ? 'bg-emerald-400 text-slate-900 border-emerald-400'
              : 'bg-white/5 text-white/70 border-white/10 hover:bg-white/10'
          }`}
        >
          🏁 Fecha fin
        </button>
      </div>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMesActual(m => new Date(m.getFullYear(), m.getMonth() - 1, 1))}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-white/80 transition-colors"
          aria-label="Mes anterior"
        >
          <ChevronLeft size={16} />
        </button>
        <span className="text-sm font-bold capitalize text-[var(--color-luna-100)]">{tituloMes}</span>
        <button
          type="button"
          onClick={() => setMesActual(m => new Date(m.getFullYear(), m.getMonth() + 1, 1))}
          className="p-2 rounded-xl bg-white/5 hover:bg-white/15 text-white/80 transition-colors"
          aria-label="Mes siguiente"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-white/40">
        {DIAS_SEMANA.map(d => <span key={d}>{d}</span>)}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {celdas.map((fecha, idx) => {
          if (!fecha) return <span key={`empty-${idx}`} />;
          const k = claveDia(fecha);
          const esPasado = fecha < hoy;
          const ocupado = ocupadasPorDia.has(k);
          const esInicio = k === diaInicio;
          const esFin = k === diaFin;
          const enRango = k > diaInicio && k < diaFin;
          return (
            <button
              key={k}
              type="button"
              disabled={esPasado}
              onClick={() => onSeleccionarDia(k, modo)}
              className={`relative h-9 rounded-xl text-xs font-semibold transition-all flex items-center justify-center ${
                esInicio
                  ? 'bg-[var(--color-luna-300)] text-[var(--color-luna-900)] font-bold shadow-[0_0_12px_rgba(84,172,191,0.45)]'
                  : esFin
                    ? 'bg-emerald-400 text-slate-900 font-bold shadow-[0_0_12px_rgba(52,211,153,0.45)]'
                    : enRango
                      ? 'bg-[var(--color-luna-300)]/20 text-[var(--color-luna-100)]'
                      : esPasado
                        ? 'text-white/20 cursor-not-allowed'
                        : ocupado
                          ? 'bg-amber-500/15 text-amber-200 border border-amber-400/30 hover:bg-amber-500/25'
                          : 'bg-white/5 text-white/85 hover:bg-white/15'
              }`}
            >
              {fecha.getDate()}
              {ocupado && !esPasado && (
                <span className={`absolute bottom-1 w-1.5 h-1.5 rounded-full ${esInicio || esFin ? 'bg-slate-900' : 'bg-amber-400'}`} />
              )}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-[11px] text-white/50 pt-1 border-t border-white/10">
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-white/30" /> Disponible</span>
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-400" /> Con reservas</span>
        <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[var(--color-luna-300)]" /> Elegido</span>
      </div>

      {reservasDelDia.length > 0 && (
        <div className="rounded-xl bg-amber-500/10 border border-amber-400/25 p-3 space-y-1.5">
          <p className="text-xs font-semibold text-amber-200 flex items-center gap-1.5">
            <Clock size={13} /> Horarios ocupados ese día:
          </p>
          <ul className="text-xs text-amber-100/90 space-y-0.5">
            {reservasDelDia.map((r, i) => (
              <li key={i}>
                • {r.ini.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })} – {r.fin.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}
                {r.motivo === 'mascota' ? ' (tu mascota)' : ' (cuidador)'}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
