import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LocaleService } from '../../core/i18n/locale.service';
import { EmptyStateComponent, PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'pc-home-page',
  imports: [PageHeaderComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-page-header
      [title]="locale.t().pages.home.title"
      [subtitle]="locale.t().pages.home.subtitle"
    />
    <pc-empty-state
      [title]="locale.t().pages.home.title"
      [description]="locale.t().common.placeholderNotice"
    />
  `,
})
export class HomePageComponent {
  protected readonly locale = inject(LocaleService);
}
