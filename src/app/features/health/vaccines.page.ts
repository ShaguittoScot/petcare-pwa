import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideArrowLeft, LucideDynamicIcon } from '@lucide/angular';
import { LocaleService } from '../../core/i18n/locale.service';
import { PageHeaderComponent } from '../../shared/components';
import { HealthPetPickerComponent } from './health-pet-picker.component';
import { VaccinesPanelComponent } from './vaccines-panel.component';

@Component({
  selector: 'pc-vaccines-page',
  imports: [
    RouterLink,
    LucideDynamicIcon,
    PageHeaderComponent,
    HealthPetPickerComponent,
    VaccinesPanelComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-page-header
      [title]="locale.t().pages.vaccines.title"
      [subtitle]="locale.t().pages.vaccines.subtitle"
    >
      @if (petId(); as id) {
        <a actions [routerLink]="['/mascotas', id]" class="pc-btn pc-btn-secondary">
          <svg [lucideIcon]="backIcon" [size]="18" [strokeWidth]="1.75"></svg>
          <span>Ver ficha</span>
        </a>
      }
    </pc-page-header>
    @if (petId(); as id) {
      <div class="pc-card max-w-3xl">
        <pc-vaccines-panel [petId]="id" />
      </div>
    } @else {
      <pc-health-pet-picker segment="vacunas" />
    }
  `,
})
export class VaccinesPageComponent {
  readonly petId = input<string>();
  protected readonly locale = inject(LocaleService);
  protected readonly backIcon = LucideArrowLeft;
}
