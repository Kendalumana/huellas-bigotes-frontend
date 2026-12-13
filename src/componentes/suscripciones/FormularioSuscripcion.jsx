import { fotoUrl } from '../../servicios/conexion.js';
import FotoMascota from '../mascotas/FotoMascota';
import React, { useState, useEffect, useMemo } from 'react';
import CalendarioDisponibilidad from './CalendarioDisponibilidad';
import { X, CheckCircle2, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '../ui/Button';
import api from '../../servicios/api';
import { useAuth } from '../../contextos/AuthContext';

const TODOS_LOS_SERVICIOS = [
  { id: 'Guardería',       title: 'Guardería',       icon: '🌙', desc: 'Hospedaje seguro'        },
  { id: 'Cuidado en casa', title: 'Cuidado en casa', icon: '🏠', desc: 'Atención especializada'  },
  { id: 'Paseos',          title: 'Paseos',          icon: '🦮', desc: 'Actividad física'         },
  { id: 'Baño',            title: 'Baño',            icon: '🛁', desc: 'Limpieza'                 },
];

// ── Helpers de fecha ─────────────────────────────────────────────────────────
function toLocalDatetimeInput(date) {
  // Convierte un Date a string compatible con <input type="datetime-local">
  const pad = n => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function defaultFechaInicio() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(8, 0, 0, 0);
  return toLocalDatetimeInput(d);
}

function defaultFechaFin() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(17, 0, 0, 0);
  return toLocalDatetimeInput(d);
}

