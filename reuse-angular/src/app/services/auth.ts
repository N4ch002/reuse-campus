import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

import { RespuestaLogin, UsuarioNuevo, UsuarioSesion } from '../models/usuario';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private apiUrl = 'http://localhost:3000/api/auth';

  // Usuario conectado. Es un signal: el menú se actualiza solo cuando cambia
  usuario = signal<UsuarioSesion | null>(this.leerUsuarioGuardado());

  constructor(
    private http: HttpClient,
    private router: Router
  ) {}

  login(correo: string, password: string): Observable<RespuestaLogin> {
    return this.http
      .post<RespuestaLogin>(`${this.apiUrl}/login`, { correo, password })
      .pipe(
        // Si el login sale bien, guardamos el token y el usuario
        tap((respuesta) => {
          localStorage.setItem('token', respuesta.token);
          localStorage.setItem('usuario', JSON.stringify(respuesta.usuario));
          this.usuario.set(respuesta.usuario);
        })
      );
  }

  registrar(datos: UsuarioNuevo): Observable<UsuarioSesion> {
    return this.http.post<UsuarioSesion>(`${this.apiUrl}/registro`, datos);
  }

  cerrarSesion(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
    this.usuario.set(null);
    this.router.navigate(['/login']);
  }

  estaAutenticado(): boolean {
    return this.usuario() !== null;
  }

  esAdmin(): boolean {
    return this.usuario()?.rol === 'ADMINISTRADOR';
  }

  private leerUsuarioGuardado(): UsuarioSesion | null {
    const texto = localStorage.getItem('usuario');
    return texto ? JSON.parse(texto) : null;
  }
}