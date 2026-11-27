import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';

import { Solicitud } from '../../models/solicitud';
import { SolicitudesService } from '../../services/solicitudes';
import { mensajeDeError } from '../../utils/errores';

@Component({
  selector: 'app-mis-solicitudes',
  imports: [DatePipe],
  templateUrl: './mis-solicitudes.html',
  styleUrl: './mis-solicitudes.css'
})
export class MisSolicitudes implements OnInit {

  solicitudes: Solicitud[] = [];
  cargando = true;
  error = '';
  aviso = '';
  avisoError = '';

  constructor(
    private solicitudesService: SolicitudesService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarSolicitudes();
  }

  cargarSolicitudes(): void {
    this.cargando = true;
    this.error = '';

    this.solicitudesService.obtenerEnviadas().subscribe({
      next: (datos) => {
        this.solicitudes = datos;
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

  cancelar(solicitud: Solicitud): void {
    if (!confirm(`¿Cancelar su solicitud para "${solicitud.titulo}"?`)) {
      return;
    }

    this.aviso = '';
    this.avisoError = '';

    this.solicitudesService.cancelar(solicitud.id).subscribe({
      next: (respuesta) => {
        this.aviso = respuesta.mensaje;
        this.cargarSolicitudes();
      },
      error: (error) => {
        this.avisoError = mensajeDeError(error);
        this.cdr.detectChanges();
      }
    });
  }
}