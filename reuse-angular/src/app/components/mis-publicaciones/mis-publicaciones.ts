import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { RouterLink } from '@angular/router';

import { Publicacion } from '../../models/publicacion';
import { Solicitud } from '../../models/solicitud';
import { PublicacionesService } from '../../services/publicaciones';
import { SolicitudesService } from '../../services/solicitudes';
import { mensajeDeError } from '../../utils/errores';

@Component({
  selector: 'app-mis-publicaciones',
  imports: [DatePipe, RouterLink],
  templateUrl: './mis-publicaciones.html',
  styleUrl: './mis-publicaciones.css'
})
export class MisPublicaciones implements OnInit {

  publicaciones: Publicacion[] = [];
  solicitudesRecibidas: Solicitud[] = [];
  cargando = true;
  error = '';
  aviso = '';
  avisoError = '';

  constructor(
    private publicacionesService: PublicacionesService,
    private solicitudesService: SolicitudesService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarDatos();
  }

  // Carga mis publicaciones y luego las solicitudes que recibieron
  cargarDatos(): void {
    this.cargando = true;
    this.error = '';

    this.publicacionesService.obtenerMisPublicaciones().subscribe({
      next: (publicaciones) => {
        this.publicaciones = publicaciones;

        this.solicitudesService.obtenerRecibidas().subscribe({
          next: (solicitudes) => {
            this.solicitudesRecibidas = solicitudes;
            this.cargando = false;
            this.cdr.detectChanges();
          },
          error: (error) => this.mostrarErrorCarga(error)
        });
      },
      error: (error) => this.mostrarErrorCarga(error)
    });
  }

  // Solicitudes que pertenecen a una publicación
  solicitudesDe(publicacionId: number): Solicitud[] {
    return this.solicitudesRecibidas.filter((s) => s.publicacionId === publicacionId);
  }

  aceptar(solicitud: Solicitud): void {
    if (!confirm(`¿Aceptar la solicitud de ${solicitud.solicitante}? Las demás solicitudes pendientes serán rechazadas.`)) {
      return;
    }
    this.ejecutar(this.solicitudesService.aceptar(solicitud.id));
  }

  rechazar(solicitud: Solicitud): void {
    if (!confirm(`¿Rechazar la solicitud de ${solicitud.solicitante}?`)) {
      return;
    }
    this.ejecutar(this.solicitudesService.rechazar(solicitud.id));
  }

  cancelarPublicacion(publicacion: Publicacion): void {
    if (!confirm(`¿Cancelar la publicación "${publicacion.titulo}"?`)) {
      return;
    }
    this.ejecutar(this.publicacionesService.cancelarPublicacion(publicacion.id));
  }

  // Ejecuta una acción, muestra el mensaje del backend y recarga los datos
  private ejecutar(accion: Observable<{ mensaje: string }>): void {
    this.aviso = '';
    this.avisoError = '';

    accion.subscribe({
      next: (respuesta) => {
        this.aviso = respuesta.mensaje;
        this.cargarDatos();
      },
      error: (error) => {
        this.avisoError = mensajeDeError(error);
        this.cdr.detectChanges();
      }
    });
  }

  private mostrarErrorCarga(error: HttpErrorResponse): void {
    this.error = mensajeDeError(error);
    this.cargando = false;
    this.cdr.detectChanges();
  }
}