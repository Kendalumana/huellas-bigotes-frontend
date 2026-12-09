import { fotoUrl } from '../servicios/conexion.js';
import React, { useState, useEffect } from 'react';
import { User, LogOut, Edit3, CreditCard, Save, X, ChevronRight } from 'lucide-react';
import { useAuth } from '../contextos/AuthContext';
import Button from '../componentes/ui/Button';
import Input from '../componentes/ui/Input';
import ServiciosCuidador from '../componentes/suscripciones/ServiciosCuidador';
import api from '../servicios/api';

export default function Perfil() {
  const { logout, usuario, actualizarUsuario } = useAuth();
  const [editando, setEditando] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [errorPerfil, setErrorPerfil] = useState('');
  
  const [perfil, setPerfil] = useState({
    nombre: '',
    email: '',
    telefono: '',
    direccion: '',
    cedula: '',
  });

  const [form, setForm] = useState({ ...perfil });

  useEffect(() => {
    if (usuario) {
      // El backend FastAPI devuelve los campos en snake_case
      // Cubrimos múltiples variantes posibles para mayor robustez
      const datos = {
        nombre: usuario.nombre || usuario.nombre_usuario || usuario.username || 'Usuario',
        email: usuario.correo_electronico || usuario.correo || usuario.email || '',
        telefono: usuario.telefono || '',
        direccion: usuario.direccion_exacta || usuario.direccion || `${usuario.provincia || ''} ${usuario.canton || ''}`.trim() || '',
        cedula: usuario.cedula || '',
        foto: usuario.foto_perfil || '',
      };
      setPerfil(datos);
      if (!editando) setForm(datos);
    }
  }, [usuario]);

  const manejarEdicion = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const guardarPerfil = async () => {
    const uid = usuario?.id || usuario?.Id;
    if (!uid) return;
    
    setErrorPerfil('');
    setCargando(true);
    try {
      const res = await api.put(`/personas/${uid}`, {
        nombre_usuario: form.nombre.trim(),
        correo_electronico: form.email.trim(),
        telefono: form.telefono,
        direccion_exacta: form.direccion
      });
      const { access_token, ...datos } = res.data;
      actualizarUsuario(datos, access_token);
      setPerfil(prev => ({ ...prev, nombre: datos.nombre_usuario, email: datos.correo_electronico, telefono: datos.telefono || '', direccion: datos.direccion_exacta || '' }));
      setEditando(false);
    } catch (error) {
      console.error('Error actualizando perfil', error);
      const detalle = error.response?.data?.detail;
      setErrorPerfil(typeof detalle === 'string' ? detalle : 'No se pudo guardar. Revisá el usuario, el correo y la conexión.');
    } finally {
      setCargando(false);
    }
  };

  const subirFoto = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    const uid = usuario?.id || usuario?.Id;
    if (!file || !uid) return;
    setErrorPerfil('');
    setCargando(true);
    const formData = new FormData();
    formData.append('file', file);
    
    try {
      const res = await api.post(`/personas/${uid}/foto`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      // El backend devuelve la URL o la ruta de la imagen
      const urlFoto = res.data.url_imagen || res.data.url || res.data;
      setPerfil(prev => ({ ...prev, foto: urlFoto }));
      actualizarUsuario({ foto_perfil: urlFoto });
    } catch (error) {
      console.error('Error subiendo foto', error);
      const detalle = error.response?.data?.detail;
      setErrorPerfil(typeof detalle === 'string' ? detalle : 'No se pudo subir la imagen. Revisá el archivo y la conexión.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-luna-900)] text-white relative pb-28">
      
      {/* Header Profile */}
      <header className="pt-10 pb-6 px-6 relative bg-[var(--color-luna-900)]/80 backdrop-blur-xl border-b border-white/5 flex flex-col items-center">
  

        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-[var(--color-luna-500)] to-[var(--color-luna-300)] flex items-center justify-center p-1 mb-4 shadow-[0_0_20px_rgba(84,172,191,0.3)]">
            <div className="w-full h-full rounded-full bg-[var(--color-luna-900)] flex items-center justify-center overflow-hidden">
              {perfil.foto ? (
                <img src={fotoUrl(perfil.foto)} alt="Perfil" className="w-full h-full object-cover" />
              ) : (
                <User size={40} className="text-[var(--color-luna-300)]" />
              )}
            </div>
          </div>
          {editando && (
            <label className="absolute bottom-4 right-0 w-8 h-8 bg-[var(--color-luna-300)] rounded-full flex items-center justify-center border-2 border-[var(--color-luna-900)] shadow-lg hover:scale-110 transition cursor-pointer">
              <input type="file" className="hidden" accept="image/jpeg,image/png,image/webp,image/gif" onChange={subirFoto} disabled={cargando} />
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--color-luna-900)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>
            </label>
          )}
        </div>
        
        <h1 className="text-2xl font-bold font-['Outfit'] text-[var(--color-luna-100)]">
          {perfil.nombre}
        </h1>
        <p className="text-[var(--color-luna-300)] text-sm font-light mt-1">{perfil.email || 'Dueño de Mascota'}</p>
        {perfil.cedula && (
          <span className="mt-2 text-[10px] bg-white/5 border border-white/10 text-white/40 px-3 py-1 rounded-full tracking-widest font-medium">
            Cédula: {perfil.cedula}
          </span>
        )}
      </header>

      {/* Contenido Principal */}
      <main className="p-6 max-w-lg mx-auto flex flex-col gap-8 mt-2 animate-in fade-in slide-in-from-bottom-4 duration-300">
        
        {/* Sección 1: Datos Personales (Vista / Edición) */}
        <section>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm uppercase tracking-widest font-semibold text-white/50">Datos Personales</h2>
            {!editando && (
              <button onClick={() => setEditando(true)} className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-luna-300)] hover:text-[var(--color-luna-100)] transition">
                <Edit3 size={14} /> Editar
              </button>
            )}
          </div>

          {editando ? (
            <div className="flex flex-col gap-4 bg-white/5 p-5 rounded-3xl border border-white/10">
              {errorPerfil && <p role="alert" className="text-sm text-red-300">{errorPerfil}</p>}
              <Input label="Nombre de usuario" name="nombre" value={form.nombre} onChange={manejarEdicion} />
              <Input label="Correo Electrónico" type="email" name="email" value={form.email} onChange={manejarEdicion} />
              <Input label="Teléfono" type="tel" name="telefono" value={form.telefono} onChange={manejarEdicion} />
              <div className="flex flex-col gap-1.5 w-full">
                <label className="text-xs font-semibold uppercase tracking-wider text-[var(--color-luna-300)]">Dirección Exacta</label>
                <textarea
                  name="direccion"
                  value={form.direccion}
                  onChange={manejarEdicion}
                  rows={3}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-sm text-white focus:outline-none focus:border-[var(--color-luna-300)] transition resize-none"
                />
              </div>
              
              <div className="flex gap-3 mt-2">
                <Button variant="secondary" onClick={() => { setForm(perfil); setErrorPerfil(''); setEditando(false); }} disabled={cargando} className="!w-1/2 !py-3">
                  <X size={18} /> Cancelar
                </Button>
                <Button variant="primary" onClick={guardarPerfil} disabled={cargando} className="!w-1/2 !py-3">
                  {cargando ? 'Guardando...' : <><Save size={18} /> Guardar</>}
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-0 bg-white/5 rounded-3xl border border-white/10 overflow-hidden">
              <div className="px-5 py-4 border-b border-white/5">
                <p className="text-[10px] uppercase tracking-wider text-[var(--color-luna-300)] font-semibold mb-1">Nombre / Usuario</p>
                <p className="text-[15px] font-medium">{perfil.nombre || <span className="text-white/30 italic text-sm">No especificado</span>}</p>
              </div>
              <div className="px-5 py-4 border-b border-white/5">
                <p className="text-[10px] uppercase tracking-wider text-[var(--color-luna-300)] font-semibold mb-1">Correo</p>
                <p className="text-[15px] font-medium">{perfil.email || <span className="text-white/30 italic text-sm">No especificado</span>}</p>
              </div>
              <div className="px-5 py-4 border-b border-white/5">
                <p className="text-[10px] uppercase tracking-wider text-[var(--color-luna-300)] font-semibold mb-1">Teléfono</p>
                <p className="text-[15px] font-medium">{perfil.telefono || <span className="text-white/30 italic text-sm">No especificado</span>}</p>
              </div>
              <div className="px-5 py-4">
                <p className="text-[10px] uppercase tracking-wider text-[var(--color-luna-300)] font-semibold mb-1">Dirección</p>
                <p className="text-[15px] font-medium text-white/80 leading-relaxed">{perfil.direccion || <span className="text-white/30 italic text-sm">No especificada</span>}</p>
              </div>
            </div>
          )}
        </section>

        {!editando && usuario?.rol === 'cuidador' && <ServiciosCuidador />}

        {/* Sección 2: Configuración (Tarjetas/Proximamente) */}
        {!editando && (
          <section>
            <h2 className="text-sm uppercase tracking-widest font-semibold text-white/50 mb-4">Pagos y Facturación</h2>
            <div className="bg-white/5 rounded-3xl border border-white/10 overflow-hidden flex flex-col">
              
              {/* Opción 1: Métodos de Pago */}
              <button disabled className="w-full flex items-center justify-between px-5 py-5 border-b border-white/5 hover:bg-white/5 transition opacity-70 group relative overflow-hidden">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[var(--color-luna-300)]/20 flex items-center justify-center">
                    <CreditCard size={20} className="text-[var(--color-luna-300)]" />
                  </div>
                  <div className="flex flex-col items-start">
                    <span className="font-semibold text-white">Métodos de Pago</span>
                    <span className="text-xs text-white/40">Tarjetas, SINPE...</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[9px] bg-[var(--color-luna-300)] text-[var(--color-luna-900)] font-bold px-2 py-1 rounded-full tracking-widest uppercase">Próximamente</span>
                  <ChevronRight size={20} className="text-white/20" />
                </div>
              </button>
              
            </div>
          </section>
        )}

        {/* Botón de Cerrar Sesión */}
        {!editando && (
          <div className="mt-4">
            <button 
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 p-4 rounded-2xl bg-red-500/10 text-red-400 font-semibold border border-red-500/20 hover:bg-red-500/20 hover:text-red-300 transition-colors active:scale-95"
            >
              <LogOut size={20} />
              Cerrar Sesión
            </button>
          </div>
        )}

      </main>
    </div>
  );
}
