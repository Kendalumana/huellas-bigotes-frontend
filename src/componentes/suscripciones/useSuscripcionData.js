import { useState, useEffect } from 'react';
import api from '../../servicios/api';

export function useSuscripcionData(suscripcionId) {
  const [cargando, setCargando] = useState(true);
  const [datos, setDatos] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!suscripcionId) return;

    const cargar = async () => {
      setCargando(true);
      setError(null);
      try {
        const resSusc = await api.get(`/suscripciones/${suscripcionId}`);
        const susc = resSusc.data;

        const cuidadorId = susc.CuidadorId || susc.cuidador_id;
        const duenoId    = susc.DuenoId    || susc.dueno_id;
        const mascotaId  = susc.MascotaId  || susc.mascota_id;

        const [resCuidador, resDueno, resMascota] = await Promise.all([
          api.get(`/personas/${cuidadorId}`).catch(() => ({ data: null })),
          api.get(`/personas/${duenoId}`).catch(() => ({ data: null })),
          api.get(`/mascotas/${mascotaId}`).catch(() => ({ data: null })),
        ]);

        setDatos({
          suscripcion: susc,
          cuidador: resCuidador.data,
          dueno: resDueno.data,
          mascota: resMascota.data,
        });
      } catch (err) {
        console.error('Error cargando detalles de suscripción', err);
        setError('No se pudieron cargar los detalles. Intenta de nuevo.');
      } finally {
        setCargando(false);
      }
    };
    
    cargar();
  }, [suscripcionId]);

  return { cargando, datos, error };
}
