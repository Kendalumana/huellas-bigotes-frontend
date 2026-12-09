import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contextos/AuthContext';
import api from '../../servicios/api';
import { fotoUrl } from '../../servicios/conexion';

export default function FotoMascota({ mascotaId, imagen, alt, className }) {
  const { token } = useAuth();
  const [foto, setFoto] = useState(null);
  const local = typeof imagen === 'string' &&
    (/^\/uploads\//.test(imagen) || /^https?:\/\/(localhost|127\.0\.0\.1):8000\/uploads\//.test(imagen));

  useEffect(() => {
    if (!local || !mascotaId || !token) return;
    let activa = true;
    let temporal;
    api.get(`/mascotas/${mascotaId}/imagen`, { responseType: 'blob' }).then(res => {
      if (!activa) return;
      temporal = URL.createObjectURL(res.data);
      setFoto({ mascotaId, imagen, token, url: temporal });
    }).catch(() => {});
    return () => {
      activa = false;
      if (temporal) URL.revokeObjectURL(temporal);
    };
  }, [local, mascotaId, imagen, token]);

  const src = local ? (foto?.mascotaId === mascotaId && foto.imagen === imagen && foto.token === token ? foto.url : '') : fotoUrl(imagen);
  return src ? <img src={src} alt={alt} className={className} /> : null;
}
