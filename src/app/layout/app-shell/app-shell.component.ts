import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import {
  LucideBell,
  LucideDownload,
  LucideDynamicIcon,
  LucideRefreshCw,
  LucideWifiOff,
  LucideX,
} from '@lucide/angular';
import { LocaleService } from '../../core/i18n/locale.service';
import { PushNotificationService } from '../../core/notifications/push-notification.service';
import { ConnectivityService } from '../../core/pwa/connectivity.service';
import { PwaInstallService } from '../../core/pwa/pwa-install.service';
import { StatusBadgeComponent } from '../../shared/components';
import { BottomNavComponent } from '../bottom-nav/bottom-nav.component';
import { PRIMARY_NAV_ITEMS } from '../nav-items';
import { SideNavComponent } from '../side-nav/side-nav.component';

@Component({
  selector: 'pc-app-shell',
  imports: [
    RouterLink,
    RouterOutlet,
    LucideDynamicIcon,
    SideNavComponent,
    BottomNavComponent,
    StatusBadgeComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen flex flex-col md:flex-row bg-surface-canvas text-ink-primary">
      <pc-side-nav [items]="navItems" />

      <div class="flex-1 flex flex-col min-w-0">
        <header
          class="md:hidden sticky top-0 z-20 bg-surface-card/95 backdrop-blur border-b border-border-subtle px-4 h-14 flex items-center justify-between gap-2"
        >
          <span class="text-lg font-bold tracking-tight text-primary-700">
            {{ locale.t().app.name }}
          </span>
          <div class="flex items-center gap-2">
            @if (pwaInstall.canPromptInstall() && !pwaInstall.isInstalled()) {
              <button
                type="button"
                class="pc-btn pc-btn-primary py-1 px-2.5 text-xs"
                (click)="onInstallApp()"
              >
                <svg [lucideIcon]="downloadIcon" [size]="14" [strokeWidth]="1.75"></svg>
                <span>Instalar</span>
              </button>
            }
            <pc-status-badge [label]="locale.t().app.stageBadge" tone="info" />
          </div>
        </header>

        <main
          class="flex-1 w-full max-w-[var(--pc-container-max)] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8"
        >
          @if (!connectivity.isOnline() || connectivity.hasPendingSync()) {
            <div
              class="mb-4 rounded-xl border px-4 py-2.5 text-sm flex flex-wrap items-center justify-between gap-2"
              [class.border-warning-border]="!connectivity.isOnline()"
              [class.bg-warning-bg]="!connectivity.isOnline()"
              [class.text-warning-fg]="!connectivity.isOnline()"
              [class.border-border-subtle]="connectivity.isOnline()"
              [class.bg-surface-card]="connectivity.isOnline()"
              [class.text-ink-secondary]="connectivity.isOnline()"
              role="status"
              aria-live="polite"
            >
              <span class="flex items-center gap-2 font-medium">
                @if (!connectivity.isOnline()) {
                  <svg [lucideIcon]="offlineIcon" [size]="16" [strokeWidth]="1.75"></svg>
                  <span>
                    Sin conexión a Internet. Trabajando con datos locales.
                    @if (connectivity.hasPendingSync()) {
                      ({{ connectivity.pendingWrites() }} cambio(s) pendiente(s) de sincronizar)
                    }
                  </span>
                } @else {
                  <svg [lucideIcon]="syncIcon" [size]="16" [strokeWidth]="1.75"></svg>
                  <span>
                    Sincronizando {{ connectivity.pendingWrites() }} cambio(s) pendiente(s) con
                    Firebase...
                  </span>
                }
              </span>
            </div>
          }

          @if (pwaInstall.canPromptInstall() && !pwaInstall.isInstalled()) {
            <div
              class="hidden md:flex mb-4 rounded-xl border border-border-subtle bg-surface-card px-4 py-2.5 items-center justify-between gap-3"
            >
              <span class="text-sm text-ink-secondary">
                Instala PetCare en tu dispositivo para acceder en modo aplicación y sin conexión.
              </span>
              <button type="button" class="pc-btn pc-btn-primary" (click)="onInstallApp()">
                <svg [lucideIcon]="downloadIcon" [size]="16" [strokeWidth]="1.75"></svg>
                <span>Instalar aplicación</span>
              </button>
            </div>
          }

          @if (pushService.foregroundNotification(); as notice) {
            <div
              class="mb-4 rounded-xl border border-primary-200 bg-primary-50 px-4 py-3 flex items-start justify-between gap-3"
              role="status"
              aria-live="polite"
            >
              <div class="flex items-start gap-2.5 min-w-0">
                <svg
                  [lucideIcon]="bellIcon"
                  [size]="18"
                  [strokeWidth]="1.75"
                  class="text-primary-700 mt-0.5 shrink-0"
                ></svg>
                <div class="min-w-0 text-sm">
                  <p class="font-semibold text-ink-primary">{{ notice.title }}</p>
                  <p class="text-ink-secondary">{{ notice.body }}</p>
                  <a
                    [routerLink]="notice.url"
                    class="inline-block mt-1 font-medium text-primary-700 hover:underline"
                    (click)="pushService.dismissForegroundNotification()"
                  >
                    Ver detalles
                  </a>
                </div>
              </div>
              <button
                type="button"
                class="text-ink-muted hover:text-ink-primary p-1"
                aria-label="Cerrar aviso"
                (click)="pushService.dismissForegroundNotification()"
              >
                <svg [lucideIcon]="closeIcon" [size]="16" [strokeWidth]="1.75"></svg>
              </button>
            </div>
          }

          <router-outlet />
        </main>
      </div>

      <pc-bottom-nav [items]="navItems" />
    </div>
  `,
})
export class AppShellComponent {
  protected readonly navItems = PRIMARY_NAV_ITEMS;
  protected readonly locale = inject(LocaleService);
  protected readonly connectivity = inject(ConnectivityService);
  protected readonly pwaInstall = inject(PwaInstallService);
  protected readonly pushService = inject(PushNotificationService);

  protected readonly downloadIcon = LucideDownload;
  protected readonly offlineIcon = LucideWifiOff;
  protected readonly syncIcon = LucideRefreshCw;
  protected readonly bellIcon = LucideBell;
  protected readonly closeIcon = LucideX;

  protected async onInstallApp(): Promise<void> {
    await this.pwaInstall.promptInstall();
  }
}
