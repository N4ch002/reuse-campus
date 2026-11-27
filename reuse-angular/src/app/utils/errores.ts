import { HttpErrorResponse } from '@angular/common/http';

export function mensajeDeError(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return 'No fue posible comunicarse con la API. Verifique que el servidor esté encendido.';
  }
  return error.error?.mensaje ?? 'Ocurrió un error inesperado.';
}