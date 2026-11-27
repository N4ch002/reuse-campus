import { EstadoPublicacion } from './publicacion';

export type EstadoSolicitud = 'PENDIENTE' | 'ACEPTADA' | 'RECHAZADA' | 'CANCELADA';

export interface Solicitud {
  id: number;
  publicacionId: number;
  solicitanteId: number;
  mensaje: string;
  fechaSolicitud: string;
  estado: EstadoSolicitud;
  titulo?: string;
  estadoPublicacion?: EstadoPublicacion;
  propietario?: string;
  solicitante?: string;
}

export interface SolicitudNueva {
  publicacionId: number;
  mensaje: string;
}