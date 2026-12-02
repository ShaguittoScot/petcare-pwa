import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LocaleService } from '../../core/i18n/locale.service';
import { EmptyStateComponent, PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'pc-reminders-page',
  imports: [PageHeaderComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-page-header
      [title]="locale.t().pages.reminders.title"
      [subtitle]="locale.t().pages.reminders.subtitle"
    />
    <pc-empty-state
      [title]="locale.t().pages.reminders.title"
      [description]="locale.t().common.placeholderNotice"
    />
  `,
})
export class RemindersPageComponent {
  protected readonly locale = inject(LocaleService);
}
