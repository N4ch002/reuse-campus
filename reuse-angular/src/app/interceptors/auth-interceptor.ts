import { HttpInterceptorFn } from '@angular/common/http';

// Agrega el token a todas las peticiones que salen hacia la API
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token');

  if (token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }

  return next(req);
};