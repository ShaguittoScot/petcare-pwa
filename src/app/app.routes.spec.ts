import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from './app.routes';
import { PetDetailPageComponent } from './features/pets/pet-detail.page';

describe('App Routes & 404 Handling (Etapa 3 y 4B)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes, withComponentInputBinding())],
    }).compileComponents();
  });

  it('redirects root path "" to /dashboard', async () => {
    const harness = await RouterTestingHarness.create('/');
    const router = TestBed.inject(Router);

    expect(router.url).toBe('/dashboard');
    expect(harness.routeNativeElement?.querySelector('pc-dashboard-page')).toBeTruthy();
  });

  it('renders NotFoundPageComponent inside AppShell for unknown URLs', async () => {
    const harness = await RouterTestingHarness.create('/ruta-que-no-existe');
    const content = harness.routeNativeElement?.textContent ?? '';

    expect(harness.routeNativeElement?.querySelector('pc-not-found-page')).toBeTruthy();
    expect(harness.routeNativeElement?.querySelectorAll('pc-not-found-page svg').length).toBe(2);
    expect(content).toContain('Página no encontrada');
    expect(content).toContain('Volver al inicio');
  });

  it('navigates back to /dashboard when clicking the return link on 404 page', async () => {
    const harness = await RouterTestingHarness.create('/no-existe');
    const router = TestBed.inject(Router);

    const backLink = harness.routeNativeElement?.querySelector(
      'pc-not-found-page a[href="/dashboard"]',
    ) as HTMLAnchorElement | null;
    expect(backLink).toBeTruthy();

    backLink!.click();
    await harness.fixture.whenStable();

    expect(router.url).toBe('/dashboard');
    expect(harness.routeNativeElement?.querySelector('pc-dashboard-page')).toBeTruthy();
  });

  it('renders auth routes lazily outside AppShell', async () => {
    const harness = await RouterTestingHarness.create('/auth/login');
    expect(harness.fixture.nativeElement.querySelector('pc-login-page')).toBeTruthy();

    await harness.navigateByUrl('/auth/register');
    expect(harness.fixture.nativeElement.querySelector('pc-register-page')).toBeTruthy();

    await harness.navigateByUrl('/auth/forgot-password');
    expect(harness.fixture.nativeElement.querySelector('pc-forgot-password-page')).toBeTruthy();
  });

  it('renders pets and clinical sub-feature routes with petId input binding', async () => {
    const harness = await RouterTestingHarness.create('/pets');
    expect(harness.routeNativeElement?.querySelector('pc-pet-list-page')).toBeTruthy();

    await harness.navigateByUrl('/pets/new');
    expect(harness.routeNativeElement?.textContent).toContain('Nueva mascota');

    await harness.navigateByUrl('/pets/pet-123');
    expect(harness.routeNativeElement?.querySelector('pc-pet-detail-page')).toBeTruthy();
    const detailInstance = harness.fixture.debugElement.query(By.directive(PetDetailPageComponent))
      ?.componentInstance as PetDetailPageComponent | undefined;
    expect(detailInstance?.petId()).toBe('pet-123');

    await harness.navigateByUrl('/pets/pet-123/edit');
    expect(harness.routeNativeElement?.textContent).toContain('Editar mascota');

    await harness.navigateByUrl('/pets/pet-123/history');
    expect(harness.routeNativeElement?.querySelector('pc-medical-history-page')).toBeTruthy();

    await harness.navigateByUrl('/pets/pet-123/vaccines');
    expect(harness.routeNativeElement?.querySelector('pc-vaccines-page')).toBeTruthy();

    await harness.navigateByUrl('/pets/pet-123/treatments');
    expect(harness.routeNativeElement?.querySelector('pc-treatments-page')).toBeTruthy();

    await harness.navigateByUrl('/pets/pet-123/appointments');
    expect(harness.routeNativeElement?.querySelector('pc-appointments-page')).toBeTruthy();

    await harness.navigateByUrl('/pets/pet-123/feeding');
    expect(harness.routeNativeElement?.querySelector('pc-feeding-page')).toBeTruthy();

    await harness.navigateByUrl('/pets/pet-123/routines');
    expect(harness.routeNativeElement?.querySelector('pc-routines-page')).toBeTruthy();

    await harness.navigateByUrl('/pets/pet-123/weight');
    expect(harness.routeNativeElement?.querySelector('pc-weight-page')).toBeTruthy();
  });

  it('renders global routes inside AppShell', async () => {
    const harness = await RouterTestingHarness.create('/appointments');
    expect(harness.routeNativeElement?.querySelector('pc-appointments-page')).toBeTruthy();

    await harness.navigateByUrl('/reminders');
    expect(harness.routeNativeElement?.querySelector('pc-reminders-page')).toBeTruthy();

    await harness.navigateByUrl('/settings');
    expect(harness.routeNativeElement?.querySelector('pc-settings-page')).toBeTruthy();
  });
});
