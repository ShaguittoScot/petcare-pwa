import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideArrowLeft, LucideDynamicIcon } from '@lucide/angular';
import { LocaleService } from '../../core/i18n/locale.service';
import { PageHeaderComponent } from '../../shared/components';
import { HealthPetPickerComponent } from './health-pet-picker.component';
import { PetHealthSectionComponent } from './pet-health-section.component';

@Component({
  selector: 'pc-health-page',
  imports: [
    RouterLink,
    LucideDynamicIcon,
    PageHeaderComponent,
    HealthPetPickerComponent,
    PetHealthSectionComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-page-header
      [title]="locale.t().pages.health.title"
      [subtitle]="locale.t().pages.health.subtitle"
    >
      @if (petId(); as id) {
        <a actions [routerLink]="['/mascotas', id]" class="pc-btn pc-btn-secondary">
          <svg [lucideIcon]="backIcon" [size]="18" [strokeWidth]="1.75"></svg>
          <span>Ver ficha</span>
        </a>
      }
    </pc-page-header>
    @if (petId(); as id) {
      <div class="max-w-3xl">
        <pc-pet-health-section [petId]="id" />
      </div>
    } @else {
      <pc-health-pet-picker />
    }
  `,
})
export class HealthPageComponent {
  readonly petId = input<string>();
  protected readonly locale = inject(LocaleService);
  protected readonly backIcon = LucideArrowLeft;
}
