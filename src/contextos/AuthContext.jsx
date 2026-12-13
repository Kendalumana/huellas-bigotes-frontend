import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

import api from '../servicios/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('auth_token') || null);
  const [usuario, setUsuario] = useState(() => {
    try {
      const guardado = localStorage.getItem('auth_user');
      return guardado ? JSON.parse(guardado) : null;
    } catch {
      return null;
    }
  });
  const [cargandoAuth, setCargandoAuth] = useState(true);
  const [errorAuth, setErrorAuth] = useState('');
  const [avisoSesion, setAvisoSesion] = useState('');
  const [intentoAuth, setIntentoAuth] = useState(0);
  const tokenVerificado = useRef(null);

  useEffect(() => {
    const vencida = () => {
      tokenVerificado.current = null;
      localStorage.removeItem('auth_user');
      setUsuario(null);
      setToken(null);
      setErrorAuth('');
      setCargandoAuth(false);
      setAvisoSesion('Tu sesión venció. Iniciá sesión nuevamente.');
    };
    const cambioEnOtraPestana = (event) => {
      if (event.key !== 'auth_token') return;
      const tokenActual = localStorage.getItem('auth_token');
      tokenVerificado.current = null;
      setUsuario(null);
      setErrorAuth('');
      setToken(tokenActual || null);
      setAvisoSesion(tokenActual ? '' : 'La sesión se cerró en otra pestaña.');
    };
    window.addEventListener('huellas:sesion-vencida', vencida);
    window.addEventListener('storage', cambioEnOtraPestana);
    return () => {
      window.removeEventListener('huellas:sesion-vencida', vencida);
      window.removeEventListener('storage', cambioEnOtraPestana);
    };
  }, []);

  useEffect(() => {
    let vigente = true;
    const fetchUser = async () => {
      if (token) {
        if (tokenVerificado.current === token) {
          setCargandoAuth(false);
          return;
        }
        setCargandoAuth(true);
        setErrorAuth('');
        try {
          const res = await api.get('/auth/me', { headers: { Authorization: `Bearer ${token}` } });
          if (vigente) {
            tokenVerificado.current = token;
            setUsuario(res.data);
            localStorage.setItem('auth_user', JSON.stringify(res.data));
          }
        } catch (error) {
          if (vigente && error.response?.status !== 401) {
            setErrorAuth('No se pudo conectar para verificar tu sesión. Revisá la conexión e intentá de nuevo.');
          }
        }
      } else {
        setUsuario(null);
        setErrorAuth('');
      }
      if (vigente) setCargandoAuth(false);
    };
    fetchUser();
    return () => { vigente = false; };
  }, [token, intentoAuth]);

  const login = async (username, password) => {
    try {
      const params = new URLSearchParams();
      params.append('username', username);
      params.append('password', password);
      
      const res = await api.post('/auth/login', params, {
        sinAutenticacion: true, headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });
      
      const newToken = res.data.access_token;
      const resMe = await api.get('/auth/me', {
        sinAutenticacion: true, headers: { Authorization: `Bearer ${newToken}` }
      });
      localStorage.setItem('auth_token', newToken);
      localStorage.setItem('auth_user', JSON.stringify(resMe.data));
      tokenVerificado.current = newToken;
      setUsuario(resMe.data);
      setToken(newToken);
      setErrorAuth('');
      setAvisoSesion('');
      setCargandoAuth(false);
      return { exito: true, usuario: resMe.data };
    } catch (error) {
      const detalle = error.response?.data?.detail;
      return { exito: false, mensaje: typeof detalle === 'string' ? detalle : 'No se pudo iniciar sesión. Revisá tus datos y la conexión.' };
    }
  };

  const registro = async (datos) => {
    try {
      await api.post('/personas/', {
        rol: datos.rol,
        cedula: datos.cedula || '',
        nombre_usuario: datos.username || '',
        correo_electronico: datos.email || '',
        contrasena: datos.password || '',
        telefono: datos.telefono || '',
        direccion_exacta: datos.direccion || ''
      }, { sinAutenticacion: true });
      // Auto-login después de registrarse
      return await login(datos.username, datos.password);
    } catch (error) {
      const detalle = error.response?.data?.detail;
      if (Array.isArray(detalle) && detalle.length > 0) {
        const campos = { cedula: 'Cédula', nombre_usuario: 'Nombre de usuario', correo_electronico: 'Correo', contrasena: 'Contraseña', telefono: 'Teléfono', direccion_exacta: 'Dirección', rol: 'Tipo de cuenta' };
        const campo = campos[detalle[0].loc?.at(-1)] || 'Datos';
        const mensaje = (detalle[0].msg || 'Dato inválido').replace(/^Value error, /, '');
        return { exito: false, mensaje: `${campo}: ${mensaje}` };
      }
      return { exito: false, mensaje: typeof detalle === 'string' ? detalle : 'No se pudo completar el registro. Revisá los datos y la conexión.' };
    }
  };

  const logout = () => {
    tokenVerificado.current = null;
    setToken(null);
    setUsuario(null);
    setErrorAuth('');
    setAvisoSesion('');
    setCargandoAuth(false);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth_user');
  };

  const actualizarUsuario = (datos, nuevoToken) => {
    if (nuevoToken) {
      localStorage.setItem('auth_token', nuevoToken);
      tokenVerificado.current = nuevoToken;
      setToken(nuevoToken);
    }
    setUsuario(actual => {
      const actualizado = { ...actual, ...datos };
      localStorage.setItem('auth_user', JSON.stringify(actualizado));
      return actualizado;
    });
  };

  return (
    <AuthContext.Provider value={{ token, usuario, cargandoAuth, errorAuth, avisoSesion, reintentarAuth: () => setIntentoAuth(i => i + 1), login, registro, logout, actualizarUsuario }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
