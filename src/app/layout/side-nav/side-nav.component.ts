import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { LocaleService } from '../../core/i18n/locale.service';
import { StatusBadgeComponent } from '../../shared/components';
import { NavItem } from '../nav-items';

@Component({
  selector: 'pc-side-nav',
  imports: [RouterLink, RouterLinkActive, LucideDynamicIcon, StatusBadgeComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside
      class="hidden md:flex md:flex-col md:w-64 md:shrink-0 bg-surface-card border-r border-border-subtle min-h-screen p-4"
      aria-label="Navegación principal"
    >
      <div class="px-2 py-3 mb-4 flex items-center justify-between gap-2">
        <div>
          <span class="text-xl font-bold tracking-tight text-primary-700">
            {{ locale.t().app.name }}
          </span>
          <p class="pc-caption mt-0.5">{{ locale.t().app.tagline }}</p>
        </div>
        <pc-status-badge [label]="locale.t().app.stageBadge" tone="info" />
      </div>

      <nav class="flex flex-col gap-1">
        @for (item of items(); track item.id) {
          <a
            [routerLink]="item.route"
            routerLinkActive="bg-primary-50 text-primary-700 border-primary-200"
            [routerLinkActiveOptions]="{ exact: item.exact ?? false }"
            class="flex items-center gap-3 min-h-[44px] px-3 py-2 rounded-lg text-sm font-medium text-ink-secondary border border-transparent hover:bg-surface-subtle hover:text-ink-primary transition-colors"
          >
            <svg [lucideIcon]="item.icon" [size]="18" [strokeWidth]="1.75" class="shrink-0"></svg>
            <span>{{ locale.t().nav[item.labelKey] }}</span>
          </a>
        }
      </nav>
    </aside>
  `,
})
export class SideNavComponent {
  readonly items = input.required<readonly NavItem[]>();
  protected readonly locale = inject(LocaleService);
}
