import { Routes } from '@angular/router';

export const HEALTH_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./health.page').then((m) => m.HealthPageComponent),
  },
  {
    path: 'vacunas',
    loadComponent: () => import('./vaccines.page').then((m) => m.VaccinesPageComponent),
  },
  {
    path: 'tratamientos',
    loadComponent: () => import('./treatments.page').then((m) => m.TreatmentsPageComponent),
  },
  {
    path: 'consultas',
    loadComponent: () => import('./consultations.page').then((m) => m.ConsultationsPageComponent),
  },
];
