import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Publicacion } from '../../models/publicacion';
import { PublicacionesService } from '../../services/publicaciones';
import { SolicitudesService } from '../../services/solicitudes';
import { AuthService } from '../../services/auth';
import { mensajeDeError } from '../../utils/errores';

@Component({
  selector: 'app-publicaciones',
  imports: [DatePipe, ReactiveFormsModule],
  templateUrl: './publicaciones.html',
  styleUrl: './publicaciones.css'
})
export class Publicaciones implements OnInit {

  publicaciones: Publicacion[] = [];
  cargando = true;
  error = '';

  // Filtro por estado
  filtroEstado = new FormControl('DISPONIBLE', { nonNullable: true });
  aviso = '';
  avisoError = '';

  // Publicación en la que se está escribiendo una solicitud
  publicacionSeleccionada: number | null = null;
  mensajeSolicitud = new FormControl('', {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(5)]
  });

  constructor(
    private publicacionesService: PublicacionesService,
    private solicitudesService: SolicitudesService,
    private auth: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarPublicaciones();

    // Cada vez que cambia el filtro, se vuelve a pedir la lista
    this.filtroEstado.valueChanges.subscribe(() => this.cargarPublicaciones());
  }

  cargarPublicaciones(): void {
    this.cargando = true;
    this.error = '';

    this.publicacionesService.obtenerPublicaciones(this.filtroEstado.value).subscribe({
      next: (datos) => {
        this.publicaciones = datos;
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

  // Regla en la interfaz: solo se ofrece "Solicitar" si está DISPONIBLE y no es propia.
  // El backend vuelve a validar esto (RN18).
  puedeSolicitar(publicacion: Publicacion): boolean {
    return publicacion.estado === 'DISPONIBLE'
      && publicacion.usuarioId !== this.auth.usuario()?.id;
  }

  abrirSolicitud(id: number): void {
    this.publicacionSeleccionada = id;
    this.mensajeSolicitud.reset();
    this.aviso = '';
    this.avisoError = '';
  }

  enviarSolicitud(publicacionId: number): void {
    this.aviso = '';
    this.avisoError = '';

    if (this.mensajeSolicitud.invalid) {
      this.mensajeSolicitud.markAsTouched();
      return;
    }

    this.solicitudesService
      .crearSolicitud({ publicacionId, mensaje: this.mensajeSolicitud.value })
      .subscribe({
        next: () => {
          this.aviso = 'Solicitud enviada. Puede revisarla en "Mis solicitudes".';
          this.publicacionSeleccionada = null;
          this.cdr.detectChanges();
        },
        error: (error) => {
          this.avisoError = mensajeDeError(error);
          this.cdr.detectChanges();
        }
      });
  }
}