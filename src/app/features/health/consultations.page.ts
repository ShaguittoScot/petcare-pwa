import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { LocaleService } from '../../core/i18n/locale.service';
import { EmptyStateComponent, PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'pc-consultations-page',
  imports: [PageHeaderComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-page-header
      [title]="locale.t().pages.consultations.title"
      [subtitle]="locale.t().pages.consultations.subtitle"
    />
    <pc-empty-state
      [title]="locale.t().pages.consultations.title"
      [description]="locale.t().common.placeholderNotice"
    />
  `,
})
export class ConsultationsPageComponent {
  readonly petId = input<string>();
  protected readonly locale = inject(LocaleService);
}
