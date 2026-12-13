import React, { useEffect, useState } from 'react';
import api from '../../servicios/api';
import { useAuth } from '../../contextos/AuthContext';

export default function ServiciosCuidador() {
  const { usuario, actualizarUsuario } = useAuth();
  const [catalogo, setCatalogo] = useState([]);
  const [seleccionados, setSeleccionados] = useState([]);
  const [elegido, setElegido] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    setSeleccionados((usuario?.servicios_ofrecidos || '').split(',').map(s => s.trim()).filter(Boolean));
  }, [usuario?.id, usuario?.servicios_ofrecidos]);

  useEffect(() => {
    api.get('/tarifas/').then(res => setCatalogo(res.data))
      .catch(() => setMensaje('No se pudo cargar el catálogo de servicios.'));
  }, []);

  const disponibles = catalogo.filter(t => t.activo && !seleccionados.includes(t.servicio));
  const guardar = async () => {
    setGuardando(true);
    setMensaje('');
    try {
      const { data } = await api.put(`/personas/${usuario.id ?? usuario.Id}`, { servicios_ofrecidos: seleccionados.join(', ') });
      actualizarUsuario(data);
      setMensaje('Tus servicios se guardaron.');
    } catch (error) {
      const detalle = error.response?.data?.detail;
      setMensaje(typeof detalle === 'string' ? detalle : 'No se pudieron guardar tus servicios.');
    } finally { setGuardando(false); }
  };

  return <section className="space-y-3 bg-white/5 rounded-3xl border border-white/10 p-5">
    <h2 className="text-lg font-bold">Servicios que ofrecés</h2>
    <p className="text-sm text-white/70">Elegí entre los servicios habilitados por administración.</p>
    <label className="block text-sm">Agregar servicio
      <select value={elegido} onChange={e => setElegido(e.target.value)} className="block w-full mt-1 rounded-lg bg-[var(--color-luna-800)] p-3">
        <option value="">Seleccioná un servicio</option>
        {disponibles.map(t => <option key={t.servicio} value={t.servicio}>{t.servicio}</option>)}
      </select>
    </label>
    <button disabled={!elegido || guardando} onClick={() => { setSeleccionados(actuales => [...actuales, elegido]); setElegido(''); setMensaje(''); }} className="rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold disabled:opacity-50">Agregar</button>
    {seleccionados.length ? <ul className="space-y-2">{seleccionados.map(nombre => <li key={nombre} className="flex items-center justify-between gap-2 text-sm">
      <span>{nombre}{!catalogo.some(t => t.servicio === nombre && t.activo) && ' (no disponible actualmente)'}</span>
      <button disabled={guardando} onClick={() => { setSeleccionados(actuales => actuales.filter(s => s !== nombre)); setMensaje(''); }} className="text-red-300 underline">Quitar</button>
    </li>)}</ul> : <p className="text-sm text-white/60">Todavía no seleccionaste servicios.</p>}
    {catalogo.length > 0 && !disponibles.length && (
      <p className="text-xs text-white/50">
        {catalogo.some(t => t.activo)
          ? 'No hay más servicios habilitados para agregar.'
          : 'Administración aún no ha habilitado servicios.'}
      </p>
    )}
    {mensaje && <p role="status" className="text-sm text-[var(--color-luna-300)]">{mensaje}</p>}
    <button disabled={guardando} onClick={guardar} className="rounded-lg bg-[var(--color-luna-300)] px-4 py-2 font-bold text-[var(--color-luna-900)] disabled:opacity-50">{guardando ? 'Guardando...' : 'Guardar servicios'}</button>
  </section>;
}
