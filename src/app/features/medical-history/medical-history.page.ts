import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { LocaleService } from '../../core/i18n/locale.service';
import { EmptyStateComponent, PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'pc-medical-history-page',
  imports: [PageHeaderComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-page-header
      [title]="locale.t().pages.medicalHistory.title"
      [subtitle]="locale.t().pages.medicalHistory.subtitle"
    />
    <pc-empty-state
      [title]="locale.t().pages.medicalHistory.title"
      [description]="locale.t().common.placeholderNotice"
    />
  `,
})
export class MedicalHistoryPageComponent {
  readonly petId = input.required<string>();
  protected readonly locale = inject(LocaleService);
}
