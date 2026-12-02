import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LocaleService } from '../../core/i18n/locale.service';
import { EmptyStateComponent, PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'pc-account-page',
  imports: [PageHeaderComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-page-header
      [title]="locale.t().pages.account.title"
      [subtitle]="locale.t().pages.account.subtitle"
    />
    <pc-empty-state
      [title]="locale.t().pages.account.title"
      [description]="locale.t().common.placeholderNotice"
    />
  `,
})
export class AccountPageComponent {
  protected readonly locale = inject(LocaleService);
}
