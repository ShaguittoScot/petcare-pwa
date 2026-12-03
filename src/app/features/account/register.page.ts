import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  LucideDynamicIcon,
  LucideEye,
  LucideEyeOff,
  LucideLock,
  LucideMail,
  LucideUser,
} from '@lucide/angular';
import { AuthService } from '../../core/auth/auth.service';
import { LocaleService } from '../../core/i18n/locale.service';
import { PageHeaderComponent } from '../../shared/components';

function passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirmPassword = group.get('confirmPassword')?.value;
  if (!password || !confirmPassword) {
    return null;
  }
  return password === confirmPassword ? null : { passwordMismatch: true };
}

@Component({
  selector: 'pc-register-page',
  imports: [ReactiveFormsModule, RouterLink, LucideDynamicIcon, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen flex items-center justify-center bg-surface-canvas px-4 py-10">
      <div class="w-full max-w-md space-y-6">
        <pc-page-header
          [title]="locale.t().pages.register.title"
          [subtitle]="locale.t().pages.register.subtitle"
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
              <label for="register-name" class="pc-label">Nombre</label>
              <div class="relative">
                <svg
                  [lucideIcon]="userIcon"
                  [size]="16"
                  [strokeWidth]="1.75"
                  class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
                ></svg>
                <input
                  id="register-name"
                  type="text"
                  formControlName="displayName"
                  autocomplete="name"
                  class="pc-input pl-9"
                  placeholder="Tu nombre"
                  [attr.aria-invalid]="showFieldError('displayName')"
                />
              </div>
              @if (showFieldError('displayName')) {
                <p class="text-xs text-danger-fg mt-1" role="alert">
                  Ingresa tu nombre (entre 2 y 60 caracteres).
                </p>
              }
            </div>

            <div>
              <label for="register-email" class="pc-label">Correo electrónico</label>
              <div class="relative">
                <svg
                  [lucideIcon]="mailIcon"
                  [size]="16"
                  [strokeWidth]="1.75"
                  class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
                ></svg>
                <input
                  id="register-email"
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
              <label for="register-password" class="pc-label">Contraseña</label>
              <div class="relative">
                <svg
                  [lucideIcon]="lockIcon"
                  [size]="16"
                  [strokeWidth]="1.75"
                  class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
                ></svg>
                <input
                  id="register-password"
                  [type]="showPassword() ? 'text' : 'password'"
                  formControlName="password"
                  autocomplete="new-password"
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
                  La contraseña debe tener al menos 6 caracteres.
                </p>
              }
            </div>

            <div>
              <label for="register-confirm-password" class="pc-label">Confirmar contraseña</label>
              <div class="relative">
                <svg
                  [lucideIcon]="lockIcon"
                  [size]="16"
                  [strokeWidth]="1.75"
                  class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
                ></svg>
                <input
                  id="register-confirm-password"
                  [type]="showPassword() ? 'text' : 'password'"
                  formControlName="confirmPassword"
                  autocomplete="new-password"
                  class="pc-input pl-9"
                  placeholder="Repite tu contraseña"
                  [attr.aria-invalid]="showFieldError('confirmPassword') || showMismatchError()"
                />
              </div>
              @if (showFieldError('confirmPassword')) {
                <p class="text-xs text-danger-fg mt-1" role="alert">Confirma tu contraseña.</p>
              } @else if (showMismatchError()) {
                <p class="text-xs text-danger-fg mt-1" role="alert">
                  Las contraseñas no coinciden.
                </p>
              }
            </div>

            <button
              type="submit"
              class="pc-btn pc-btn-primary w-full justify-center"
              [disabled]="submitting()"
            >
              @if (submitting()) {
                <span>Creando cuenta...</span>
              } @else {
                <span>Crear cuenta</span>
              }
            </button>
          </form>

          <p class="text-center text-sm text-ink-secondary pt-1">
            ¿Ya tienes una cuenta?
            <a routerLink="/cuenta/acceso" class="font-medium text-brand-primary hover:underline">
              Iniciar sesión
            </a>
          </p>
        </div>
      </div>
    </div>
  `,
})
export class RegisterPageComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  protected readonly locale = inject(LocaleService);

  protected readonly userIcon = LucideUser;
  protected readonly mailIcon = LucideMail;
  protected readonly lockIcon = LucideLock;
  protected readonly eyeIcon = LucideEye;
  protected readonly eyeOffIcon = LucideEyeOff;

  protected readonly submitting = signal(false);
  protected readonly submitError = signal<string | null>(null);
  protected readonly showPassword = signal(false);

  protected readonly form = this.fb.group(
    {
      displayName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
    },
    { validators: [passwordsMatchValidator] },
  );

  protected showFieldError(
    controlName: 'displayName' | 'email' | 'password' | 'confirmPassword',
  ): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.dirty || control.touched);
  }

  protected showMismatchError(): boolean {
    const confirmControl = this.form.controls.confirmPassword;
    return (
      this.form.hasError('passwordMismatch') && (confirmControl.dirty || confirmControl.touched)
    );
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
      const { displayName, email, password } = this.form.getRawValue();
      await this.authService.registerWithEmail(email, password, displayName);
      await this.router.navigate(['/inicio']);
    } catch (error) {
      this.submitError.set(
        error instanceof Error
          ? error.message
          : 'No pudimos completar tu registro. Intenta nuevamente.',
      );
    } finally {
      this.submitting.set(false);
    }
  }
}
