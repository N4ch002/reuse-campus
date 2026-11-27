import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';

import { Publicacion } from '../../models/publicacion';
import { PublicacionesService } from '../../services/publicaciones';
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

  // Filtro por estado ('' = todos)
  filtroEstado = new FormControl('DISPONIBLE', { nonNullable: true });

  constructor(
    private publicacionesService: PublicacionesService,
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
}