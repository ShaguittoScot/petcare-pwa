import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { LocaleService } from '../../core/i18n/locale.service';
import { EmptyStateComponent, PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'pc-health-page',
  imports: [PageHeaderComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-page-header
      [title]="locale.t().pages.health.title"
      [subtitle]="locale.t().pages.health.subtitle"
    />
    <pc-empty-state
      [title]="locale.t().pages.health.title"
      [description]="locale.t().common.placeholderNotice"
    />
  `,
})
export class HealthPageComponent {
  readonly petId = input<string>();
  protected readonly locale = inject(LocaleService);
}
