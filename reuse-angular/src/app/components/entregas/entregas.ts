import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DatePipe } from '@angular/common';

import { Entrega } from '../../models/entrega';
import { EntregasService } from '../../services/entregas';
import { AuthService } from '../../services/auth';
import { mensajeDeError } from '../../utils/errores';

@Component({
  selector: 'app-entregas',
  imports: [DatePipe],
  templateUrl: './entregas.html',
  styleUrl: './entregas.css'
})
export class Entregas implements OnInit {

  entregas: Entrega[] = [];
  cargando = true;
  error = '';
  aviso = '';
  avisoError = '';

  constructor(
    private entregasService: EntregasService,
    private auth: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarEntregas();
  }

  cargarEntregas(): void {
    this.cargando = true;
    this.error = '';

    this.entregasService.obtenerEntregas().subscribe({
      next: (datos) => {
        this.entregas = datos;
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

  // Solo el propietario ve el botón. El backend también lo valida.
  esPropietario(entrega: Entrega): boolean {
    return entrega.propietarioId === this.auth.usuario()?.id;
  }

  completar(entrega: Entrega): void {
    if (!confirm(`¿Confirmar que "${entrega.titulo}" fue entregado a ${entrega.receptor}?`)) {
      return;
    }

    this.aviso = '';
    this.avisoError = '';

    this.entregasService.completar(entrega.id).subscribe({
      next: (respuesta) => {
        this.aviso = respuesta.mensaje;
        this.cargarEntregas();
      },
      error: (error) => {
        this.avisoError = mensajeDeError(error);
        this.cdr.detectChanges();
      }
    });
  }
}