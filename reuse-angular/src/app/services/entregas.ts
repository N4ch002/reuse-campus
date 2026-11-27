import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { Entrega } from '../models/entrega';

@Injectable({
  providedIn: 'root'
})
export class EntregasService {

  private apiUrl = 'http://localhost:3000/api/entregas';

  constructor(private http: HttpClient) {}

  obtenerEntregas(): Observable<Entrega[]> {
    return this.http.get<Entrega[]>(this.apiUrl);
  }

  completar(id: number): Observable<{ mensaje: string }> {
    return this.http.patch<{ mensaje: string }>(`${this.apiUrl}/${id}/completar`, {});
  }
}