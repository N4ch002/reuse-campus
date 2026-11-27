import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Publicacion, PublicacionNueva } from '../models/publicacion';

@Injectable({
  providedIn: 'root'
})
export class PublicacionesService {

  private apiUrl = 'http://localhost:3000/api/publicaciones';

  constructor(private http: HttpClient) {}

  obtenerPublicaciones(estado: string = ''): Observable<Publicacion[]> {
    const url = estado ? `${this.apiUrl}?estado=${estado}` : this.apiUrl;
    return this.http.get<Publicacion[]>(url);
  }

  obtenerMisPublicaciones(): Observable<Publicacion[]> {
    return this.http.get<Publicacion[]>(`${this.apiUrl}/mias`);
  }

  obtenerPublicacion(id: number): Observable<Publicacion> {
    return this.http.get<Publicacion>(`${this.apiUrl}/${id}`);
  }

  crearPublicacion(publicacion: PublicacionNueva): Observable<Publicacion> {
    return this.http.post<Publicacion>(this.apiUrl, publicacion);
  }

  actualizarPublicacion(id: number, publicacion: PublicacionNueva): Observable<{ mensaje: string }> {
    return this.http.put<{ mensaje: string }>(`${this.apiUrl}/${id}`, publicacion);
  }

  cancelarPublicacion(id: number): Observable<{ mensaje: string }> {
    return this.http.patch<{ mensaje: string }>(`${this.apiUrl}/${id}/cancelar`, {});
  }
}