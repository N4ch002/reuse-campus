import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Solicitud, SolicitudNueva } from '../models/solicitud';

@Injectable({
  providedIn: 'root'
})
export class SolicitudesService {

  private apiUrl = 'http://localhost:3000/api/solicitudes';

  constructor(private http: HttpClient) {}

  crearSolicitud(solicitud: SolicitudNueva): Observable<Solicitud> {
    return this.http.post<Solicitud>(this.apiUrl, solicitud);
  }

  obtenerEnviadas(): Observable<Solicitud[]> {
    return this.http.get<Solicitud[]>(`${this.apiUrl}/enviadas`);
  }

  obtenerRecibidas(): Observable<Solicitud[]> {
    return this.http.get<Solicitud[]>(`${this.apiUrl}/recibidas`);
  }

  aceptar(id: number): Observable<{ mensaje: string; entregaId: number }> {
    return this.http.patch<{ mensaje: string; entregaId: number }>(`${this.apiUrl}/${id}/aceptar`, {});
  }

  rechazar(id: number): Observable<{ mensaje: string }> {
    return this.http.patch<{ mensaje: string }>(`${this.apiUrl}/${id}/rechazar`, {});
  }

  cancelar(id: number): Observable<{ mensaje: string }> {
    return this.http.patch<{ mensaje: string }>(`${this.apiUrl}/${id}/cancelar`, {});
  }
}