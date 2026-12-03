import { Dialog, DialogModule } from '@angular/cdk/dialog';
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideDynamicIcon,
  LucidePencil,
  LucidePill,
  LucidePlus,
  LucideTrash,
} from '@lucide/angular';
import { catchError, firstValueFrom, map, of, startWith, switchMap } from 'rxjs';
import {
  HEALTH_LIMITS,
  TREATMENT_STATUS_OPTIONS,
  Treatment,
  TreatmentStatus,
} from '../../core/models/health.model';
import { HealthService } from '../../core/services/health.service';
import { cardEnterAnimation, enterStateAnimation } from '../../shared/animations/enter.animations';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
  StatusBadgeComponent,
} from '../../shared/components';
import {
  TREATMENT_STATUS_LABELS,
  dateOrderValidator,
  errorMessage,
  parseDateInput,
  toDateInputValue,
} from './health-form.utils';

interface ListState {
  readonly loading: boolean;
  readonly items: Treatment[];
  readonly error: string | null;
}

@Component({
  selector: 'pc-treatments-panel',
  imports: [DatePipe, DialogModule, ReactiveFormsModule, LucideDynamicIcon, StatusBadgeComponent],
  animations: [enterStateAnimation, cardEnterAnimation],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="space-y-4" aria-labelledby="treatments-heading">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h3 id="treatments-heading" class="pc-title-md flex items-center gap-2">
          <svg [lucideIcon]="sectionIcon" [size]="20" [strokeWidth]="1.75" aria-hidden="true"></svg>
          <span>Tratamientos y medicamentos</span>
        </h3>
        @if (editing() === null) {
          <button type="button" class="pc-btn pc-btn-primary" (click)="openNew()">
            <svg [lucideIcon]="addIcon" [size]="18" [strokeWidth]="1.75"></svg>
            <span>Registrar tratamiento</span>
          </button>
        }
      </div>

      @if (actionError(); as err) {
        <div
          class="p-3 rounded-lg border border-danger-border bg-danger-bg text-danger-fg text-sm font-medium"
          role="alert"
        >
          {{ err }}
        </div>
      }

      @if (editing() !== null) {
        <form
          class="rounded-xl border border-border-subtle p-4 space-y-4"
          [formGroup]="form"
          (ngSubmit)="onSubmit()"
          aria-label="Formulario de tratamiento"
          @cardEnter
        >
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="sm:col-span-2">
              <label for="treatment-name" class="pc-label">Tratamiento o medicamento *</label>
              <input
                id="treatment-name"
                type="text"
                formControlName="name"
                class="pc-input"
                [attr.maxlength]="limits.name"
                [attr.aria-invalid]="showError('name')"
              />
              @if (showError('name')) {
                <p class="text-xs text-danger-fg mt-1" role="alert">
                  Ingresa un nombre entre 1 y {{ limits.name }} caracteres.
                </p>
              }
            </div>
            <div>
              <label for="treatment-dose" class="pc-label">Dosis *</label>
              <input
                id="treatment-dose"
                type="text"
                formControlName="dose"
                class="pc-input"
                placeholder="Ej. 1 tableta, 5 ml"
                [attr.maxlength]="limits.dose"
                [attr.aria-invalid]="showError('dose')"
              />
              @if (showError('dose')) {
                <p class="text-xs text-danger-fg mt-1" role="alert">
                  Ingresa la dosis (máximo {{ limits.dose }} caracteres).
                </p>
              }
            </div>
            <div>
              <label for="treatment-frequency" class="pc-label">Frecuencia *</label>
              <input
                id="treatment-frequency"
                type="text"
                formControlName="frequency"
                class="pc-input"
                placeholder="Ej. Cada 12 horas"
                [attr.maxlength]="limits.frequency"
                [attr.aria-invalid]="showError('frequency')"
              />
              @if (showError('frequency')) {
                <p class="text-xs text-danger-fg mt-1" role="alert">
                  Ingresa la frecuencia (máximo {{ limits.frequency }} caracteres).
                </p>
              }
            </div>
            <div>
              <label for="treatment-start" class="pc-label">Fecha de inicio *</label>
              <input
                id="treatment-start"
                type="date"
                formControlName="startDate"
                class="pc-input"
                [attr.aria-invalid]="showError('startDate')"
              />
              @if (showError('startDate')) {
                <p class="text-xs text-danger-fg mt-1" role="alert">
                  Ingresa una fecha de inicio válida.
                </p>
              }
            </div>
            <div>
              <label for="treatment-end" class="pc-label">Fecha de finalización</label>
              <input
                id="treatment-end"
                type="date"
                formControlName="endDate"
                class="pc-input"
                [attr.aria-invalid]="showOrderError()"
              />
              @if (showOrderError()) {
                <p class="text-xs text-danger-fg mt-1" role="alert">
                  La finalización no puede ser anterior al inicio.
                </p>
              }
            </div>
            <div>
              <label for="treatment-status" class="pc-label">Estado *</label>
              <select id="treatment-status" formControlName="status" class="pc-input">
                @for (s of statusOptions; track s) {
                  <option [value]="s">{{ statusLabels[s] }}</option>
                }
              </select>
            </div>
            <div class="sm:col-span-2">
              <label for="treatment-notes" class="pc-label">Indicaciones y notas</label>
              <textarea
                id="treatment-notes"
                formControlName="notes"
                rows="3"
                class="pc-input"
                [attr.maxlength]="limits.longText"
              ></textarea>
              @if (showError('notes')) {
                <p class="text-xs text-danger-fg mt-1" role="alert">
                  Las indicaciones no pueden superar {{ limits.longText }} caracteres.
                </p>
              }
            </div>
          </div>
          <div class="flex flex-wrap gap-2.5">
            <button type="submit" class="pc-btn pc-btn-primary" [disabled]="saving()">
              {{ saving() ? 'Guardando...' : 'Guardar tratamiento' }}
            </button>
            <button
              type="button"
              class="pc-btn pc-btn-secondary"
              [disabled]="saving()"
              (click)="cancel()"
            >
              Cancelar
            </button>
          </div>
        </form>
      }

      @if (state().error; as err) {
        <div
          class="p-3 rounded-lg border border-danger-border bg-danger-bg text-danger-fg text-sm font-medium"
          role="alert"
        >
          {{ err }}
        </div>
      } @else if (state().loading) {
        <p class="text-sm text-ink-secondary" role="status" aria-live="polite">
          Cargando tratamientos...
        </p>
      } @else if (state().items.length === 0) {
        <p class="text-sm text-ink-secondary" role="status">
          Aún no hay tratamientos registrados para esta mascota.
        </p>
      } @else {
        <ul
          class="space-y-3"
          aria-label="Historial de tratamientos"
          [@enterState]="state().items.length"
        >
          @for (item of state().items; track item.id) {
            <li
              class="rounded-xl border border-border-subtle p-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3"
            >
              <div class="min-w-0 space-y-1">
                <div class="flex flex-wrap items-center gap-2">
                  <p class="font-semibold text-ink-primary">{{ item.name }}</p>
                  <pc-status-badge
                    [label]="statusLabels[item.status]"
                    [tone]="item.status === 'active' ? 'success' : 'neutral'"
                  />
                </div>
                <p class="text-sm text-ink-secondary">{{ item.dose }} · {{ item.frequency }}</p>
                <p class="text-sm text-ink-secondary">
                  Desde {{ item.startDate.toDate() | date: 'mediumDate' }}
                  @if (item.endDate) {
                    hasta {{ item.endDate.toDate() | date: 'mediumDate' }}
                  }
                </p>
                @if (item.notes) {
                  <p class="text-sm text-ink-primary whitespace-pre-line">{{ item.notes }}</p>
                }
              </div>
              <div class="flex gap-2 shrink-0">
                <button
                  type="button"
                  class="pc-btn pc-btn-secondary"
                  [disabled]="saving()"
                  [attr.aria-label]="'Editar tratamiento ' + item.name"
                  (click)="openEdit(item)"
                >
                  <svg [lucideIcon]="editIcon" [size]="16" [strokeWidth]="1.75"></svg>
                  <span>Editar</span>
                </button>
                <button
                  type="button"
                  class="pc-btn pc-btn-danger"
                  [disabled]="saving()"
                  [attr.aria-label]="'Eliminar tratamiento ' + item.name"
                  (click)="confirmDelete(item)"
                >
                  <svg [lucideIcon]="trashIcon" [size]="16" [strokeWidth]="1.75"></svg>
                  <span>Eliminar</span>
                </button>
              </div>
            </li>
          }
        </ul>
      }
    </section>
  `,
})
export class TreatmentsPanelComponent {
  readonly petId = input.required<string>();

  private readonly healthService = inject(HealthService);
  private readonly dialog = inject(Dialog);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly sectionIcon = LucidePill;
  protected readonly addIcon = LucidePlus;
  protected readonly editIcon = LucidePencil;
  protected readonly trashIcon = LucideTrash;
  protected readonly limits = HEALTH_LIMITS;
  protected readonly statusOptions = TREATMENT_STATUS_OPTIONS;
  protected readonly statusLabels = TREATMENT_STATUS_LABELS;

  protected readonly editing = signal<Treatment | 'new' | null>(null);
  protected readonly saving = signal(false);
  protected readonly actionError = signal<string | null>(null);

  protected readonly form = this.fb.group(
    {
      name: ['', [Validators.required, Validators.maxLength(HEALTH_LIMITS.name)]],
      dose: ['', [Validators.required, Validators.maxLength(HEALTH_LIMITS.dose)]],
      frequency: ['', [Validators.required, Validators.maxLength(HEALTH_LIMITS.frequency)]],
      startDate: ['', [Validators.required]],
      endDate: [''],
      status: ['active' as TreatmentStatus, [Validators.required]],
      notes: ['', [Validators.maxLength(HEALTH_LIMITS.longText)]],
    },
    { validators: [dateOrderValidator('startDate', 'endDate', false)] },
  );

  protected readonly state = toSignal(
    toObservable(this.petId).pipe(
      switchMap((id) =>
        this.healthService.watchTreatments(id).pipe(
          map((items): ListState => ({ loading: false, items, error: null })),
          startWith<ListState>({ loading: true, items: [], error: null }),
          catchError((err: unknown) =>
            of<ListState>({
              loading: false,
              items: [],
              error: errorMessage(err, 'No se pudieron cargar los tratamientos.'),
            }),
          ),
        ),
      ),
    ),
    { initialValue: { loading: true, items: [], error: null } as ListState },
  );

  protected showError(name: 'name' | 'dose' | 'frequency' | 'startDate' | 'notes'): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.dirty || c.touched);
  }

  protected showOrderError(): boolean {
    const c = this.form.controls.endDate;
    return this.form.hasError('dateOrder') && (c.dirty || c.touched);
  }

  protected openNew(): void {
    this.actionError.set(null);
    this.form.reset({
      name: '',
      dose: '',
      frequency: '',
      startDate: toDateInputValue(new Date()),
      endDate: '',
      status: 'active',
      notes: '',
    });
    this.editing.set('new');
  }

  protected openEdit(item: Treatment): void {
    this.actionError.set(null);
    this.form.reset({
      name: item.name,
      dose: item.dose,
      frequency: item.frequency,
      startDate: toDateInputValue(item.startDate.toDate()),
      endDate: item.endDate ? toDateInputValue(item.endDate.toDate()) : '',
      status: item.status,
      notes: item.notes ?? '',
    });
    this.editing.set(item);
  }

  protected cancel(): void {
    this.editing.set(null);
    this.form.reset();
  }

  protected async onSubmit(): Promise<void> {
    this.actionError.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    const startDate = parseDateInput(raw.startDate);
    if (!startDate) {
      this.form.controls.startDate.setErrors({ required: true });
      this.form.markAllAsTouched();
      return;
    }
    const input = {
      name: raw.name,
      dose: raw.dose,
      frequency: raw.frequency,
      startDate,
      endDate: parseDateInput(raw.endDate),
      status: raw.status,
      notes: raw.notes,
    };
    const current = this.editing();
    this.saving.set(true);
    try {
      if (current && current !== 'new' && current.id) {
        await this.healthService.updateTreatment(this.petId(), current.id, input);
      } else {
        await this.healthService.createTreatment(this.petId(), input);
      }
      this.editing.set(null);
      this.form.reset();
    } catch (error) {
      this.actionError.set(errorMessage(error, 'No se pudo guardar el tratamiento.'));
    } finally {
      this.saving.set(false);
    }
  }

  protected async confirmDelete(item: Treatment): Promise<void> {
    if (!item.id) {
      return;
    }
    const ref = this.dialog.open<boolean>(ConfirmDialogComponent, {
      data: {
        title: `¿Eliminar el tratamiento ${item.name}?`,
        message: 'El registro se eliminará de forma permanente del historial.',
        confirmLabel: 'Eliminar',
        cancelLabel: 'Cancelar',
        tone: 'danger',
      } satisfies ConfirmDialogData,
    });
    if (!(await firstValueFrom(ref.closed))) {
      return;
    }
    this.actionError.set(null);
    this.saving.set(true);
    try {
      await this.healthService.deleteTreatment(this.petId(), item.id);
      if (this.editing() === item) {
        this.cancel();
      }
    } catch (error) {
      this.actionError.set(errorMessage(error, 'No se pudo eliminar el tratamiento.'));
    } finally {
      this.saving.set(false);
    }
  }
}
