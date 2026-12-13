import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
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
    <div className="min-h-screen bg-[var(--color-luna-900)] flex flex-col items-center justify-center text-[var(--color-luna-300)]">
      <div className="w-24 h-24 bg-[var(--color-luna-300)]/20 rounded-full flex items-center justify-center mb-6 animate-bounce shadow-[0_0_30px_rgba(84,172,191,0.3)]">
        <span className="text-5xl drop-shadow-md">🐾</span>
      </div>
      <p className="font-['Outfit'] font-bold tracking-widest uppercase animate-pulse">Huellas & Bigotes</p>
    </div>
  );
}

function ErrorConexion({ mensaje, reintentar, salir }) {
  return <div className="min-h-screen bg-[var(--color-luna-900)] text-white flex items-center justify-center p-6">
    <div role="alert" className="max-w-sm text-center space-y-4">
      <p>{mensaje}</p>
      <div className="flex justify-center gap-4">
        <button onClick={reintentar} className="rounded-xl bg-[var(--color-luna-300)] px-4 py-2 font-bold text-[var(--color-luna-900)]">Reintentar</button>
        <button onClick={salir} className="rounded-xl bg-white/10 px-4 py-2">Cerrar sesión</button>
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

export default function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <BrowserRouter>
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
