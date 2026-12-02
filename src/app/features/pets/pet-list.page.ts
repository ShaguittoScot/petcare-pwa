import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LocaleService } from '../../core/i18n/locale.service';
import { EmptyStateComponent, PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'pc-pet-list-page',
  imports: [PageHeaderComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-page-header
      [title]="locale.t().pages.petsList.title"
      [subtitle]="locale.t().pages.petsList.subtitle"
    />
    <pc-empty-state
      [title]="locale.t().pages.petsList.title"
      [description]="locale.t().common.placeholderNotice"
    />
  `,
})
export class PetListPageComponent {
  protected readonly locale = inject(LocaleService);
}
