import { EstadoPublicacion } from './publicacion';

export interface Entrega {
  id: number;
  publicacionId: number;
  solicitudId: number;
  propietarioId: number;
  receptorId: number;
  fechaAcuerdo: string;
  fechaEntrega: string | null;
  estado: 'PENDIENTE' | 'COMPLETADA';
  titulo: string;
  estadoPublicacion: EstadoPublicacion;
  propietario: string;
  receptor: string;
}