import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { LocaleService } from '../../core/i18n/locale.service';
import { EmptyStateComponent, PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'pc-vaccines-page',
  imports: [PageHeaderComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-page-header
      [title]="locale.t().pages.vaccines.title"
      [subtitle]="locale.t().pages.vaccines.subtitle"
    />
    <pc-empty-state
      [title]="locale.t().pages.vaccines.title"
      [description]="locale.t().common.placeholderNotice"
    />
  `,
})
export class VaccinesPageComponent {
  readonly petId = input.required<string>();
  protected readonly locale = inject(LocaleService);
}
