import { ChangeDetectorRef, Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth';
import { mensajeDeError } from '../../utils/errores';

@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './registro.html',
  styleUrl: './registro.css'
})
export class Registro {

  mensaje = '';
  error = '';

  formulario = new FormGroup({
    nombre: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3)]
    }),
    correo: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email]
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(6)]
    })
  });

  constructor(
    private auth: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  registrar(): void {
    this.mensaje = '';
    this.error = '';

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.auth.registrar(this.formulario.getRawValue()).subscribe({
      next: (usuario) => {
        this.mensaje = `Cuenta creada para ${usuario.nombre}. Ya puede iniciar sesión.`;
        this.formulario.reset();
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.error = mensajeDeError(error);
        this.cdr.detectChanges();
      }
    });
  }
}