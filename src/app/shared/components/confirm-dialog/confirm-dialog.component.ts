import { A11yModule } from '@angular/cdk/a11y';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'primary' | 'danger';
}

@Component({
  selector: 'pc-confirm-dialog',
  imports: [A11yModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="pc-card bg-surface-card shadow-[var(--shadow-elevated)]"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="pc-confirm-title"
      aria-describedby="pc-confirm-message"
      cdkTrapFocus
      cdkTrapFocusAutoCapture
    >
      <h2 id="pc-confirm-title" class="pc-title-md">
        {{ data.title }}
      </h2>
      <p id="pc-confirm-message" class="pc-subtitle mt-2">
        {{ data.message }}
      </p>
      <div class="mt-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
        <button type="button" class="pc-btn pc-btn-secondary" (click)="dialogRef.close(false)">
          {{ data.cancelLabel ?? 'Cancelar' }}
        </button>
        <button
          type="button"
          class="pc-btn"
          [class.pc-btn-danger]="data.tone === 'danger'"
          [class.pc-btn-primary]="data.tone !== 'danger'"
          cdkFocusInitial
          (click)="dialogRef.close(true)"
        >
          {{ data.confirmLabel ?? 'Confirmar' }}
        </button>
      </div>
    </div>
  `,
})
export class ConfirmDialogComponent {
  protected readonly dialogRef = inject(DialogRef<boolean>);
  protected readonly data = inject<ConfirmDialogData>(DIALOG_DATA);
}
