import React, { useEffect, useState } from 'react';
import api from '../../servicios/api';

export default function AdministrarTarifas() {
  const [tarifas, setTarifas] = useState([]);
  const [mensaje, setMensaje] = useState('');
  const [guardando, setGuardando] = useState('');

  useEffect(() => {
    api.get('/tarifas/').then(res => setTarifas(res.data.map(t => ({ ...t, configurada: t.monto !== null, modalidad: t.modalidad || 'fijo', monto: t.monto ?? '' }))))
      .catch(() => setMensaje('No se pudieron cargar las tarifas.'));
  }, []);

  const cambiar = (servicio, campo, valor) => setTarifas(actuales => actuales.map(t => t.servicio === servicio ? { ...t, [campo]: valor } : t));
  const guardar = async (tarifa) => {
    setGuardando(tarifa.servicio);
    setMensaje('');
    try {
      await api.put(`/tarifas/${encodeURIComponent(tarifa.servicio)}`, { modalidad: tarifa.modalidad, monto: tarifa.monto });
      const res = await api.get('/tarifas/');
      const guardada = res.data.find(t => t.servicio === tarifa.servicio);
      if (guardada) setTarifas(actuales => actuales.map(t => t.servicio === guardada.servicio ? { ...guardada, configurada: guardada.monto !== null, modalidad: guardada.modalidad || 'fijo', monto: guardada.monto ?? '' } : t));
      setMensaje(`Tarifa de ${tarifa.servicio} guardada.`);
    } catch (error) {
      const detalle = error.response?.data?.detail;
      setMensaje(typeof detalle === 'string' ? detalle : 'Ingresá un monto válido mayor que cero, con máximo dos decimales.');
    } finally { setGuardando(''); }
  };

  const cambiarDisponibilidad = async (tarifa) => {
    setGuardando(tarifa.servicio);
    setMensaje('');
    try {
      const { data } = await api.put(`/tarifas/${encodeURIComponent(tarifa.servicio)}/disponibilidad`, { activo: !tarifa.activo });
      cambiar(tarifa.servicio, 'activo', data.activo);
      setMensaje(`${tarifa.servicio} ${data.activo ? 'habilitado' : 'deshabilitado'}.`);
    } catch (error) {
      const detalle = error.response?.data?.detail;
      setMensaje(typeof detalle === 'string' ? detalle : 'No se pudo cambiar la disponibilidad.');
    } finally { setGuardando(''); }
  };

  return <div className="space-y-4">
    <h2 className="text-lg font-bold">Tarifas de servicios</h2>
    <p className="text-sm text-white/70">Configurá y habilitá los servicios disponibles. Las horas y los días parciales se cobran proporcionalmente.</p>
    {mensaje && <p role="status" className="text-sm text-[var(--color-luna-300)]">{mensaje}</p>}
    {tarifas.map(t => <div key={t.servicio} className="rounded-2xl border border-white/10 bg-white/5 p-4 space-y-3">
      <h3 className="font-bold">{t.servicio}</h3>
      <label className="block text-sm">Modalidad<select value={t.modalidad} onChange={e => cambiar(t.servicio, 'modalidad', e.target.value)} className="block w-full mt-1 rounded-lg bg-[var(--color-luna-800)] p-3">
        <option value="fijo">Precio fijo</option><option value="hora">Por hora</option><option value="dia">Por día</option>
      </select></label>
      <label className="block text-sm">Monto (₡)<input type="number" min="0.01" max="10000000" step="0.01" value={t.monto} onChange={e => cambiar(t.servicio, 'monto', e.target.value)} className="block w-full mt-1 rounded-lg bg-[var(--color-luna-800)] p-3" /></label>
      <button disabled={!!guardando} onClick={() => guardar(t)} className="rounded-lg bg-[var(--color-luna-300)] px-4 py-2 font-bold text-[var(--color-luna-900)] disabled:opacity-50">{guardando === t.servicio ? 'Guardando...' : 'Guardar tarifa'}</button>
      <p className="text-sm text-white/70">{t.activo ? 'Disponible' : 'No disponible'}</p>
      {!t.configurada && <p className="text-xs text-white/50">Guardá una tarifa para habilitar este servicio.</p>}
      <button disabled={!!guardando || !t.configurada} onClick={() => cambiarDisponibilidad(t)} className="rounded-lg bg-white/10 px-4 py-2 text-sm font-bold disabled:opacity-50">{t.activo ? 'Deshabilitar servicio' : 'Habilitar servicio'}</button>
    </div>)}
  </div>;
}
