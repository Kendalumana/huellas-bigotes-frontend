import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Input from '../../componentes/ui/Input';
import Button from '../../componentes/ui/Button';
import { useAuth } from '../../contextos/AuthContext';
import { Mail } from 'lucide-react'; // Simula logo de Google

export default function Login() {
  const [credenciales, setCredenciales] = useState({ username: '', password: '' });
  const [errores, setErrores] = useState({});
  const [errorGlobal, setErrorGlobal] = useState('');
  const [cargando, setCargando] = useState(false);
  const { login, avisoSesion } = useAuth();
  const navigate = useNavigate();

  const actualizar = (e) => {
    setCredenciales({ ...credenciales, [e.target.name]: e.target.value });
    setErrores({ ...errores, [e.target.name]: '' });
    setErrorGlobal('');
  };

  const validar = () => {
    const nuevosErrores = {};
    if (!credenciales.username.trim()) nuevosErrores.username = 'El usuario es requerido';
    if (!credenciales.password) nuevosErrores.password = 'La contraseña es requerida';
    return nuevosErrores;
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();
    const fallos = validar();
    if (Object.keys(fallos).length > 0) {
      setErrores(fallos);
      return;
    }

    setCargando(true);
    const res = await login(credenciales.username.trim(), credenciales.password);
    setCargando(false);

    if (res.exito) {
      const rol = (res.usuario?.Rol || res.usuario?.rol || '').toLowerCase();
      if (rol === 'admin') {
        navigate('/admin');
      } else if (rol === 'cuidador') {
        navigate('/suscripciones');
      } else {
        navigate('/mis-mascotas');
      }
    } else {
      setErrorGlobal(res.mensaje);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[var(--color-luna-900)] flex flex-col items-center justify-center p-6 text-white overflow-y-auto">
      
      {/* Toast Error Global */}
      <div className={`fixed top-10 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 w-[90%] max-w-sm ${errorGlobal ? 'translate-y-0 opacity-100' : '-translate-y-20 opacity-0 pointer-events-none'}`}>
        <div className="bg-red-500 text-white px-6 py-3 rounded-2xl shadow-xl font-medium text-center text-sm">
          {errorGlobal}
        </div>
      </div>

      <div className="w-full max-w-sm flex flex-col gap-6 py-4">
        {/* Header */}
        <div className="text-center flex flex-col items-center">
          <div className="w-16 h-16 rounded-3xl bg-[var(--color-luna-300)]/20 flex items-center justify-center mb-4">
            <span className="text-3xl">🐾</span>
          </div>
          <h1 className="text-3xl font-bold font-['Outfit'] text-[var(--color-luna-100)] mb-2">¡Hola de nuevo!</h1>
          <p className="text-[var(--color-luna-300)] font-light">Ingresa a tu cuenta para continuar</p>
          {avisoSesion && <p role="status" className="mt-3 text-sm text-amber-200">{avisoSesion}</p>}
        </div>

        {/* Formulario */}
        <form onSubmit={manejarEnvio} className="flex flex-col gap-5">
          <Input 
            label="Usuario o Correo" 
            name="username" 
            value={credenciales.username} 
            onChange={actualizar} 
            placeholder="Ej: juanperez" 
            error={errores.username}
          />
          <Input 
            label="Contraseña" 
            name="password" 
            value={credenciales.password} 
            onChange={actualizar} 
            placeholder="••••••••" 
            isPassword={true}
            error={errores.password}
          />

          <div className="flex justify-end mt-[-10px]">
            <Button variant="ghost" className="!w-auto !text-xs !py-1">
              ¿Olvidaste tu contraseña?
            </Button>
          </div>

          <Button type="submit" disabled={cargando} className="mt-2">
            {cargando ? 'Verificando...' : 'Entrar'}
          </Button>
          {cargando && (
            <div className="space-y-2 pt-1">
              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full w-1/2 bg-[var(--color-luna-300)] rounded-full animate-pulse" />
              </div>
              {/* AVISO_RENDER_COLD_START: Eliminar este bloque cuando el backend esté en un servidor permanente */}
              <p className="text-xs text-center text-[var(--color-luna-300)]/80">
                Conectando con el servidor... Puede tardar hasta 30 segundos si estuvo inactivo.
              </p>
              {/* FIN_AVISO_RENDER_COLD_START */}
            </div>
          )}
        </form>

        {/* Separador */}
        <div className="flex items-center gap-4 w-full">
          <div className="flex-1 h-px bg-white/10"></div>
          <span className="text-xs font-medium text-white/40 uppercase tracking-widest">O</span>
          <div className="flex-1 h-px bg-white/10"></div>
        </div>

        {/* Google (Próximamente) */}
        <div className="relative">
          <Button variant="google" disabled={true} className="!opacity-70 border-dashed">
            <Mail size={20} className="mr-2" /> Continuar con Google
          </Button>
          <div className="absolute -top-3 -right-2 bg-[var(--color-luna-300)] text-[var(--color-luna-900)] text-[10px] font-bold px-2 py-0.5 rounded-full shadow-lg rotate-12">
            ¡Próximamente!
          </div>
        </div>

        {/* Crear cuenta */}
        <div className="text-center mt-4 text-sm">
          <span className="text-white/60">¿No tienes cuenta? </span>
          <button onClick={() => navigate('/registro')} className="text-[var(--color-luna-300)] font-semibold hover:underline">
            Regístrate aquí
          </button>
        </div>
      </div>
    </div>
  );
}
