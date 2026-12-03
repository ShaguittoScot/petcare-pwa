import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  LucideBell,
  LucideBellOff,
  LucideCheck,
  LucideDownload,
  LucideDynamicIcon,
  LucideLogOut,
  LucideMail,
  LucideSmartphone,
  LucideUser,
} from '@lucide/angular';
import { catchError, of } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { LocaleService } from '../../core/i18n/locale.service';
import { PushNotificationService } from '../../core/notifications/push-notification.service';
import { ConnectivityService } from '../../core/pwa/connectivity.service';
import { PwaInstallService } from '../../core/pwa/pwa-install.service';
import { UserProfileService } from '../../core/services/user-profile.service';
import { enterStateAnimation } from '../../shared/animations/enter.animations';
import { PageHeaderComponent, StatusBadgeComponent } from '../../shared/components';

@Component({
  selector: 'pc-account-page',
  imports: [ReactiveFormsModule, LucideDynamicIcon, PageHeaderComponent, StatusBadgeComponent],
  animations: [enterStateAnimation],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-page-header
      [title]="locale.t().pages.account.title"
      [subtitle]="locale.t().pages.account.subtitle"
    />

    <div class="max-w-xl space-y-6" [@enterState]="3">
      <div class="pc-card space-y-5">
        <div class="flex items-center gap-3 pb-4 border-b border-border-subtle">
          <div
            class="h-11 w-11 rounded-full bg-brand-primary/10 text-brand-primary flex items-center justify-center shrink-0"
          >
            <svg [lucideIcon]="userIcon" [size]="20" [strokeWidth]="1.75"></svg>
          </div>
          <div class="min-w-0">
            <h2 class="text-base font-semibold text-ink-primary truncate">
              {{ effectiveDisplayName() || 'Tu cuenta' }}
            </h2>
            <p class="text-sm text-ink-secondary truncate">
              {{ effectiveEmail() || 'Sin correo visible' }}
            </p>
          </div>
        </div>

        @if (saveError(); as errorMsg) {
          <div
            class="p-3 rounded-lg border border-danger-border bg-danger-bg text-danger-fg text-sm font-medium"
            role="alert"
          >
            {{ errorMsg }}
          </div>
        }

        @if (saveSuccess()) {
          <div
            class="p-3 rounded-lg border border-success-border bg-success-bg text-success-fg text-sm font-medium flex items-center gap-2"
            role="status"
          >
            <svg [lucideIcon]="checkIcon" [size]="16" [strokeWidth]="2"></svg>
            <span>Tu nombre se actualizó correctamente.</span>
          </div>
        }

        <form class="space-y-4" [formGroup]="form" (ngSubmit)="onSaveProfile()">
          <div>
            <label for="account-email" class="pc-label">Correo electrónico</label>
            <div class="relative">
              <svg
                [lucideIcon]="mailIcon"
                [size]="16"
                [strokeWidth]="1.75"
                class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
              ></svg>
              <input
                id="account-email"
                type="email"
                class="pc-input pl-9 bg-surface-subtle text-ink-secondary cursor-not-allowed"
                [value]="effectiveEmail()"
                readonly
                aria-readonly="true"
              />
            </div>
          </div>

          <div>
            <label for="account-display-name" class="pc-label">Nombre</label>
            <input
              id="account-display-name"
              type="text"
              formControlName="displayName"
              class="pc-input"
              placeholder="Tu nombre"
              [attr.aria-invalid]="showNameError()"
            />
            @if (showNameError()) {
              <p class="text-xs text-danger-fg mt-1" role="alert">
                Ingresa un nombre válido (entre 2 y 60 caracteres).
              </p>
            }
          </div>

          <div class="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="submit"
              class="pc-btn pc-btn-primary"
              [disabled]="saving() || loggingOut()"
            >
              @if (saving()) {
                <span>Guardando...</span>
              } @else {
                <span>Guardar cambios</span>
              }
            </button>

            <button
              type="button"
              class="pc-btn pc-btn-secondary"
              [disabled]="saving() || loggingOut()"
              (click)="onLogout()"
            >
              <svg [lucideIcon]="logoutIcon" [size]="16" [strokeWidth]="1.75"></svg>
              @if (loggingOut()) {
                <span>Cerrando sesión...</span>
              } @else {
                <span>Cerrar sesión</span>
              }
            </button>
          </div>
        </form>
      </div>

      <section class="pc-card space-y-3" aria-labelledby="pwa-install-heading">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 id="pwa-install-heading" class="pc-title-md flex items-center gap-2">
            <svg [lucideIcon]="smartphoneIcon" [size]="18" [strokeWidth]="1.75"></svg>
            <span>Aplicación instalable (PWA)</span>
          </h2>
          @if (pwaInstall.isInstalled()) {
            <pc-status-badge label="Instalada" tone="success" />
          }
        </div>

        @if (pwaInstall.isInstalled()) {
          <p class="text-sm text-ink-secondary">
            PetCare ya está instalada y ejecutándose en modo standalone.
          </p>
        } @else if (pwaInstall.canPromptInstall()) {
          <p class="text-sm text-ink-secondary">
            Instala PetCare en tu dispositivo para abrirla como aplicación y consultar tus datos sin
            conexión.
          </p>
          <button type="button" class="pc-btn pc-btn-primary" (click)="onInstallApp()">
            <svg [lucideIcon]="downloadIcon" [size]="16" [strokeWidth]="1.75"></svg>
            <span>Instalar aplicación</span>
          </button>
        } @else if (pwaInstall.isIos()) {
          <p class="text-sm text-ink-secondary">
            En Safari (iOS): pulsa el botón <strong>Compartir</strong> y selecciona
            <strong>«Agregar a pantalla de inicio»</strong> para instalar PetCare.
          </p>
        } @else {
          <p class="text-sm text-ink-secondary">
            Si tu navegador no muestra el botón automático, abre el menú del navegador y elige
            <strong>«Instalar PetCare»</strong> o <strong>«Agregar a pantalla de inicio»</strong>.
          </p>
        }

        @if (!connectivity.isOnline()) {
          <p class="text-xs text-warning-fg font-medium">
            Nota: el registro de usuarios, el inicio de sesión con Google y la recuperación de
            contraseña requieren conexión a Internet.
          </p>
        }
      </section>

      <section class="pc-card space-y-3" aria-labelledby="push-notifications-heading">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 id="push-notifications-heading" class="pc-title-md flex items-center gap-2">
            <svg [lucideIcon]="bellIcon" [size]="18" [strokeWidth]="1.75"></svg>
            <span>Notificaciones Push</span>
          </h2>
          @if (pushService.isEnabled()) {
            <pc-status-badge label="Activadas" tone="success" />
          } @else if (pushService.permission() === 'denied') {
            <pc-status-badge label="Bloqueadas" tone="warning" />
          } @else {
            <pc-status-badge label="Desactivadas" tone="neutral" />
          }
        </div>

        <p class="text-sm text-ink-secondary">
          Recibe avisos de prueba y alertas en este dispositivo. Solo se solicitan permisos cuando
          decidas activarlas.
        </p>

        @if (pushService.errorMessage(); as pushErr) {
          <div
            class="p-3 rounded-lg border border-danger-border bg-danger-bg text-danger-fg text-sm font-medium"
            role="alert"
          >
            {{ pushErr }}
          </div>
        }

        @if (pushService.statusMessage(); as pushMsg) {
          <div
            class="p-3 rounded-lg border border-success-border bg-success-bg text-success-fg text-sm font-medium"
            role="status"
          >
            {{ pushMsg }}
          </div>
        }

        @if (!pushService.isSupported()) {
          <p class="text-xs text-ink-muted">
            Este navegador o contexto no admite notificaciones Push Web.
          </p>
        } @else if (pushService.isEnabled()) {
          <button
            type="button"
            class="pc-btn pc-btn-secondary"
            [disabled]="pushService.busy()"
            (click)="onDisableNotifications()"
          >
            <svg [lucideIcon]="bellOffIcon" [size]="16" [strokeWidth]="1.75"></svg>
            <span>{{ pushService.busy() ? 'Desactivando...' : 'Desactivar notificaciones' }}</span>
          </button>
        } @else {
          <button
            type="button"
            class="pc-btn pc-btn-primary"
            [disabled]="pushService.busy() || !connectivity.isOnline()"
            (click)="onEnableNotifications()"
          >
            <svg [lucideIcon]="bellIcon" [size]="16" [strokeWidth]="1.75"></svg>
            <span>{{ pushService.busy() ? 'Activando...' : 'Activar notificaciones' }}</span>
          </button>
        }
      </section>
    </div>
  `,
})
export class AccountPageComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly authService = inject(AuthService);
  private readonly userProfileService = inject(UserProfileService);
  private readonly router = inject(Router);
  protected readonly locale = inject(LocaleService);
  protected readonly pwaInstall = inject(PwaInstallService);
  protected readonly connectivity = inject(ConnectivityService);
  protected readonly pushService = inject(PushNotificationService);

  protected readonly userIcon = LucideUser;
  protected readonly mailIcon = LucideMail;
  protected readonly checkIcon = LucideCheck;
  protected readonly logoutIcon = LucideLogOut;
  protected readonly downloadIcon = LucideDownload;
  protected readonly smartphoneIcon = LucideSmartphone;
  protected readonly bellIcon = LucideBell;
  protected readonly bellOffIcon = LucideBellOff;

  protected readonly saving = signal(false);
  protected readonly loggingOut = signal(false);
  protected readonly saveError = signal<string | null>(null);
  protected readonly saveSuccess = signal(false);

  private readonly profile = toSignal(
    this.userProfileService.watchMyProfile().pipe(catchError(() => of(null))),
    { initialValue: null },
  );

  protected readonly effectiveEmail = computed(
    () => this.profile()?.email ?? this.authService.user()?.email ?? '',
  );

  protected readonly effectiveDisplayName = computed(
    () => this.profile()?.displayName ?? this.authService.user()?.displayName ?? '',
  );

  protected readonly form = this.fb.group({
    displayName: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(60)]],
  });

  constructor() {
    effect(() => {
      const name = this.effectiveDisplayName();
      if (!this.form.controls.displayName.dirty && name) {
        this.form.controls.displayName.setValue(name, { emitEvent: false });
      }
    });
  }

  protected showNameError(): boolean {
    const control = this.form.controls.displayName;
    return control.invalid && (control.dirty || control.touched);
  }

  protected async onSaveProfile(): Promise<void> {
    this.saveError.set(null);
    this.saveSuccess.set(false);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    try {
      const { displayName } = this.form.getRawValue();
      await this.userProfileService.updateDisplayName(displayName);
      this.form.markAsPristine();
      this.saveSuccess.set(true);
    } catch (error) {
      this.saveError.set(
        error instanceof Error
          ? error.message
          : 'No pudimos actualizar tu perfil. Intenta nuevamente.',
      );
    } finally {
      this.saving.set(false);
    }
  }

  protected async onInstallApp(): Promise<void> {
    await this.pwaInstall.promptInstall();
  }

  protected async onEnableNotifications(): Promise<void> {
    await this.pushService.enableNotifications();
  }

  protected async onDisableNotifications(): Promise<void> {
    await this.pushService.disableNotifications();
  }

  protected async onLogout(): Promise<void> {
    this.saveError.set(null);
    this.loggingOut.set(true);
    try {
      await this.pushService.cleanupTokenOnLogout();
      await this.authService.logout();
      await this.router.navigate(['/cuenta/acceso']);
    } catch (error) {
      this.saveError.set(
        error instanceof Error ? error.message : 'No pudimos cerrar sesión. Intenta nuevamente.',
      );
    } finally {
      this.loggingOut.set(false);
    }
  }
}
