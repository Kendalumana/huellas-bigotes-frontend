// Una respuesta atrasada de una sesión anterior no debe cerrar la sesión actual.
export function invalidarSesionSiCorresponde(error, almacen, notificar) {
  if (error.response?.status !== 401) return false;
  const headers = error.config?.headers;
  const autorizacion = headers?.get?.('Authorization') ?? headers?.Authorization ?? headers?.authorization;
  const token = almacen.getItem('auth_token');
  if (!token || autorizacion !== `Bearer ${token}`) return false;
  almacen.removeItem('auth_token');
  notificar();
  return true;
}
