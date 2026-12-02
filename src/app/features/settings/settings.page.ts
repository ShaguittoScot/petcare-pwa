import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LocaleService } from '../../core/i18n/locale.service';
import { EmptyStateComponent, PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'pc-settings-page',
  imports: [PageHeaderComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-page-header
      [title]="locale.t().pages.settings.title"
      [subtitle]="locale.t().pages.settings.subtitle"
    />
    <pc-empty-state
      [title]="locale.t().pages.settings.title"
      [description]="locale.t().common.placeholderNotice"
    />
  `,
})
export class SettingsPageComponent {
  protected readonly locale = inject(LocaleService);
}
