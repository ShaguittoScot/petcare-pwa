import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LocaleService } from '../../core/i18n/locale.service';
import { EmptyStateComponent, PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'pc-dashboard-page',
  imports: [PageHeaderComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-page-header
      [title]="locale.t().pages.dashboard.title"
      [subtitle]="locale.t().pages.dashboard.subtitle"
    />
    <pc-empty-state
      [title]="locale.t().pages.dashboard.title"
      [description]="locale.t().common.placeholderNotice"
    />
  `,
})
export class DashboardPageComponent {
  protected readonly locale = inject(LocaleService);
}
