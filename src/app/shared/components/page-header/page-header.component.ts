import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'pc-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
      <div class="min-w-0">
        <h1 class="pc-title-lg truncate">{{ title() }}</h1>
        @if (subtitle(); as sub) {
          <p class="pc-subtitle mt-1">{{ sub }}</p>
        }
      </div>
      <div class="flex flex-wrap items-center gap-2 shrink-0">
        <ng-content select="[actions]" />
      </div>
    </header>
  `,
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly subtitle = input<string | null>(null);
}
