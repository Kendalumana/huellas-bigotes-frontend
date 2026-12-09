export function nombreServicio(solicitud) {
  const notas = solicitud.notas ?? solicitud.Notas ?? '';
  return solicitud.servicio || solicitud.Servicio ||
    notas.match(/^Contratación de (.+?)\.(?:\s|$)/i)?.[1] || 'Servicio';
}
