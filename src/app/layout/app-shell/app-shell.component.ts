import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LocaleService } from '../../core/i18n/locale.service';
import { StatusBadgeComponent } from '../../shared/components';
import { BottomNavComponent } from '../bottom-nav/bottom-nav.component';
import { PRIMARY_NAV_ITEMS } from '../nav-items';
import { SideNavComponent } from '../side-nav/side-nav.component';

@Component({
  selector: 'pc-app-shell',
  imports: [RouterOutlet, SideNavComponent, BottomNavComponent, StatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen flex flex-col md:flex-row bg-surface-canvas text-ink-primary">
      <pc-side-nav [items]="navItems" />

      <div class="flex-1 flex flex-col min-w-0">
        <header
          class="md:hidden sticky top-0 z-20 bg-surface-card/95 backdrop-blur border-b border-border-subtle px-4 h-14 flex items-center justify-between"
        >
          <span class="text-lg font-bold tracking-tight text-primary-700">
            {{ locale.t().app.name }}
          </span>
          <pc-status-badge [label]="locale.t().app.stageBadge" tone="info" />
        </header>

        <main
          class="flex-1 w-full max-w-[var(--pc-container-max)] mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-8"
        >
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
}
