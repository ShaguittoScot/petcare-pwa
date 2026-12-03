import { ChangeDetectionStrategy, Component, effect, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import {
  LucideDynamicIcon,
  LucideEye,
  LucideEyeOff,
  LucideLock,
  LucideMail,
} from '@lucide/angular';
import { AuthService, resolveSafeRedirectUrl } from '../../core/auth/auth.service';
import { LocaleService } from '../../core/i18n/locale.service';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'pc-login-page',
  imports: [ReactiveFormsModule, RouterLink, LucideDynamicIcon, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen flex items-center justify-center bg-surface-canvas px-4 py-10">
      <div class="w-full max-w-md space-y-6">
        <pc-page-header
          [title]="locale.t().pages.login.title"
          [subtitle]="locale.t().pages.login.subtitle"
        />

        <div class="pc-card space-y-5">
          @if (submitError(); as errorMsg) {
            <div
              class="p-3 rounded-lg border border-danger-border bg-danger-bg text-danger-fg text-sm font-medium"
              role="alert"
            >
              {{ errorMsg }}
            </div>
          }

          <form class="space-y-4" [formGroup]="form" (ngSubmit)="onSubmit()">
            <div>
              <label for="login-email" class="pc-label">Correo electrónico</label>
              <div class="relative">
                <svg
                  [lucideIcon]="mailIcon"
                  [size]="16"
                  [strokeWidth]="1.75"
                  class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
                ></svg>
                <input
                  id="login-email"
                  type="email"
                  formControlName="email"
                  autocomplete="email"
                  class="pc-input pl-9"
                  placeholder="tu@correo.com"
                  [attr.aria-invalid]="showFieldError('email')"
                />
              </div>
              @if (showFieldError('email')) {
                <p class="text-xs text-danger-fg mt-1" role="alert">
                  Ingresa un correo electrónico válido.
                </p>
              }
            </div>

            <div>
              <div class="flex items-center justify-between gap-2">
                <label for="login-password" class="pc-label">Contraseña</label>
                <a
                  routerLink="/cuenta/recuperar"
                  class="text-xs font-medium text-brand-primary hover:underline"
                >
                  ¿Olvidaste tu contraseña?
                </a>
              </div>
              <div class="relative">
                <svg
                  [lucideIcon]="lockIcon"
                  [size]="16"
                  [strokeWidth]="1.75"
                  class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
                ></svg>
                <input
                  id="login-password"
                  [type]="showPassword() ? 'text' : 'password'"
                  formControlName="password"
                  autocomplete="current-password"
                  class="pc-input pl-9 pr-10"
                  placeholder="Mínimo 6 caracteres"
                  [attr.aria-invalid]="showFieldError('password')"
                />
                <button
                  type="button"
                  class="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink-primary p-1"
                  (click)="togglePasswordVisibility()"
                  [attr.aria-label]="showPassword() ? 'Ocultar contraseña' : 'Mostrar contraseña'"
                >
                  <svg
                    [lucideIcon]="showPassword() ? eyeOffIcon : eyeIcon"
                    [size]="16"
                    [strokeWidth]="1.75"
                  ></svg>
                </button>
              </div>
              @if (showFieldError('password')) {
                <p class="text-xs text-danger-fg mt-1" role="alert">
                  Ingresa tu contraseña (mínimo 6 caracteres).
                </p>
              }
            </div>

            <button
              type="submit"
              class="pc-btn pc-btn-primary w-full justify-center"
              [disabled]="submitting() || googleSubmitting()"
            >
              @if (submitting()) {
                <span>Iniciando sesión...</span>
              } @else {
                <span>Iniciar sesión</span>
              }
            </button>
          </form>

          <div class="relative flex items-center py-1">
            <div class="flex-grow border-t border-border-subtle"></div>
            <span class="mx-3 shrink text-xs text-ink-muted">o continúa con</span>
            <div class="flex-grow border-t border-border-subtle"></div>
          </div>

          <button
            type="button"
            class="pc-btn pc-btn-secondary w-full justify-center"
            [disabled]="submitting() || googleSubmitting()"
            (click)="onGoogleLogin()"
          >
            @if (googleSubmitting()) {
              <span>Conectando con Google...</span>
            } @else {
              <span>Continuar con Google</span>
            }
          </button>

          <p class="text-center text-sm text-ink-secondary pt-1">
            ¿Aún no tienes cuenta?
            <a routerLink="/cuenta/registro" class="font-medium text-brand-primary hover:underline">
              Crear cuenta
            </a>
          </p>
        </div>
      </div>
    </div>
  `,
})
export class LoginPageComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  protected readonly locale = inject(LocaleService);

  protected readonly mailIcon = LucideMail;
  protected readonly lockIcon = LucideLock;
  protected readonly eyeIcon = LucideEye;
  protected readonly eyeOffIcon = LucideEyeOff;

  protected readonly submitting = signal(false);
  protected readonly googleSubmitting = signal(false);
  protected readonly submitError = signal<string | null>(null);
  protected readonly showPassword = signal(false);

  protected readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  constructor() {
    effect(() => {
      const redirectErr = this.authService.redirectError?.();
      if (redirectErr) {
        this.submitError.set(redirectErr);
        this.googleSubmitting.set(false);
        this.authService.clearRedirectError?.();
      }
    });

    effect(() => {
      if (this.authService.isAuthenticated()) {
        void this.router.navigateByUrl(this.resolveRedirectTarget());
      }
    });
  }

  protected showFieldError(controlName: 'email' | 'password'): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.dirty || control.touched);
  }

  protected togglePasswordVisibility(): void {
    this.showPassword.update((v) => !v);
  }

  protected async onSubmit(): Promise<void> {
    this.submitError.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    try {
      const { email, password } = this.form.getRawValue();
      await this.authService.loginWithEmail(email, password);
      await this.router.navigateByUrl(this.resolveRedirectTarget());
    } catch (error) {
      this.submitError.set(
        error instanceof Error ? error.message : 'No pudimos iniciar sesión. Intenta nuevamente.',
      );
    } finally {
      this.submitting.set(false);
    }
  }

  protected async onGoogleLogin(): Promise<void> {
    this.submitError.set(null);
    this.googleSubmitting.set(true);
    try {
      await this.authService.loginWithGoogle();
      if (this.authService.isAuthenticated()) {
        await this.router.navigateByUrl(this.resolveRedirectTarget());
      }
    } catch (error) {
      this.submitError.set(
        error instanceof Error
          ? error.message
          : 'No pudimos iniciar sesión con Google. Intenta nuevamente.',
      );
    } finally {
      this.googleSubmitting.set(false);
    }
  }

  private resolveRedirectTarget(): string {
    return resolveSafeRedirectUrl(this.route.snapshot.queryParamMap.get('redirectTo'));
  }
}
