import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { LocaleService } from '../../core/i18n/locale.service';
import { EmptyStateComponent, PageHeaderComponent } from '../../shared/components';

@Component({
  selector: 'pc-pet-form-page',
  imports: [PageHeaderComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-page-header [title]="headerCopy().title" [subtitle]="headerCopy().subtitle" />
    <pc-empty-state
      [title]="headerCopy().title"
      [description]="locale.t().common.placeholderNotice"
    />
  `,
})
export class PetFormPageComponent {
  readonly petId = input<string>();
  protected readonly locale = inject(LocaleService);

  protected readonly headerCopy = computed(() =>
    this.petId() ? this.locale.t().pages.petEdit : this.locale.t().pages.petCreate,
  );
}
