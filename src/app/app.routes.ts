import { Routes } from '@angular/router';
import { AppShellComponent } from './layout/app-shell/app-shell.component';

export const routes: Routes = [
  {
    path: 'cuenta/acceso',
    loadComponent: () => import('./features/account/login.page').then((m) => m.LoginPageComponent),
  },
  {
    path: 'cuenta/registro',
    loadComponent: () =>
      import('./features/account/register.page').then((m) => m.RegisterPageComponent),
  },
  {
    path: 'cuenta/recuperar',
    loadComponent: () =>
      import('./features/account/forgot-password.page').then((m) => m.ForgotPasswordPageComponent),
  },
  {
    path: 'auth',
    children: [
      { path: 'login', redirectTo: '/cuenta/acceso', pathMatch: 'full' },
      { path: 'register', redirectTo: '/cuenta/registro', pathMatch: 'full' },
      { path: 'forgot-password', redirectTo: '/cuenta/recuperar', pathMatch: 'full' },
      { path: '', redirectTo: '/cuenta/acceso', pathMatch: 'full' },
    ],
  },
  {
    path: '',
    component: AppShellComponent,
    children: [
      {
        path: 'inicio',
        loadComponent: () => import('./features/home/home.page').then((m) => m.HomePageComponent),
      },
      {
        path: 'mascotas',
        loadChildren: () => import('./features/pets/pets.routes').then((m) => m.PETS_ROUTES),
      },
      {
        path: 'salud',
        loadChildren: () => import('./features/health/health.routes').then((m) => m.HEALTH_ROUTES),
      },
      {
        path: 'recordatorios',
        loadComponent: () =>
          import('./features/reminders/reminders.page').then((m) => m.RemindersPageComponent),
      },
      {
        path: 'cuenta',
        loadComponent: () =>
          import('./features/account/account.page').then((m) => m.AccountPageComponent),
      },
      { path: 'dashboard', redirectTo: 'inicio', pathMatch: 'full' },
      { path: 'pets', redirectTo: 'mascotas', pathMatch: 'prefix' },
      { path: 'appointments', redirectTo: 'salud/consultas', pathMatch: 'full' },
      { path: 'reminders', redirectTo: 'recordatorios', pathMatch: 'full' },
      { path: 'settings', redirectTo: 'cuenta', pathMatch: 'full' },
      {
        path: '',
        redirectTo: 'inicio',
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
