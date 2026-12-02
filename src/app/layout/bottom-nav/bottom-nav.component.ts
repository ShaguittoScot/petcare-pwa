import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { LucideDynamicIcon } from '@lucide/angular';
import { LocaleService } from '../../core/i18n/locale.service';
import { NavItem } from '../nav-items';

@Component({
  selector: 'pc-bottom-nav',
  imports: [RouterLink, RouterLinkActive, LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav
      class="md:hidden fixed bottom-0 inset-x-0 z-30 bg-surface-card border-t border-border-subtle px-2 py-1"
      aria-label="Navegación móvil"
    >
      <ul class="grid grid-cols-5 gap-1">
        @for (item of items(); track item.id) {
          <li>
            <a
              [routerLink]="item.route"
              routerLinkActive="text-primary-700 bg-primary-50"
              [routerLinkActiveOptions]="{ exact: item.exact ?? false }"
              class="flex flex-col items-center justify-center min-h-[48px] px-1 py-1 rounded-lg text-[11px] font-medium text-ink-secondary hover:text-ink-primary transition-colors"
            >
              <svg
                [lucideIcon]="item.icon"
                [size]="18"
                [strokeWidth]="1.75"
                class="mb-1 shrink-0"
              ></svg>
              <span class="truncate max-w-full">{{ locale.t().nav[item.labelKey] }}</span>
            </a>
          </li>
        }
      </ul>
    </nav>
  `,
})
export class BottomNavComponent {
  readonly items = input.required<readonly NavItem[]>();
  protected readonly locale = inject(LocaleService);
}
