import { ChangeDetectorRef, Component, OnInit } from '@angular/core';

import { Usuario } from '../../models/usuario';
import { UsuariosService } from '../../services/usuarios';
import { AuthService } from '../../services/auth';
import { mensajeDeError } from '../../utils/errores';

@Component({
  selector: 'app-admin-usuarios',
  imports: [],
  templateUrl: './admin-usuarios.html',
  styleUrl: './admin-usuarios.css'
})
export class AdminUsuarios implements OnInit {

  usuarios: Usuario[] = [];
  cargando = true;
  error = '';
  aviso = '';
  avisoError = '';

  constructor(
    private usuariosService: UsuariosService,
    public auth: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios(): void {
    this.cargando = true;
    this.error = '';

    this.usuariosService.obtenerUsuarios().subscribe({
      next: (datos) => {
        this.usuarios = datos;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.error = mensajeDeError(error);
        this.cargando = false;
        this.cdr.detectChanges();
      }
    });
  }

  cambiarEstado(usuario: Usuario): void {
    const estado = usuario.estado === 'ACTIVO' ? 'INACTIVO' : 'ACTIVO';
    this.guardarCambios(usuario.id, { estado });
  }

  cambiarRol(usuario: Usuario): void {
    const rol = usuario.rol === 'USUARIO' ? 'ADMINISTRADOR' : 'USUARIO';
    this.guardarCambios(usuario.id, { rol });
  }

  private guardarCambios(id: number, cambios: Partial<Pick<Usuario, 'rol' | 'estado'>>): void {
    this.aviso = '';
    this.avisoError = '';

    this.usuariosService.actualizar(id, cambios).subscribe({
      next: (respuesta) => {
        this.aviso = respuesta.mensaje;
        this.cargarUsuarios();
      },
      error: (error) => {
        this.avisoError = mensajeDeError(error);
        this.cdr.detectChanges();
      }
    });
  }
}