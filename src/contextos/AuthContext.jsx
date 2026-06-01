import React, { createContext, useContext, useState, useEffect } from 'react';

import api from '../servicios/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('auth_token') || null);
  const [usuario, setUsuario] = useState(null);
  const [cargandoAuth, setCargandoAuth] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      if (token) {
        try {
          const res = await api.get('/auth/me');
          setUsuario(res.data);
        } catch (error) {
          console.error('Error fetching user:', error);
          setToken(null);
          setUsuario(null);
          localStorage.removeItem('auth_token');
        }
      } else {
        setUsuario(null);
      }
      setCargandoAuth(false);
    };
    fetchUser();
  }, [token]);

  const login = async (username, password) => {
    try {
      const params = new URLSearchParams();
      params.append('username', username);
      params.append('password', password);
      
      const res = await api.post('/auth/login', params, {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      });
      
      const newToken = res.data.access_token;
      localStorage.setItem('auth_token', newToken);
      setToken(newToken);

      // Obtener el usuario inmediatamente para saber su rol
      try {
        const resMe = await api.get('/auth/me', {
          headers: { Authorization: `Bearer ${newToken}` }
        });
        setUsuario(resMe.data);
        return { exito: true, usuario: resMe.data };
      } catch {
        return { exito: true, usuario: null };
      }
    } catch (error) {
      return { exito: false, mensaje: error.response?.data?.detail || 'Credenciales inválidas' };
    }
  };

  const registro = async (datos) => {
    try {
      await api.post('/personas/', {
        cedula: datos.cedula || '',
        nombre_usuario: datos.username || '',
        correo_electronico: datos.email || '',
        contrasena: datos.password || '',
        telefono: datos.telefono || '',
        direccion_exacta: datos.direccion || ''
      });
      // Auto-login después de registrarse
      return await login(datos.username, datos.password);
    } catch (error) {
      return { exito: false, mensaje: error.response?.data?.detail || 'Error al registrarse' };
    }
  };

  const logout = () => {
    setToken(null);
    setUsuario(null);
    localStorage.removeItem('auth_token');
  };

  return (
    <AuthContext.Provider value={{ token, usuario, cargandoAuth, login, registro, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
