import { Routes } from '@angular/router';

export const PETS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pet-list.page').then((m) => m.PetListPageComponent),
  },
  {
    path: 'nueva',
    loadComponent: () => import('./pet-form.page').then((m) => m.PetFormPageComponent),
  },
  {
    path: 'new',
    redirectTo: 'nueva',
    pathMatch: 'full',
  },
  {
    path: ':petId',
    loadComponent: () => import('./pet-detail.page').then((m) => m.PetDetailPageComponent),
  },
  {
    path: ':petId/editar',
    loadComponent: () => import('./pet-form.page').then((m) => m.PetFormPageComponent),
  },
  {
    path: ':petId/edit',
    redirectTo: ':petId/editar',
    pathMatch: 'full',
  },
  {
    path: ':petId/salud',
    loadChildren: () => import('../health/health.routes').then((m) => m.HEALTH_ROUTES),
  },
  {
    path: ':petId/vaccines',
    redirectTo: ':petId/salud/vacunas',
    pathMatch: 'full',
  },
  {
    path: ':petId/treatments',
    redirectTo: ':petId/salud/tratamientos',
    pathMatch: 'full',
  },
  {
    path: ':petId/appointments',
    redirectTo: ':petId/salud/consultas',
    pathMatch: 'full',
  },
  {
    path: ':petId/history',
    redirectTo: ':petId/salud/consultas',
    pathMatch: 'full',
  },
];
