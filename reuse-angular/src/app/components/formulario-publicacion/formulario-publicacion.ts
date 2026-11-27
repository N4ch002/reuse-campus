import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Modalidad } from '../../models/publicacion';
import { PublicacionesService } from '../../services/publicaciones';
import { mensajeDeError } from '../../utils/errores';

@Component({
  selector: 'app-formulario-publicacion',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './formulario-publicacion.html',
  styleUrl: './formulario-publicacion.css'
})
export class FormularioPublicacion implements OnInit {

  idPublicacion = 0;
  mensaje = '';
  error = '';

  categorias = ['Libros', 'Electronica', 'Calculadoras', 'Accesorios', 'Materiales', 'Otros'];

  formulario = new FormGroup({
    titulo: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(3), Validators.maxLength(120)]
    }),
    descripcion: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(10)]
    }),
    categoria: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    modalidad: new FormControl<Modalidad>('DONACION', {
      nonNullable: true,
      validators: [Validators.required]
    })
  });

  constructor(
    private publicacionesService: PublicacionesService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Si la URL trae un id, el formulario es de edición
    this.idPublicacion = Number(this.route.snapshot.paramMap.get('id'));

    if (this.idPublicacion) {
      this.publicacionesService.obtenerPublicacion(this.idPublicacion).subscribe({
        next: (publicacion) => {
          this.formulario.patchValue(publicacion);
          this.cdr.detectChanges();
        },
        error: (error) => {
          this.error = mensajeDeError(error);
          this.cdr.detectChanges();
        }
      });
    }
  }

  guardar(): void {
    this.mensaje = '';
    this.error = '';

    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const datos = this.formulario.getRawValue();

    if (this.idPublicacion) {
      this.publicacionesService.actualizarPublicacion(this.idPublicacion, datos).subscribe({
        next: () => this.router.navigate(['/mis-publicaciones']),
        error: (error) => {
          this.error = mensajeDeError(error);
          this.cdr.detectChanges();
        }
      });
    } else {
      this.publicacionesService.crearPublicacion(datos).subscribe({
        next: (creada) => {
          this.mensaje = `Publicación "${creada.titulo}" creada correctamente.`;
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
}