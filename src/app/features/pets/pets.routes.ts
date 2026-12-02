import { Routes } from '@angular/router';

export const PETS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pet-list.page').then((m) => m.PetListPageComponent),
  },
  {
    path: 'new',
    loadComponent: () => import('./pet-form.page').then((m) => m.PetFormPageComponent),
  },
  {
    path: ':petId',
    loadComponent: () => import('./pet-detail.page').then((m) => m.PetDetailPageComponent),
  },
  {
    path: ':petId/edit',
    loadComponent: () => import('./pet-form.page').then((m) => m.PetFormPageComponent),
  },
  {
    path: ':petId/history',
    loadComponent: () =>
      import('../medical-history/medical-history.page').then((m) => m.MedicalHistoryPageComponent),
  },
  {
    path: ':petId/vaccines',
    loadComponent: () => import('../vaccines/vaccines.page').then((m) => m.VaccinesPageComponent),
  },
  {
    path: ':petId/treatments',
    loadComponent: () =>
      import('../treatments/treatments.page').then((m) => m.TreatmentsPageComponent),
  },
  {
    path: ':petId/appointments',
    loadComponent: () =>
      import('../appointments/appointments.page').then((m) => m.AppointmentsPageComponent),
  },
  {
    path: ':petId/feeding',
    loadComponent: () => import('../feeding/feeding.page').then((m) => m.FeedingPageComponent),
  },
  {
    path: ':petId/routines',
    loadComponent: () => import('../routines/routines.page').then((m) => m.RoutinesPageComponent),
  },
  {
    path: ':petId/weight',
    loadComponent: () => import('../weight/weight.page').then((m) => m.WeightPageComponent),
  },
];
