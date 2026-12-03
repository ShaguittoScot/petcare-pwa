import { ChangeDetectionStrategy, Component, input, linkedSignal } from '@angular/core';
import { LucideDynamicIcon, LucideHeartPulse } from '@lucide/angular';
import { ConsultationsPanelComponent } from './consultations-panel.component';
import { TreatmentsPanelComponent } from './treatments-panel.component';
import { VaccinesPanelComponent } from './vaccines-panel.component';

export type HealthTab = 'vaccines' | 'treatments' | 'consultations';

const TABS: readonly { id: HealthTab; label: string }[] = [
  { id: 'vaccines', label: 'Vacunas' },
  { id: 'treatments', label: 'Tratamientos' },
  { id: 'consultations', label: 'Consultas' },
];

/** Sección de Salud integrada en el detalle de cada mascota (Fase 10). */
@Component({
  selector: 'pc-pet-health-section',
  imports: [
    LucideDynamicIcon,
    VaccinesPanelComponent,
    TreatmentsPanelComponent,
    ConsultationsPanelComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="pc-card space-y-5" aria-labelledby="pet-health-heading">
      <h2 id="pet-health-heading" class="pc-title-md flex items-center gap-2">
        <svg [lucideIcon]="healthIcon" [size]="20" [strokeWidth]="1.75" aria-hidden="true"></svg>
        <span>Salud</span>
      </h2>

      <div
        class="flex gap-1 overflow-x-auto border-b border-border-subtle"
        role="tablist"
        aria-label="Registros de salud"
      >
        @for (tab of tabs; track tab.id) {
          <button
            type="button"
            role="tab"
            class="px-3 py-2 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition-colors"
            [class.border-primary-600]="activeTab() === tab.id"
            [class.text-primary-600]="activeTab() === tab.id"
            [class.border-transparent]="activeTab() !== tab.id"
            [class.text-ink-secondary]="activeTab() !== tab.id"
            [id]="'health-tab-' + tab.id"
            [attr.aria-selected]="activeTab() === tab.id"
            [attr.aria-controls]="'health-panel-' + tab.id"
            (click)="activeTab.set(tab.id)"
          >
            {{ tab.label }}
          </button>
        }
      </div>

      <div
        role="tabpanel"
        [id]="'health-panel-' + activeTab()"
        [attr.aria-labelledby]="'health-tab-' + activeTab()"
      >
        @switch (activeTab()) {
          @case ('vaccines') {
            <pc-vaccines-panel [petId]="petId()" />
          }
          @case ('treatments') {
            <pc-treatments-panel [petId]="petId()" />
          }
          @case ('consultations') {
            <pc-consultations-panel [petId]="petId()" />
          }
        }
      </div>
    </section>
  `,
})
export class PetHealthSectionComponent {
  readonly petId = input.required<string>();
  readonly initialTab = input<HealthTab>('vaccines');

  protected readonly healthIcon = LucideHeartPulse;
  protected readonly tabs = TABS;
  protected readonly activeTab = linkedSignal(() => this.initialTab());
}
