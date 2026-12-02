import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { LocaleService } from '../../core/i18n/locale.service';
import { EmptyStateComponent, PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'pc-pet-detail-page',
  imports: [PageHeaderComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-page-header
      [title]="locale.t().pages.petDetail.title"
      [subtitle]="locale.t().pages.petDetail.subtitle"
    />
    <pc-empty-state
      [title]="locale.t().pages.petDetail.title"
      [description]="locale.t().common.placeholderNotice"
    />
  `,
})
export class PetDetailPageComponent {
  readonly petId = input.required<string>();
  protected readonly locale = inject(LocaleService);
}