// ── Componente principal ─────────────────────────────────────────────────────
export default function FormularioSuscripcion({ mascotas = [], onCerrar, onGuardar }) {
  const [step, setStep] = useState(1);
  const [cuidadores, setCuidadores] = useState([]);
  const [cuidadorSel, setCuidadorSel] = useState('');
  const [servicioSel, setServicioSel] = useState('');
  const [tarifas, setTarifas] = useState([]);
  const [cotizacion, setCotizacion] = useState(null);
  const [errorCotizacion, setErrorCotizacion] = useState('');
  const [errorSolicitud, setErrorSolicitud] = useState('');
  const [errorCuidadores, setErrorCuidadores] = useState('');
  const [errorTarifas, setErrorTarifas] = useState('');
  const [cotizando, setCotizando] = useState(false);
  const [mascotaSel, setMascotaSel] = useState('');
  const [frecuencia, setFrecuencia] = useState('');
  const [fechaInicio, setFechaInicio] = useState(defaultFechaInicio());
  const [fechaFin, setFechaFin] = useState(defaultFechaFin());
  const [errorFecha, setErrorFecha] = useState('');
  const [ocupadas, setOcupadas] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [cargandoCuidadores, setCargandoCuidadores] = useState(true);
  const navigate = useNavigate();
  const { usuario } = useAuth();
  
  const etiquetaOtraParte = 'cuidador';

  useEffect(() => {
    if (!cuidadorSel) { setOcupadas([]); return; }
    let cancelado = false;
    const params = new URLSearchParams({ cuidador_id: String(cuidadorSel) });
    if (mascotaSel) params.set('mascota_id', String(mascotaSel));
    api.get(`/suscripciones/ocupadas?${params.toString()}`)
      .then(res => { if (!cancelado) setOcupadas(res.data || []); })
      .catch(() => { if (!cancelado) setOcupadas([]); });
    return () => { cancelado = true; };
  }, [cuidadorSel, mascotaSel]);

  const traslapeDetectado = useMemo(() => {
    const ini = new Date(fechaInicio);
    const fin = new Date(fechaFin);
    if (Number.isNaN(ini.getTime()) || Number.isNaN(fin.getTime()) || fin <= ini) return null;
    return ocupadas.find(slot => {
      const sIni = new Date(slot.fecha_inicio);
      const sFin = new Date(slot.fecha_fin);
      return ini < sFin && fin > sIni;
    }) || null;
  }, [fechaInicio, fechaFin, ocupadas]);

  const seleccionarDiaCalendario = (diaIso, modo = 'inicio') => {
    const horaIni = (fechaInicio && fechaInicio.includes('T')) ? fechaInicio.split('T')[1] : '10:00';
    const horaFin = (fechaFin && fechaFin.includes('T')) ? fechaFin.split('T')[1] : '11:00';
    if (modo === 'fin') {
      setFechaFin(`${diaIso}T${horaFin}`);
    } else {
      const nuevaInicio = `${diaIso}T${horaIni}`;
      setFechaInicio(nuevaInicio);
      if (!fechaFin || new Date(`${diaIso}T${horaFin}`) <= new Date(nuevaInicio)) {
        setFechaFin(`${diaIso}T${horaFin}`);
      }
    }
    setErrorFecha('');
  };

  useEffect(() => {
    const cargarCuidadores = async () => {
      try {
        setCargandoCuidadores(true);
        // Traemos todos para evitar que quede vacío, 
        // o traemos el rol buscado si hay filtro estricto.
        // Para pruebas, traemos todos y filtramos a los que no sean yo
        const res = await api.get('/personas/');
        const todos = res.data || [];
        const filtrados = todos.filter(p => (p.Id || p.id) !== (usuario?.id || usuario?.Id));
        setCuidadores(filtrados);
      } catch (error) {
        console.error(`Error obteniendo ${etiquetaOtraParte}s:`, error);
        setCuidadores([]);
        setErrorCuidadores('No se pudieron cargar los cuidadores. Cerrá el formulario y volvé a intentarlo.');
      } finally {
        setCargandoCuidadores(false);
      }
    };
    cargarCuidadores();
    api.get('/tarifas/').then(res => setTarifas(res.data)).catch(() => setErrorTarifas('No se pudieron cargar las tarifas. Cerrá el formulario y volvé a intentarlo.'));
  }, []);

  useEffect(() => {
    if (step !== 5) return;
    let activo = true;
    setCotizacion(null);
    setErrorCotizacion('');
    setCotizando(true);
    api.post('/tarifas/cotizar', {
      servicio: servicioSel,
      fecha_inicio: new Date(fechaInicio).toISOString(),
      fecha_fin: new Date(fechaFin).toISOString(),
    }).then(res => { if (activo) setCotizacion(res.data.precio); })
      .catch(error => { if (activo) setErrorCotizacion(error.response?.data?.detail || 'No se pudo obtener el precio.'); })
      .finally(() => { if (activo) setCotizando(false); });
    return () => { activo = false; };
  }, [step, servicioSel, fechaInicio, fechaFin]);

  const avanzar = () => setStep(s => Math.min(s + 1, 5));
  const retroceder = () => setStep(s => Math.max(s - 1, 1));

  // La fecha y hora final deben ser posteriores a las de inicio.
  const validarFechas = () => {
    const ini = new Date(fechaInicio);
    const fin = new Date(fechaFin);
    if (!fechaInicio || !fechaFin) {
      setErrorFecha('Por favor completa ambas fechas.');
      return false;
    }
    if (Number.isNaN(ini.getTime()) || Number.isNaN(fin.getTime())) {
      setErrorFecha('Por favor ingresa fechas válidas.');
      return false;
    }
    if (ini <= new Date()) {
      setErrorFecha('La fecha y hora de inicio deben ser futuras.');
      return false;
    }
    if (fin <= ini) {
      setErrorFecha('La fecha de fin debe ser posterior a la de inicio.');
      return false;
    }
    setErrorFecha('');
    return true;
  };

  const confirmar = async () => {
    if (!validarFechas() || cotizacion === null) return;
    setErrorSolicitud('');
    setCargando(true);
    try {
      const payload = {
        mascota_id:  mascotaSel,
        cuidador_id: cuidadorSel,
        fecha_inicio: new Date(fechaInicio).toISOString(),
        fecha_fin:    new Date(fechaFin).toISOString(),
        servicio:     servicioSel,
        precio_confirmado: cotizacion,
        notas:        `Contratación de ${servicioSel}.`,
        auto_aprobar: false,
      };

      const res = await api.post('/suscripciones/', payload);

      if (onGuardar) onGuardar(res.data);

      onCerrar();
      // No navegamos al chat porque la solicitud queda como 'pendiente'
    } catch (error) {
      console.error('Error al crear suscripción', error);
      const detalle = error.response?.data?.detail;
      if (error.response?.status === 409 && typeof detalle === 'string' && detalle.toLowerCase().includes('precio')) {
        setCotizacion(null);
        setErrorCotizacion('El precio cambió. Volvé al paso anterior y revisá la cotización.');
      } else {
        setErrorSolicitud(typeof detalle === 'string' ? detalle : 'No se pudo crear la solicitud. Revisá la conexión e intentá de nuevo.');
      }
    } finally {
      setCargando(false);
    }
  };

  const puedeAvanzar = () => {
    if (step === 1) return cuidadorSel !== '';
    if (step === 2) return serviciosDisponibles.some(s => s.id === servicioSel);
    if (step === 3) return mascotaSel !== '';
    if (step === 4) return !!fechaInicio && !!fechaFin && !errorFecha && !traslapeDetectado;
    return true;
  };

  const cuidadorSeleccionado = cuidadores.find(c => (c.id || c.Id) === cuidadorSel);
  const serviciosDelCuidadorString = cuidadorSeleccionado?.ServiciosOfrecidos || cuidadorSeleccionado?.servicios_ofrecidos || '';
  const ofrecidos = serviciosDelCuidadorString.split(',').map(s => s.trim()).filter(Boolean);
  const serviciosDisponibles = TODOS_LOS_SERVICIOS.filter(s => ofrecidos.includes(s.id) && tarifas.some(t => t.servicio === s.id && t.activo));

  // Títulos por paso
  const titulos = ['', `Elige un ${etiquetaOtraParte}`, 'Elige un servicio', 'Detalles del servicio', 'Fechas del servicio', 'Confirmar Solicitud'];

  return (
    <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-[var(--color-luna-900)] border border-[var(--color-luna-500)]/30 rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col h-[85vh] sm:h-auto sm:max-h-[85vh] overflow-hidden">

        {/* Cabecera */}
        <div className="flex justify-between items-center px-6 pt-6 pb-4 border-b border-white/5 relative z-10">
          <div>
            <p className="text-xs text-[var(--color-luna-300)] font-medium uppercase tracking-widest mb-1">
              Paso {step} de 5
            </p>
            <h2 className="text-xl font-bold font-['Outfit'] text-[var(--color-luna-100)]">
              {titulos[step]}
            </h2>
          </div>
          <button onClick={onCerrar} className="p-2 rounded-full bg-white/5 hover:bg-white/10 transition text-white/60">
            <X size={20} />
          </button>
        </div>

        {/* Barra de progreso */}
        <div className="h-1 bg-white/5 mx-6 rounded-full overflow-hidden">
          <div
            className="h-full bg-[var(--color-luna-300)] rounded-full transition-all duration-500"
            style={{ width: `${(step / 5) * 100}%` }}
          />
        </div>

        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">

          {/* ── PASO 1: Elegir Cuidador ── */}
          {step === 1 && (
            <div className="flex flex-col gap-4 animate-in fade-in slide-in-from-right-4 duration-300">
              {cargandoCuidadores ? (
                <div className="text-center p-4 text-white/50">Cargando {etiquetaOtraParte}s disponibles...</div>
              ) : errorCuidadores ? (
                <div role="alert" className="text-red-300 text-sm">{errorCuidadores}</div>
              ) : cuidadores.length === 0 ? (
                <div className="text-center p-4 text-white/50 bg-white/5 rounded-xl border border-white/10">No hay {etiquetaOtraParte}s disponibles en este momento.</div>
              ) : (
                cuidadores.map(cuidador => {
                  const cid    = cuidador.id || cuidador.Id;
                  const nombre = cuidador.nombre_usuario || cuidador.NombreUsuario || 'Cuidador';
                  const imagen = cuidador.foto_perfil    || cuidador.FotoPerfil;
                  return (
                    <button
                      key={cid}
                      onClick={() => { setCuidadorSel(cid); setServicioSel(''); }}
                      className={`flex items-center gap-4 p-4 rounded-2xl border transition-all duration-200 text-left
                        ${cuidadorSel === cid
                          ? 'bg-[var(--color-luna-300)]/20 border-[var(--color-luna-300)] shadow-[0_0_15px_rgba(84,172,191,0.2)]'
                          : 'bg-white/5 border-white/10 hover:bg-white/10'
                        }`}
                    >
                      {imagen ? (
                        <img src={fotoUrl(imagen)} alt={nombre} className="w-12 h-12 rounded-full object-cover border border-white/10" />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-[var(--color-luna-700)] flex items-center justify-center text-xl font-bold border border-white/10">
                          {nombre[0]}
                        </div>
                      )}
                      <div>
                        <h3 className="font-semibold text-white">{nombre}</h3>
                        <p className="text-xs text-white/60">{cuidador.servicios_ofrecidos || 'Sin servicios seleccionados'}</p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          )}

          {/* ── PASO 2: Elegir Servicio ── */}
          {step === 2 && (
            <div className="grid grid-cols-2 gap-4 animate-in fade-in slide-in-from-right-4 duration-300">
              {errorTarifas ? <div role="alert" className="col-span-2 text-red-300 text-sm">{errorTarifas}</div> : serviciosDisponibles.length === 0 ? (
                <div className="col-span-2 text-center p-4 text-white/50 bg-white/5 rounded-xl border border-white/10">
                  Este cuidador no tiene servicios disponibles. Puede que aún no haya tarifas habilitadas o que no haya seleccionado servicios en su perfil.
                </div>
              ) : (
                serviciosDisponibles.map(srv => (
                  <button
                    key={srv.id}
                    onClick={() => setServicioSel(srv.id)}
                    className={`flex flex-col items-center relative text-center p-4 rounded-2xl border transition-all duration-200
                      ${servicioSel === srv.id
                        ? 'bg-[var(--color-luna-300)]/20 border-[var(--color-luna-300)] shadow-[0_0_15px_rgba(84,172,191,0.2)]'
                        : 'bg-white/5 border-white/5 hover:border-white/20 hover:bg-white/10'
                      }`}
                  >
                    <span className="text-4xl mb-3 drop-shadow-md">{srv.icon}</span>
                    <span className={`font-semibold font-['Outfit'] mb-1 ${servicioSel === srv.id ? 'text-[var(--color-luna-100)]' : 'text-white'}`}>
                      {srv.title}
                    </span>
                    <span className="text-xs text-white/50">{srv.desc}</span>
                  </button>
                ))
              )}
            </div>
          )}

          {/* ── PASO 3: Mascota ── */}
          {step === 3 && (
            <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-right-4 duration-300 h-full justify-center">
              <div className="flex flex-col gap-6 items-center text-center">
                <label className="text-sm font-semibold uppercase tracking-wider text-[var(--color-luna-300)] mb-2">¿Para qué mascota es el servicio?</label>
                {mascotas.length === 0 ? (
                  <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-200 text-sm">
                    No tienes mascotas registradas. Agrega una primero.
                  </div>
                ) : (
                  <div className="flex flex-wrap justify-center gap-6">
                    {mascotas.map(m => {
                      const petId     = m.id || m.Id;
                      const petNombre = m.nombre || m.Nombre || 'Sin nombre';
                      const petImagen = m.url_imagen || m.UrlImagen;
                      return (
                        <button
                          key={petId}
                          onClick={() => setMascotaSel(petId)}
                          className={`flex flex-col items-center gap-4 p-6 w-36 rounded-[2rem] border-2 transition-all duration-300
                            ${mascotaSel === petId 
                              ? 'bg-[var(--color-luna-300)]/20 border-[var(--color-luna-300)] shadow-[0_0_20px_rgba(84,172,191,0.3)] scale-105' 
                              : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/20 hover:scale-105'}`}
                        >
                          {petImagen ? (
                                <FotoMascota mascotaId={m.id ?? m.Id} imagen={petImagen} alt={petNombre} className="w-20 h-20 rounded-full object-cover shadow-lg border-2 border-white/10" />
                          ) : (
                            <div className="w-20 h-20 rounded-full bg-[var(--color-luna-700)] flex items-center justify-center text-4xl shadow-lg border-2 border-white/10">🐾</div>
                          )}
                          <span className="font-semibold text-lg text-white text-center font-['Outfit']">{petNombre}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── PASO 4: Selector de Fechas ── */}
          {step === 4 && (
            <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="flex items-center gap-3 text-[var(--color-luna-300)]">
                <Calendar size={22} />
                <p className="text-sm text-white/70">
                  Define el rango de fechas en que necesitas el servicio de <strong className="text-[var(--color-luna-100)]">{servicioSel}</strong>.
                </p>
              </div>

              <div className="flex flex-col gap-4">
                <CalendarioDisponibilidad
                  ocupadas={ocupadas}
                  fechaInicio={fechaInicio}
                  fechaFin={fechaFin}
                  onSeleccionarDia={seleccionarDiaCalendario}
                />

                {/* Fecha de Inicio */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-luna-300)]">
                    Fecha y hora de inicio
                  </label>
                  <input
                    type="datetime-local"
                    value={fechaInicio}
                    min={toLocalDatetimeInput(new Date())}
                    onChange={e => {
                      setFechaInicio(e.target.value);
                      setErrorFecha('');
                    }}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm
                               focus:outline-none focus:border-[var(--color-luna-300)] focus:bg-white/10 transition
                               [color-scheme:dark]"
                  />
                </div>

                {/* Fecha de Fin */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-luna-300)]">
                    Fecha y hora de fin
                  </label>
                  <input
                    type="datetime-local"
                    value={fechaFin}
                    min={fechaInicio || toLocalDatetimeInput(new Date())}
                    onChange={e => {
                      setFechaFin(e.target.value);
                      setErrorFecha('');
                    }}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm
                               focus:outline-none focus:border-[var(--color-luna-300)] focus:bg-white/10 transition
                               [color-scheme:dark]"
                  />
                </div>

                {traslapeDetectado && (
                  <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-200 text-xs font-medium">
                    ⚠️ Ese horario choca con una reserva existente ({new Date(traslapeDetectado.fecha_inicio).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })} – {new Date(traslapeDetectado.fecha_fin).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}). Elegí otro horario.
                  </div>
                )}

                {errorFecha && (
                  <p className="text-red-400 text-xs bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2">
                    ⚠️ {errorFecha}
                  </p>
                )}

                {/* Resumen visual del rango */}
                {fechaInicio && fechaFin && !errorFecha && (
                  <div className="bg-[var(--color-luna-300)]/10 border border-[var(--color-luna-300)]/20 rounded-xl p-4 text-sm space-y-1">
                    <p className="text-white/50 text-xs uppercase tracking-wider font-semibold mb-2">Resumen del rango</p>
                    <p className="text-[var(--color-luna-100)]">
                      🟢 Inicio: <span className="font-semibold">
                        {new Date(fechaInicio).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })}
                      </span>
                    </p>
                    <p className="text-[var(--color-luna-100)]">
                      🔴 Fin: <span className="font-semibold">
                        {new Date(fechaFin).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })}
                      </span>
                    </p>
                    {(() => {
                      const totalMinutos = Math.round((new Date(fechaFin) - new Date(fechaInicio)) / 60000);
                      if (!Number.isFinite(totalMinutos) || totalMinutos <= 0) return null;
                      const dias = Math.floor(totalMinutos / 1440);
                      const horas = Math.floor((totalMinutos % 1440) / 60);
                      const minutos = totalMinutos % 60;
                      const partes = [];
                      if (dias) partes.push(`${dias} ${dias === 1 ? 'día' : 'días'}`);
                      if (horas) partes.push(`${horas} ${horas === 1 ? 'hora' : 'horas'}`);
                      if (minutos) partes.push(`${minutos} ${minutos === 1 ? 'minuto' : 'minutos'}`);
                      return (
                        <p className="text-white/60 text-xs mt-1">
                          Duración: {partes.join(' y ')}
                        </p>
                      );
                    })()}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── PASO 5: Confirmación ── */}
          {step === 5 && (
            <div className="flex flex-col items-center text-center gap-6 animate-in fade-in slide-in-from-right-4 duration-300 mt-4">
              {errorSolicitud && <p role="alert" className="rounded-xl bg-red-500/10 p-3 text-sm text-red-300">{errorSolicitud}</p>}
              <div className="w-24 h-24 rounded-full bg-[var(--color-luna-300)]/20 flex items-center justify-center relative">
                <span className="text-5xl">{TODOS_LOS_SERVICIOS.find(s => s.id === servicioSel)?.icon}</span>
                <CheckCircle2 size={32} className="text-emerald-400 bg-[var(--color-luna-900)] rounded-full absolute -bottom-2 -right-2 border-4 border-[var(--color-luna-900)]" />
              </div>
              <div>
                <h3 className="text-2xl font-bold font-['Outfit'] text-[var(--color-luna-100)] mb-1">Casi listo</h3>
                <p className="text-[var(--color-luna-300)] text-sm px-4 leading-relaxed">
                  Estás a punto de solicitar <strong>{servicioSel}</strong> para{' '}
                  <strong>{
                    (() => {
                      const sel = mascotas.find(m => (m.id || m.Id) === mascotaSel);
                      return sel ? (sel.nombre || sel.Nombre) : 'Mascota';
                    })()
                  }</strong>.<br />
                  {etiquetaOtraParte.charAt(0).toUpperCase() + etiquetaOtraParte.slice(1)}: {cuidadorSeleccionado?.nombre_usuario || cuidadorSeleccionado?.NombreUsuario}<br />
                  Inicio: {new Date(fechaInicio).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })}<br />
                  Fin: {new Date(fechaFin).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })}
                </p>
                <p className="mt-3 font-bold text-white">{cotizando ? 'Calculando precio...' : cotizacion !== null ? `Precio total: ₡${Number(cotizacion).toLocaleString('es-CR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : errorCotizacion}</p>
              </div>
              <div className="bg-amber-400/10 border border-amber-400/20 text-amber-200 text-xs p-4 rounded-2xl mx-2 text-left">
                <strong>Importante:</strong> La solicitud entrará en estado "Pendiente" hasta que el cuidador la confirme. No se realizarán cobros aún.
              </div>
            </div>
          )}
        </div>

        {/* Botones de navegación */}
        <div className="p-6 pb-10 sm:pb-6 border-t border-white/5 flex gap-3 bg-[var(--color-luna-900)]">
          {step > 1 && (
            <Button variant="secondary" onClick={retroceder} disabled={cargando} className="!w-1/3">
              Atrás
            </Button>
          )}
          {step < 5 ? (
            <Button
              variant="primary"
              onClick={() => {
                if (step === 4 && !validarFechas()) return;
                avanzar();
              }}
              disabled={!puedeAvanzar()}
              className={step > 1 ? '!w-2/3' : 'w-full'}
            >
              Siguiente
            </Button>
          ) : (
            <Button variant="primary" onClick={confirmar} disabled={cargando || cotizando || cotizacion === null} className="!w-2/3">
              {cargando ? 'Enviando...' : 'Confirmar Solicitud'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
