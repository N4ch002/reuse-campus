export type Modalidad = 'DONACION' | 'INTERCAMBIO';
export type EstadoPublicacion = 'DISPONIBLE' | 'RESERVADA' | 'ENTREGADA' | 'CANCELADA';

export interface Publicacion {
  id: number;
  titulo: string;
  descripcion: string;
  categoria: string;
  modalidad: Modalidad;
  estado: EstadoPublicacion;
  fechaPublicacion: string;
  usuarioId: number;
  propietario?: string;
  solicitudesPendientes?: number;
}

export type PublicacionNueva = Pick<Publicacion, 'titulo' | 'descripcion' | 'categoria' | 'modalidad'>;