import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { AuthService, AuthUser } from '../../core/auth/auth.service';
import { PushNotificationService } from '../../core/notifications/push-notification.service';
import { UserProfileService } from '../../core/services/user-profile.service';
import { AccountPageComponent } from './account.page';
import { ForgotPasswordPageComponent } from './forgot-password.page';
import { LoginPageComponent } from './login.page';
import { RegisterPageComponent } from './register.page';

describe('Account & Auth Pages (Fase 9)', () => {
  const userSignal = signal<AuthUser | null>(null);
  const isAuthenticatedSignal = signal(false);
  const redirectErrorSignal = signal<string | null>(null);

  const authMock = {
    user: userSignal,
    isAuthenticated: isAuthenticatedSignal,
    redirectError: redirectErrorSignal,
    clearRedirectError: vi.fn(() => redirectErrorSignal.set(null)),
    loginWithEmail: vi.fn(async () => ({
      uid: 'u1',
      email: 'ana@example.com',
      displayName: 'Ana',
      photoUrl: null,
    })),
    loginWithGoogle: vi.fn(async () => undefined),
    registerWithEmail: vi.fn(async () => ({
      uid: 'u1',
      email: 'ana@example.com',
      displayName: 'Ana',
      photoUrl: null,
    })),
    sendPasswordReset: vi.fn(async () => undefined),
    logout: vi.fn(async () => undefined),
  };

  const userProfileMock = {
    watchMyProfile: vi.fn(() =>
      of({
        email: 'ana@example.com',
        displayName: 'Ana',
        photoUrl: null,
        preferredLocale: 'es' as const,
        reminderLeadDays: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
      }),
    ),
    updateDisplayName: vi.fn(async () => undefined),
  };

  beforeEach(async () => {
    userSignal.set(null);
    isAuthenticatedSignal.set(false);
    redirectErrorSignal.set(null);
    vi.clearAllMocks();

    await TestBed.configureTestingModule({
      providers: [
        provideNoopAnimations(),
        provideRouter([
          { path: 'inicio', component: AccountPageComponent },
          { path: 'cuenta/acceso', component: LoginPageComponent },
        ]),
        { provide: AuthService, useValue: authMock },
        { provide: UserProfileService, useValue: userProfileMock },
        {
          provide: PushNotificationService,
          useValue: {
            isSupported: signal(true),
            permission: signal<NotificationPermission>('default'),
            isEnabled: signal(false),
            busy: signal(false),
            statusMessage: signal(null),
            errorMessage: signal(null),
            foregroundNotification: signal(null),
            enableNotifications: vi.fn(async () => undefined),
            disableNotifications: vi.fn(async () => undefined),
            cleanupTokenOnLogout: vi.fn(async () => undefined),
            dismissForegroundNotification: vi.fn(),
          },
        },
      ],
    }).compileComponents();
  });

  it('LoginPageComponent submits valid credentials and redirects to /inicio', async () => {
    const fixture = TestBed.createComponent(LoginPageComponent);
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const emailInput = el.querySelector('#login-email') as HTMLInputElement;
    const passwordInput = el.querySelector('#login-password') as HTMLInputElement;
    emailInput.value = 'ana@example.com';
    emailInput.dispatchEvent(new Event('input'));
    passwordInput.value = 'secret123';
    passwordInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const form = el.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(authMock.loginWithEmail).toHaveBeenCalledWith('ana@example.com', 'secret123');
    expect(navigateSpy).toHaveBeenCalledWith('/inicio');
  });

  it('LoginPageComponent handles Google login redirect to /inicio and surfaces errors without hanging', async () => {
    const fixture = TestBed.createComponent(LoginPageComponent);
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const googleBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Continuar con Google'),
    ) as HTMLButtonElement;

    // 1. Error from Google login does not leave button stuck loading
    authMock.loginWithGoogle.mockRejectedValueOnce(new Error('Error de Google'));
    googleBtn.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(el.textContent).toContain('Error de Google');
    expect(googleBtn.disabled).toBe(false);

    // 2. Successful Google login or redirect recovery navigates to /inicio
    authMock.loginWithGoogle.mockImplementationOnce(async () => {
      userSignal.set({ uid: 'g1', email: 'ana@gmail.com', displayName: 'Ana', photoUrl: null });
      isAuthenticatedSignal.set(true);
    });
    googleBtn.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(navigateSpy).toHaveBeenCalledWith('/inicio');
  });

  it('RegisterPageComponent blocks mismatched passwords and registers valid user', async () => {
    const fixture = TestBed.createComponent(RegisterPageComponent);
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const nameInput = el.querySelector('#register-name') as HTMLInputElement;
    const emailInput = el.querySelector('#register-email') as HTMLInputElement;
    const passInput = el.querySelector('#register-password') as HTMLInputElement;
    const confirmInput = el.querySelector('#register-confirm-password') as HTMLInputElement;

    nameInput.value = 'Ana';
    nameInput.dispatchEvent(new Event('input'));
    emailInput.value = 'ana@example.com';
    emailInput.dispatchEvent(new Event('input'));
    passInput.value = 'secret123';
    passInput.dispatchEvent(new Event('input'));
    confirmInput.value = 'different';
    confirmInput.dispatchEvent(new Event('input'));
    confirmInput.dispatchEvent(new Event('blur'));
    fixture.detectChanges();

    const form = el.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(authMock.registerWithEmail).not.toHaveBeenCalled();
    expect(el.textContent).toContain('Las contraseñas no coinciden.');

    confirmInput.value = 'secret123';
    confirmInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(authMock.registerWithEmail).toHaveBeenCalledWith('ana@example.com', 'secret123', 'Ana');
    expect(navigateSpy).toHaveBeenCalledWith(['/inicio']);
  });

  it('ForgotPasswordPageComponent shows generic confirmation after submit', async () => {
    const fixture = TestBed.createComponent(ForgotPasswordPageComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const emailInput = el.querySelector('#forgot-email') as HTMLInputElement;
    emailInput.value = 'ana@example.com';
    emailInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const form = el.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(authMock.sendPasswordReset).toHaveBeenCalledWith('ana@example.com');
    expect(el.textContent).toContain(
      'Si existe una cuenta asociada a ese correo, enviamos las instrucciones',
    );
  });

  it('AccountPageComponent displays profile, updates displayName, and logs out', async () => {
    userSignal.set({
      uid: 'u1',
      email: 'ana@example.com',
      displayName: 'Ana',
      photoUrl: null,
    });
    isAuthenticatedSignal.set(true);

    const fixture = TestBed.createComponent(AccountPageComponent);
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const emailInput = el.querySelector('#account-email') as HTMLInputElement;
    const nameInput = el.querySelector('#account-display-name') as HTMLInputElement;
    expect(emailInput.readOnly).toBe(true);
    expect(emailInput.value).toBe('ana@example.com');

    nameInput.value = 'Ana María';
    nameInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const form = el.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(userProfileMock.updateDisplayName).toHaveBeenCalledWith('Ana María');
    expect(el.textContent).toContain('Tu nombre se actualizó correctamente.');

    const buttons = Array.from(el.querySelectorAll('button'));
    const logoutBtn = buttons.find((b) => b.textContent?.includes('Cerrar sesión'));
    expect(logoutBtn).toBeTruthy();
    logoutBtn!.click();
    await fixture.whenStable();

    expect(authMock.logout).toHaveBeenCalledTimes(1);
    expect(navigateSpy).toHaveBeenCalledWith(['/cuenta/acceso']);
  });
});
