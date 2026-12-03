import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { AuthService } from './core/auth/auth.service';
import { PetDetailPageComponent } from './features/pets/pet-detail.page';

describe('App Routes & MVP Navigation (Etapa 6B y Fase 9)', () => {
  const isAuthenticatedSignal = signal(true);

  beforeEach(async () => {
    isAuthenticatedSignal.set(true);
    await TestBed.configureTestingModule({
      providers: [
        provideNoopAnimations(),
        provideRouter(routes, withComponentInputBinding()),
        {
          provide: AuthService,
          useValue: {
            user: signal(null),
            isAuthenticated: isAuthenticatedSignal,
            waitForAuthReady: async () => undefined,
          },
        },
      ],
    }).compileComponents();
  });

  it('redirects root path "" to /inicio', async () => {
    const harness = await RouterTestingHarness.create('/');
    const router = TestBed.inject(Router);

    expect(router.url).toBe('/inicio');
    expect(harness.routeNativeElement?.querySelector('pc-home-page')).toBeTruthy();
  });

  it('renders NotFoundPageComponent inside AppShell for unknown URLs and returns to /inicio', async () => {
    const harness = await RouterTestingHarness.create('/ruta-que-no-existe');
    const router = TestBed.inject(Router);
    const content = harness.routeNativeElement?.textContent ?? '';

    expect(harness.routeNativeElement?.querySelector('pc-not-found-page')).toBeTruthy();
    expect(harness.routeNativeElement?.querySelectorAll('pc-not-found-page svg').length).toBe(2);
    expect(content).toContain('Página no encontrada');

    const backLink = harness.routeNativeElement?.querySelector(
      'pc-not-found-page a[href="/inicio"]',
    ) as HTMLAnchorElement | null;
    expect(backLink).toBeTruthy();

    backLink!.click();
    await harness.fixture.whenStable();

    expect(router.url).toBe('/inicio');
    expect(harness.routeNativeElement?.querySelector('pc-home-page')).toBeTruthy();
  });

  it('renders account auth routes when unauthenticated and protects /cuenta when authenticated', async () => {
    isAuthenticatedSignal.set(false);
    const harness = await RouterTestingHarness.create('/cuenta/acceso');
    expect(harness.fixture.nativeElement.querySelector('pc-login-page')).toBeTruthy();

    await harness.navigateByUrl('/cuenta/registro');
    expect(harness.fixture.nativeElement.querySelector('pc-register-page')).toBeTruthy();

    await harness.navigateByUrl('/cuenta/recuperar');
    expect(harness.fixture.nativeElement.querySelector('pc-forgot-password-page')).toBeTruthy();

    await harness.navigateByUrl('/mascotas');
    expect(TestBed.inject(Router).url).toBe('/cuenta/acceso?redirectTo=%2Fmascotas');

    isAuthenticatedSignal.set(true);
    await harness.navigateByUrl('/cuenta/registro');
    expect(TestBed.inject(Router).url).toBe('/inicio');

    await harness.navigateByUrl('/cuenta');
    expect(harness.routeNativeElement?.querySelector('pc-account-page')).toBeTruthy();
  });

  it('renders pets routes and binds petId on PetDetailPageComponent', async () => {
    const harness = await RouterTestingHarness.create('/mascotas');
    expect(harness.routeNativeElement?.querySelector('pc-pet-list-page')).toBeTruthy();

    await harness.navigateByUrl('/mascotas/nueva');
    expect(harness.routeNativeElement?.textContent).toContain('Nueva mascota');

    await harness.navigateByUrl('/mascotas/pet-123');
    expect(harness.routeNativeElement?.querySelector('pc-pet-detail-page')).toBeTruthy();
    const detailInstance = harness.fixture.debugElement.query(By.directive(PetDetailPageComponent))
      ?.componentInstance as PetDetailPageComponent | undefined;
    expect(detailInstance?.petId()).toBe('pet-123');

    await harness.navigateByUrl('/mascotas/pet-123/editar');
    expect(harness.routeNativeElement?.textContent).toContain('Editar mascota');
  });

  it('renders health and reminders routes inside AppShell', async () => {
    const harness = await RouterTestingHarness.create('/salud');
    expect(harness.routeNativeElement?.querySelector('pc-health-page')).toBeTruthy();

    await harness.navigateByUrl('/salud/vacunas');
    expect(harness.routeNativeElement?.querySelector('pc-vaccines-page')).toBeTruthy();

    await harness.navigateByUrl('/salud/tratamientos');
    expect(harness.routeNativeElement?.querySelector('pc-treatments-page')).toBeTruthy();

    await harness.navigateByUrl('/salud/consultas');
    expect(harness.routeNativeElement?.querySelector('pc-consultations-page')).toBeTruthy();

    await harness.navigateByUrl('/mascotas/pet-123/salud/vacunas');
    expect(harness.routeNativeElement?.querySelector('pc-vaccines-page')).toBeTruthy();

    await harness.navigateByUrl('/recordatorios');
    expect(harness.routeNativeElement?.querySelector('pc-reminders-page')).toBeTruthy();
  });

  it('supports compatible redirects from legacy routes and blocks deferred post-MVP routes via 404', async () => {
    const harness = await RouterTestingHarness.create('/dashboard');
    const router = TestBed.inject(Router);
    expect(router.url).toBe('/inicio');

    await harness.navigateByUrl('/appointments');
    expect(router.url).toBe('/salud/consultas');

    await harness.navigateByUrl('/reminders');
    expect(router.url).toBe('/recordatorios');

    await harness.navigateByUrl('/settings');
    expect(router.url).toBe('/cuenta');

    isAuthenticatedSignal.set(false);
    await harness.navigateByUrl('/auth/login');
    expect(router.url).toBe('/cuenta/acceso');
    isAuthenticatedSignal.set(true);

    await harness.navigateByUrl('/mascotas/pet-123/feeding');
    expect(harness.routeNativeElement?.querySelector('pc-not-found-page')).toBeTruthy();

    await harness.navigateByUrl('/mascotas/pet-123/routines');
    expect(harness.routeNativeElement?.querySelector('pc-not-found-page')).toBeTruthy();

    await harness.navigateByUrl('/mascotas/pet-123/weight');
    expect(harness.routeNativeElement?.querySelector('pc-not-found-page')).toBeTruthy();
  });
});
