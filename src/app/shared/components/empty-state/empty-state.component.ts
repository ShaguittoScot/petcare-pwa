import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { LucideDynamicIcon, LucidePawPrint } from '@lucide/angular';

@Component({
  selector: 'pc-empty-state',
  imports: [LucideDynamicIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      class="pc-card flex flex-col items-center text-center py-10 px-6"
      role="status"
      aria-live="polite"
    >
      <div
        class="w-12 h-12 rounded-full bg-primary-50 text-primary-600 flex items-center justify-center mb-4"
        aria-hidden="true"
      >
        <ng-content select="[icon]">
          <svg [lucideIcon]="defaultIcon" [size]="24" [strokeWidth]="1.75"></svg>
        </ng-content>
      </div>
      <h2 class="pc-title-md">{{ title() }}</h2>
      @if (description(); as desc) {
        <p class="pc-subtitle mt-2 max-w-md">{{ desc }}</p>
      }
      <div class="mt-5 flex flex-wrap justify-center gap-3">
        <ng-content select="[actions]" />
      </div>
    </section>
  `,
})
export class EmptyStateComponent {
  readonly title = input.required<string>();
  readonly description = input<string | null>(null);
  protected readonly defaultIcon = LucidePawPrint;
}
