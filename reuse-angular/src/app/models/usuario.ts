export type Rol = 'USUARIO' | 'ADMINISTRADOR';

export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: Rol;
  estado: 'ACTIVO' | 'INACTIVO';
}

// Datos del usuario que inició sesión (lo que devuelve el login)
export type UsuarioSesion = Omit<Usuario, 'estado'>;

export interface RespuestaLogin {
  token: string;
  usuario: UsuarioSesion;
}

export interface UsuarioNuevo {
  nombre: string;
  correo: string;
  password: string;
}