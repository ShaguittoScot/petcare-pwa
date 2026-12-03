import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  convertToParamMap,
  provideRouter,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { vi } from 'vitest';
import { AuthService } from '../auth/auth.service';
import { authGuard } from './auth.guard';
import { publicOnlyGuard } from './public-only.guard';

describe('Route Guards (Fase 9 y 13)', () => {
  const isAuthenticatedSignal = signal(false);
  const waitForAuthReadyMock = vi.fn(async () => undefined);

  beforeEach(() => {
    isAuthenticatedSignal.set(false);
    waitForAuthReadyMock.mockClear();

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            isAuthenticated: isAuthenticatedSignal,
            waitForAuthReady: waitForAuthReadyMock,
          },
        },
      ],
    });
  });

  it('authGuard awaits auth initialization and preserves redirectTo for private routes', async () => {
    const result = await TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, { url: '/mascotas' } as RouterStateSnapshot),
    );

    expect(waitForAuthReadyMock).toHaveBeenCalledTimes(1);
    expect(result instanceof UrlTree).toBe(true);
    expect((result as UrlTree).toString()).toBe('/cuenta/acceso?redirectTo=%2Fmascotas');
  });

  it('authGuard allows authenticated users through', async () => {
    isAuthenticatedSignal.set(true);

    const result = await TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, { url: '/cuenta' } as RouterStateSnapshot),
    );

    expect(waitForAuthReadyMock).toHaveBeenCalledTimes(1);
    expect(result).toBe(true);
  });

  it('publicOnlyGuard allows unauthenticated users and redirects authenticated users to /inicio or safe redirectTo', async () => {
    const unauthResult = await TestBed.runInInjectionContext(() =>
      publicOnlyGuard(
        { queryParamMap: convertToParamMap({}) } as ActivatedRouteSnapshot,
        { url: '/cuenta/acceso' } as RouterStateSnapshot,
      ),
    );
    expect(unauthResult).toBe(true);

    isAuthenticatedSignal.set(true);
    const defaultResult = await TestBed.runInInjectionContext(() =>
      publicOnlyGuard(
        { queryParamMap: convertToParamMap({}) } as ActivatedRouteSnapshot,
        { url: '/cuenta/acceso' } as RouterStateSnapshot,
      ),
    );
    expect((defaultResult as UrlTree).toString()).toBe('/inicio');

    const returnResult = await TestBed.runInInjectionContext(() =>
      publicOnlyGuard(
        {
          queryParamMap: convertToParamMap({ redirectTo: '/recordatorios' }),
        } as ActivatedRouteSnapshot,
        { url: '/cuenta/acceso?redirectTo=%2Frecordatorios' } as RouterStateSnapshot,
      ),
    );
    expect((returnResult as UrlTree).toString()).toBe('/recordatorios');

    const unsafeResult = await TestBed.runInInjectionContext(() =>
      publicOnlyGuard(
        {
          queryParamMap: convertToParamMap({ redirectTo: '//evil.com' }),
        } as ActivatedRouteSnapshot,
        { url: '/cuenta/acceso' } as RouterStateSnapshot,
      ),
    );
    expect((unsafeResult as UrlTree).toString()).toBe('/inicio');
  });
});
