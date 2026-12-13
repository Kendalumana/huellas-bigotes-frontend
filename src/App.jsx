import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Capacitor } from '@capacitor/core';
import { App as CapacitorApp } from '@capacitor/app';
import { AuthProvider, useAuth } from './contextos/AuthContext';
import { NotificationProvider } from './contextos/NotificationContext';

// Páginas
import Login from './paginas/auth/Login';
import Registro from './paginas/auth/Registro';
import MisMascotas from './paginas/MisMascotas';
import MisSuscripciones from './paginas/MisSuscripciones';
import MisMensajes from './paginas/MisMensajes';
import Chat from './paginas/Chat';
import Perfil from './paginas/Perfil';
import AdminDashboard from './paginas/AdminDashboard';
import Navegacion from './componentes/ui/Navegacion';

// Pantalla de Carga Global (Splash Screen)
function SplashScreen() {
  return (
    <div className="min-h-screen bg-[var(--color-luna-900)] flex flex-col items-center justify-center px-6 text-[var(--color-luna-300)] gap-4">
      <div className="w-24 h-24 bg-[var(--color-luna-300)]/20 rounded-full flex items-center justify-center animate-bounce shadow-[0_0_30px_rgba(84,172,191,0.3)]">
        <span className="text-5xl drop-shadow-md">🐾</span>
      </div>
      <p className="font-['Outfit'] font-bold tracking-widest uppercase animate-pulse">Huellas & Bigotes</p>
      <div className="w-48 h-1.5 bg-white/10 rounded-full overflow-hidden">
        <div className="h-full w-1/2 bg-[var(--color-luna-300)] rounded-full animate-[loadingBar_1.4s_ease-in-out_infinite]" />
      </div>
      {/* AVISO_RENDER_COLD_START: Eliminar este bloque cuando el backend esté en un servidor permanente */}
      <p className="text-xs text-[var(--color-luna-300)]/75 text-center max-w-xs leading-relaxed">
        Conectando con el servidor... Si estuvo inactivo, puede tardar hasta 30 segundos en iniciar.
      </p>
      {/* FIN_AVISO_RENDER_COLD_START */}
      <style>{`
        @keyframes loadingBar {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}</style>
    </div>
  );
}

function ErrorConexion({ mensaje, reintentar, salir }) {
  return <div className="min-h-screen bg-[var(--color-luna-900)] text-white flex items-center justify-center p-6">
    <div role="alert" className="max-w-sm w-full bg-white/5 border border-white/10 rounded-3xl p-6 text-center space-y-4">
      <div className="text-4xl">📡</div>
      <h2 className="text-lg font-bold text-[var(--color-luna-100)]">Servidor sin respuesta</h2>
      <p className="text-sm text-white/75">{mensaje}</p>
      {/* AVISO_RENDER_COLD_START: Eliminar este bloque cuando el backend esté en un servidor permanente */}
      <p className="text-xs text-[var(--color-luna-300)]/80">
        Si el servidor estaba en reposo, puede tardar ~30 segundos en responder. Probá reintentar antes de cerrar sesión.
      </p>
      {/* FIN_AVISO_RENDER_COLD_START */}
      <div className="flex justify-center gap-3 pt-1">
        <button onClick={reintentar} className="rounded-xl bg-[var(--color-luna-300)] px-5 py-2.5 font-bold text-[var(--color-luna-900)]">Reintentar</button>
        <button onClick={salir} className="rounded-xl bg-white/10 px-4 py-2.5 text-sm text-white/80">Cerrar sesión</button>
      </div>
    </div>
  </div>;
}


// Layout para Rutas Protegidas (incluye NavBar)
function LayoutProtegido() {
  const { token, cargandoAuth, errorAuth, reintentarAuth, logout } = useAuth();
  
  if (cargandoAuth) return <SplashScreen />;
  if (errorAuth) return <ErrorConexion mensaje={errorAuth} reintentar={reintentarAuth} salir={logout} />;
  
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  
  return (
    <div className="relative">
      <Outlet />
      <Navegacion />
    </div>
  );
}

// Componente para proteger rutas sueltas (sin NavBar)
function RutaProtegida({ children, soloAdmin = false }) {
  const { token, usuario, cargandoAuth, errorAuth, reintentarAuth, logout } = useAuth();
  if (cargandoAuth) return <SplashScreen />;
  if (errorAuth) return <ErrorConexion mensaje={errorAuth} reintentar={reintentarAuth} salir={logout} />;
  if (!token) return <Navigate to="/login" replace />;
  if (soloAdmin && !usuario) return <SplashScreen />;
  if (soloAdmin && (usuario.rol || usuario.Rol || '').toLowerCase() !== 'admin') {
    const rol = (usuario.rol || usuario.Rol || '').toLowerCase();
    return <Navigate to={rol === 'cuidador' ? '/suscripciones' : '/mis-mascotas'} replace />;
  }
  return children;
}

// Componente para evitar que usuarios logueados vean el login
function RutaPublica({ children }) {
  const { token, usuario, cargandoAuth, errorAuth, reintentarAuth, logout } = useAuth();
  if (cargandoAuth) return <SplashScreen />;
  if (errorAuth) return <ErrorConexion mensaje={errorAuth} reintentar={reintentarAuth} salir={logout} />;
  if (token) {
    const rol = (usuario?.rol || usuario?.Rol || '').toLowerCase();
    if (rol === 'admin') {
      return <Navigate to="/admin" replace />;
    }
    return <Navigate to={rol === 'cuidador' ? '/suscripciones' : '/mis-mascotas'} replace />;
  }
  return children;
}

function BackButtonHandler() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const listener = CapacitorApp.addListener('backButton', () => {
      const raices = ['/login', '/registro', '/mis-mascotas', '/suscripciones', '/admin'];
      if (raices.includes(location.pathname)) {
        CapacitorApp.exitApp();
      } else {
        navigate(-1);
      }
    });
    return () => {
      listener.then(h => h.remove()).catch(() => {});
    };
  }, [location.pathname, navigate]);

  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <BrowserRouter>
          <BackButtonHandler />
          <Routes>
            {/* Rutas Públicas */}
            <Route path="/login" element={<RutaPublica><Login /></RutaPublica>} />
            <Route path="/registro" element={<RutaPublica><Registro /></RutaPublica>} />
            
            {/* Rutas Protegidas con NavBar */}
            <Route element={<LayoutProtegido />}>
              <Route path="/mis-mascotas" element={<MisMascotas />} />
              <Route path="/suscripciones" element={<MisSuscripciones />} />
              <Route path="/mensajes" element={<MisMensajes />} />
              <Route path="/perfil" element={<Perfil />} />
            </Route>
            
            {/* Rutas Protegidas sin NavBar (Full Screen) */}
            <Route path="/chat/:id" element={<RutaProtegida><Chat /></RutaProtegida>} />
            <Route path="/admin" element={<RutaProtegida soloAdmin><AdminDashboard /></RutaProtegida>} />

            {/* Redirección por defecto */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </BrowserRouter>
      </NotificationProvider>
    </AuthProvider>
  );
}
