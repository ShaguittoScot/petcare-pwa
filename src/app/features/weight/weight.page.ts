import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { LocaleService } from '../../core/i18n/locale.service';
import { EmptyStateComponent, PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'pc-weight-page',
  imports: [PageHeaderComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-page-header
      [title]="locale.t().pages.weight.title"
      [subtitle]="locale.t().pages.weight.subtitle"
    />
    <pc-empty-state
      [title]="locale.t().pages.weight.title"
      [description]="locale.t().common.placeholderNotice"
    />
  `,
})
export class WeightPageComponent {
  readonly petId = input.required<string>();
  protected readonly locale = inject(LocaleService);
}
