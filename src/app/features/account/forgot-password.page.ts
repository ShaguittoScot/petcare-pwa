import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideArrowLeft, LucideCheck, LucideDynamicIcon, LucideMail } from '@lucide/angular';
import { AuthService } from '../../core/auth/auth.service';
import { LocaleService } from '../../core/i18n/locale.service';
import { PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'pc-forgot-password-page',
  imports: [ReactiveFormsModule, RouterLink, LucideDynamicIcon, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen flex items-center justify-center bg-surface-canvas px-4 py-10">
      <div class="w-full max-w-md space-y-6">
        <pc-page-header
          [title]="locale.t().pages.forgotPassword.title"
          [subtitle]="locale.t().pages.forgotPassword.subtitle"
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

          @if (submittedSuccess()) {
            <div
              class="p-4 rounded-lg border border-success-border bg-success-bg text-success-fg text-sm space-y-2"
              role="status"
            >
              <div class="flex items-center gap-2 font-medium">
                <svg [lucideIcon]="checkIcon" [size]="18" [strokeWidth]="2"></svg>
                <span>Solicitud procesada</span>
              </div>
              <p>
                Si existe una cuenta asociada a ese correo, enviamos las instrucciones para
                restablecer tu contraseña.
              </p>
            </div>
          }

          <form class="space-y-4" [formGroup]="form" (ngSubmit)="onSubmit()">
            <div>
              <label for="forgot-email" class="pc-label">Correo electrónico</label>
              <div class="relative">
                <svg
                  [lucideIcon]="mailIcon"
                  [size]="16"
                  [strokeWidth]="1.75"
                  class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
                ></svg>
                <input
                  id="forgot-email"
                  type="email"
                  formControlName="email"
                  autocomplete="email"
                  class="pc-input pl-9"
                  placeholder="tu@correo.com"
                  [attr.aria-invalid]="showEmailError()"
                />
              </div>
              @if (showEmailError()) {
                <p class="text-xs text-danger-fg mt-1" role="alert">
                  Ingresa un correo electrónico válido.
                </p>
              }
            </div>

            <button
              type="submit"
              class="pc-btn pc-btn-primary w-full justify-center"
              [disabled]="submitting()"
            >
              @if (submitting()) {
                <span>Enviando instrucciones...</span>
              } @else {
                <span>Enviar instrucciones</span>
              }
            </button>
          </form>

          <div class="pt-1">
            <a
              routerLink="/cuenta/acceso"
              class="inline-flex items-center gap-1.5 text-sm font-medium text-brand-primary hover:underline"
            >
              <svg [lucideIcon]="backIcon" [size]="16" [strokeWidth]="1.75"></svg>
              <span>Volver a iniciar sesión</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ForgotPasswordPageComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly authService = inject(AuthService);
  protected readonly locale = inject(LocaleService);

  protected readonly mailIcon = LucideMail;
  protected readonly checkIcon = LucideCheck;
  protected readonly backIcon = LucideArrowLeft;

  protected readonly submitting = signal(false);
  protected readonly submitError = signal<string | null>(null);
  protected readonly submittedSuccess = signal(false);

  protected readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  protected showEmailError(): boolean {
    const control = this.form.controls.email;
    return control.invalid && (control.dirty || control.touched);
  }

  protected async onSubmit(): Promise<void> {
    this.submitError.set(null);
    this.submittedSuccess.set(false);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    try {
      const { email } = this.form.getRawValue();
      await this.authService.sendPasswordReset(email);
      this.submittedSuccess.set(true);
    } catch (error) {
      this.submitError.set(
        error instanceof Error
          ? error.message
          : 'No pudimos procesar tu solicitud. Intenta nuevamente.',
      );
    } finally {
      this.submitting.set(false);
    }
  }
}
