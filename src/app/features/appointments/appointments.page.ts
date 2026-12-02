import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { LocaleService } from '../../core/i18n/locale.service';
import { EmptyStateComponent, PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'pc-appointments-page',
  imports: [PageHeaderComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-page-header
      [title]="locale.t().pages.appointments.title"
      [subtitle]="locale.t().pages.appointments.subtitle"
    />
    <pc-empty-state
      [title]="locale.t().pages.appointments.title"
      [description]="locale.t().common.placeholderNotice"
    />
  `,
})
export class AppointmentsPageComponent {
  readonly petId = input<string>();
  protected readonly locale = inject(LocaleService);
}
