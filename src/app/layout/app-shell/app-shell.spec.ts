import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { routes } from '../../app.routes';
import { AuthService } from '../../core/auth/auth.service';
import { LocaleService } from '../../core/i18n/locale.service';
import { PRIMARY_NAV_ITEMS } from '../nav-items';
import { AppShellComponent } from './app-shell.component';

describe('AppShellComponent & Accessibility (Etapa 3, 4B y 6B)', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppShellComponent],
      providers: [
        provideNoopAnimations(),
        provideRouter(routes, withComponentInputBinding()),
        {
          provide: AuthService,
          useValue: {
            user: signal(null),
            isAuthenticated: signal(true),
            waitForAuthReady: async () => undefined,
          },
        },
      ],
    }).compileComponents();
  });

  it('LocaleService defaults to Spanish dictionary', () => {
    const locale = TestBed.inject(LocaleService);
    expect(locale.locale()).toBe('es');
    expect(locale.t().app.name).toBe('PetCare');
    expect(locale.t().nav.home).toBe('Inicio');
  });

  it('AppShellComponent renders semantic landmarks and accessible navigation links', () => {
    const fixture = TestBed.createComponent(AppShellComponent);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const aside = compiled.querySelector('aside');
    const mobileNav = compiled.querySelector('nav[aria-label="Navegación móvil"]');
    const main = compiled.querySelector('main');
    const links = compiled.querySelectorAll('a');

    expect(aside?.getAttribute('aria-label')).toBe('Navegación principal');
    expect(mobileNav).toBeTruthy();
    expect(main?.querySelector('router-outlet')).toBeTruthy();
    expect(links.length).toBe(PRIMARY_NAV_ITEMS.length * 2);

    for (const link of Array.from(links)) {
      expect(link.textContent?.trim().length).toBeGreaterThan(0);
      expect(link.querySelector('svg')).toBeTruthy();
    }
  });

  it('updates routerLinkActive state when navigating between Inicio and Mascotas', async () => {
    const harness = await RouterTestingHarness.create('/inicio');
    await harness.fixture.whenStable();

    const rootEl = harness.fixture.nativeElement as HTMLElement;
    const homeLink = rootEl.querySelector('aside a[href="/inicio"]') as HTMLAnchorElement;
    const petsLink = rootEl.querySelector('aside a[href="/mascotas"]') as HTMLAnchorElement;

    expect(homeLink.classList.contains('bg-primary-50')).toBe(true);
    expect(petsLink.classList.contains('bg-primary-50')).toBe(false);

    petsLink.click();
    await harness.fixture.whenStable();

    expect(homeLink.classList.contains('bg-primary-50')).toBe(false);
    expect(petsLink.classList.contains('bg-primary-50')).toBe(true);
  });
});
