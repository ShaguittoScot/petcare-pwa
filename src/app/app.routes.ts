import { Routes } from '@angular/router';
import { AppShellComponent } from './layout/app-shell/app-shell.component';

export const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: '',
    component: AppShellComponent,
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard.page').then((m) => m.DashboardPageComponent),
      },
      {
        path: 'pets',
        loadChildren: () => import('./features/pets/pets.routes').then((m) => m.PETS_ROUTES),
      },
      {
        path: 'appointments',
        loadComponent: () =>
          import('./features/appointments/appointments.page').then(
            (m) => m.AppointmentsPageComponent,
          ),
      },
      {
        path: 'reminders',
        loadComponent: () =>
          import('./features/reminders/reminders.page').then((m) => m.RemindersPageComponent),
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./features/settings/settings.page').then((m) => m.SettingsPageComponent),
      },
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: '**',
        loadComponent: () =>
          import('./shared/components/not-found/not-found.page').then(
            (m) => m.NotFoundPageComponent,
          ),
      },
    ],
  },
];
