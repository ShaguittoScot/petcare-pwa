import { Dialog, DialogModule } from '@angular/cdk/dialog';
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideDynamicIcon,
  LucidePencil,
  LucidePlus,
  LucideStethoscope,
  LucideTrash,
} from '@lucide/angular';
import { catchError, firstValueFrom, map, of, startWith, switchMap } from 'rxjs';
import { Consultation, HEALTH_LIMITS } from '../../core/models/health.model';
import { HealthService } from '../../core/services/health.service';
import { cardEnterAnimation, enterStateAnimation } from '../../shared/animations/enter.animations';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../shared/components';
import {
  errorMessage,
  notFutureDateValidator,
  parseDateInput,
  toDateInputValue,
} from './health-form.utils';

interface ListState {
  readonly loading: boolean;
  readonly items: Consultation[];
  readonly error: string | null;
}

type ConsultationField = 'date' | 'reason' | 'vetOrClinic' | 'diagnosis' | 'treatment' | 'notes';

@Component({
  selector: 'pc-consultations-panel',
  imports: [DatePipe, DialogModule, ReactiveFormsModule, LucideDynamicIcon],
  animations: [enterStateAnimation, cardEnterAnimation],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="space-y-4" aria-labelledby="consultations-heading">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h3 id="consultations-heading" class="pc-title-md flex items-center gap-2">
          <svg [lucideIcon]="sectionIcon" [size]="20" [strokeWidth]="1.75" aria-hidden="true"></svg>
          <span>Historial de consultas</span>
        </h3>
        @if (editing() === null) {
          <button type="button" class="pc-btn pc-btn-primary" (click)="openNew()">
            <svg [lucideIcon]="addIcon" [size]="18" [strokeWidth]="1.75"></svg>
            <span>Registrar consulta</span>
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
          aria-label="Formulario de consulta"
        >
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label for="consultation-date" class="pc-label">Fecha *</label>
              <input
                id="consultation-date"
                type="date"
                formControlName="date"
                class="pc-input"
                [max]="todayIso"
                [attr.aria-invalid]="showError('date')"
              />
              @if (showError('date')) {
                <p class="text-xs text-danger-fg mt-1" role="alert">
                  Ingresa una fecha válida que no esté en el futuro.
                </p>
              }
            </div>
            <div>
              <label for="consultation-vet" class="pc-label">Veterinario o clínica</label>
              <input
                id="consultation-vet"
                type="text"
                formControlName="vetOrClinic"
                class="pc-input"
                [attr.maxlength]="limits.vetOrClinic"
              />
              @if (showError('vetOrClinic')) {
                <p class="text-xs text-danger-fg mt-1" role="alert">
                  Máximo {{ limits.vetOrClinic }} caracteres.
                </p>
              }
            </div>
            <div class="sm:col-span-2">
              <label for="consultation-reason" class="pc-label">Motivo *</label>
              <input
                id="consultation-reason"
                type="text"
                formControlName="reason"
                class="pc-input"
                [attr.maxlength]="limits.reason"
                [attr.aria-invalid]="showError('reason')"
              />
              @if (showError('reason')) {
                <p class="text-xs text-danger-fg mt-1" role="alert">
                  Ingresa el motivo (entre 1 y {{ limits.reason }} caracteres).
                </p>
              }
            </div>
            <div class="sm:col-span-2">
              <label for="consultation-diagnosis" class="pc-label">Diagnóstico</label>
              <textarea
                id="consultation-diagnosis"
                formControlName="diagnosis"
                rows="2"
                class="pc-input"
                [attr.maxlength]="limits.longText"
              ></textarea>
            </div>
            <div class="sm:col-span-2">
              <label for="consultation-treatment" class="pc-label"
                >Tratamiento o indicaciones</label
              >
              <textarea
                id="consultation-treatment"
                formControlName="treatment"
                rows="2"
                class="pc-input"
                [attr.maxlength]="limits.longText"
              ></textarea>
            </div>
            <div class="sm:col-span-2">
              <label for="consultation-notes" class="pc-label">Notas</label>
              <textarea
                id="consultation-notes"
                formControlName="notes"
                rows="2"
                class="pc-input"
                [attr.maxlength]="limits.longText"
              ></textarea>
            </div>
          </div>
          <div class="flex flex-wrap gap-2.5">
            <button type="submit" class="pc-btn pc-btn-primary" [disabled]="saving()">
              {{ saving() ? 'Guardando...' : 'Guardar consulta' }}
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
          Cargando consultas...
        </p>
      } @else if (state().items.length === 0) {
        <p class="text-sm text-ink-secondary" role="status">
          Aún no hay consultas registradas para esta mascota.
        </p>
      } @else {
        <ul class="space-y-3" aria-label="Historial de consultas veterinarias">
          @for (item of state().items; track item.id) {
            <li
              class="rounded-xl border border-border-subtle p-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3"
            >
              <div class="min-w-0 space-y-1">
                <p class="font-semibold text-ink-primary">{{ item.reason }}</p>
                <p class="text-sm text-ink-secondary">
                  {{ item.date.toDate() | date: 'mediumDate' }}
                  @if (item.vetOrClinic) {
                    · {{ item.vetOrClinic }}
                  }
                </p>
                @if (item.diagnosis) {
                  <p class="text-sm text-ink-primary whitespace-pre-line">
                    <span class="font-medium">Diagnóstico:</span> {{ item.diagnosis }}
                  </p>
                }
                @if (item.treatment) {
                  <p class="text-sm text-ink-primary whitespace-pre-line">
                    <span class="font-medium">Indicaciones:</span> {{ item.treatment }}
                  </p>
                }
                @if (item.notes) {
                  <p class="text-sm text-ink-secondary whitespace-pre-line">{{ item.notes }}</p>
                }
              </div>
              <div class="flex gap-2 shrink-0">
                <button
                  type="button"
                  class="pc-btn pc-btn-secondary"
                  [disabled]="saving()"
                  [attr.aria-label]="'Editar consulta ' + item.reason"
                  (click)="openEdit(item)"
                >
                  <svg [lucideIcon]="editIcon" [size]="16" [strokeWidth]="1.75"></svg>
                  <span>Editar</span>
                </button>
                <button
                  type="button"
                  class="pc-btn pc-btn-danger"
                  [disabled]="saving()"
                  [attr.aria-label]="'Eliminar consulta ' + item.reason"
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
export class ConsultationsPanelComponent {
  readonly petId = input.required<string>();

  private readonly healthService = inject(HealthService);
  private readonly dialog = inject(Dialog);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly sectionIcon = LucideStethoscope;
  protected readonly addIcon = LucidePlus;
  protected readonly editIcon = LucidePencil;
  protected readonly trashIcon = LucideTrash;
  protected readonly limits = HEALTH_LIMITS;
  protected readonly todayIso = toDateInputValue(new Date());

  protected readonly editing = signal<Consultation | 'new' | null>(null);
  protected readonly saving = signal(false);
  protected readonly actionError = signal<string | null>(null);

  protected readonly form = this.fb.group({
    date: ['', [Validators.required, notFutureDateValidator]],
    reason: ['', [Validators.required, Validators.maxLength(HEALTH_LIMITS.reason)]],
    vetOrClinic: ['', [Validators.maxLength(HEALTH_LIMITS.vetOrClinic)]],
    diagnosis: ['', [Validators.maxLength(HEALTH_LIMITS.longText)]],
    treatment: ['', [Validators.maxLength(HEALTH_LIMITS.longText)]],
    notes: ['', [Validators.maxLength(HEALTH_LIMITS.longText)]],
  });

  protected readonly state = toSignal(
    toObservable(this.petId).pipe(
      switchMap((id) =>
        this.healthService.watchConsultations(id).pipe(
          map((items): ListState => ({ loading: false, items, error: null })),
          startWith<ListState>({ loading: true, items: [], error: null }),
          catchError((err: unknown) =>
            of<ListState>({
              loading: false,
              items: [],
              error: errorMessage(err, 'No se pudieron cargar las consultas.'),
            }),
          ),
        ),
      ),
    ),
    { initialValue: { loading: true, items: [], error: null } as ListState },
  );

  protected showError(name: ConsultationField): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.dirty || c.touched);
  }

  protected openNew(): void {
    this.actionError.set(null);
    this.form.reset({
      date: this.todayIso,
      reason: '',
      vetOrClinic: '',
      diagnosis: '',
      treatment: '',
      notes: '',
    });
    this.editing.set('new');
  }

  protected openEdit(item: Consultation): void {
    this.actionError.set(null);
    this.form.reset({
      date: toDateInputValue(item.date.toDate()),
      reason: item.reason,
      vetOrClinic: item.vetOrClinic ?? '',
      diagnosis: item.diagnosis ?? '',
      treatment: item.treatment ?? '',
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
    const date = parseDateInput(raw.date);
    if (!date) {
      this.form.controls.date.setErrors({ required: true });
      this.form.markAllAsTouched();
      return;
    }
    const input = {
      date,
      reason: raw.reason,
      vetOrClinic: raw.vetOrClinic,
      diagnosis: raw.diagnosis,
      treatment: raw.treatment,
      notes: raw.notes,
    };
    const current = this.editing();
    this.saving.set(true);
    try {
      if (current && current !== 'new' && current.id) {
        await this.healthService.updateConsultation(this.petId(), current.id, input);
      } else {
        await this.healthService.createConsultation(this.petId(), input);
      }
      this.editing.set(null);
      this.form.reset();
    } catch (error) {
      this.actionError.set(errorMessage(error, 'No se pudo guardar la consulta.'));
    } finally {
      this.saving.set(false);
    }
  }

  protected async confirmDelete(item: Consultation): Promise<void> {
    if (!item.id) {
      return;
    }
    const ref = this.dialog.open<boolean>(ConfirmDialogComponent, {
      data: {
        title: '¿Eliminar esta consulta?',
        message: `Se eliminará de forma permanente la consulta "${item.reason}".`,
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
      await this.healthService.deleteConsultation(this.petId(), item.id);
      if (this.editing() === item) {
        this.cancel();
      }
    } catch (error) {
      this.actionError.set(errorMessage(error, 'No se pudo eliminar la consulta.'));
    } finally {
      this.saving.set(false);
    }
  }
}
