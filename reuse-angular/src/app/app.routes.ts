import { Routes } from '@angular/router';

import { Login } from './components/login/login';
import { Registro } from './components/registro/registro';
import { Publicaciones } from './components/publicaciones/publicaciones';
import { FormularioPublicacion } from './components/formulario-publicacion/formulario-publicacion';
import { MisPublicaciones } from './components/mis-publicaciones/mis-publicaciones';
import { MisSolicitudes } from './components/mis-solicitudes/mis-solicitudes';
import { Entregas } from './components/entregas/entregas';
import { AdminUsuarios } from './components/admin-usuarios/admin-usuarios';
import { authGuard, adminGuard } from './guards/auth-guard';

export const routes: Routes = [
  { path: '', redirectTo: 'publicaciones', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'registro', component: Registro },
  { path: 'publicaciones', component: Publicaciones, canActivate: [authGuard] },
  { path: 'nueva-publicacion', component: FormularioPublicacion, canActivate: [authGuard] },
  { path: 'editar-publicacion/:id', component: FormularioPublicacion, canActivate: [authGuard] },
  { path: 'mis-publicaciones', component: MisPublicaciones, canActivate: [authGuard] },
  { path: 'mis-solicitudes', component: MisSolicitudes, canActivate: [authGuard] },
  { path: 'entregas', component: Entregas, canActivate: [authGuard] },
  { path: 'admin/usuarios', component: AdminUsuarios, canActivate: [authGuard, adminGuard] },
  { path: '**', redirectTo: 'publicaciones' }
];