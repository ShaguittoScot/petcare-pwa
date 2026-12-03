import { Dialog, DialogModule } from '@angular/cdk/dialog';
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  LucideDynamicIcon,
  LucidePencil,
  LucidePlus,
  LucideSyringe,
  LucideTrash,
} from '@lucide/angular';
import { catchError, firstValueFrom, map, of, startWith, switchMap } from 'rxjs';
import { HEALTH_LIMITS, Vaccine } from '../../core/models/health.model';
import { HealthService } from '../../core/services/health.service';
import { cardEnterAnimation, enterStateAnimation } from '../../shared/animations/enter.animations';
import { ConfirmDialogComponent, ConfirmDialogData } from '../../shared/components';
import {
  dateOrderValidator,
  errorMessage,
  notFutureDateValidator,
  parseDateInput,
  toDateInputValue,
} from './health-form.utils';

interface ListState {
  readonly loading: boolean;
  readonly items: Vaccine[];
  readonly error: string | null;
}

@Component({
  selector: 'pc-vaccines-panel',
  imports: [DatePipe, DialogModule, ReactiveFormsModule, LucideDynamicIcon],
  animations: [enterStateAnimation, cardEnterAnimation],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="space-y-4" aria-labelledby="vaccines-heading">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h3 id="vaccines-heading" class="pc-title-md flex items-center gap-2">
          <svg [lucideIcon]="sectionIcon" [size]="20" [strokeWidth]="1.75" aria-hidden="true"></svg>
          <span>Vacunas</span>
        </h3>
        @if (editing() === null) {
          <button type="button" class="pc-btn pc-btn-primary" (click)="openNew()">
            <svg [lucideIcon]="addIcon" [size]="18" [strokeWidth]="1.75"></svg>
            <span>Registrar vacuna</span>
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
          aria-label="Formulario de vacuna"
          @cardEnter
        >
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="sm:col-span-2">
              <label for="vaccine-name" class="pc-label">Nombre de la vacuna *</label>
              <input
                id="vaccine-name"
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
              <label for="vaccine-applied" class="pc-label">Fecha de aplicación *</label>
              <input
                id="vaccine-applied"
                type="date"
                formControlName="appliedOn"
                class="pc-input"
                [max]="todayIso"
                [attr.aria-invalid]="showError('appliedOn')"
              />
              @if (showError('appliedOn')) {
                <p class="text-xs text-danger-fg mt-1" role="alert">
                  Ingresa una fecha de aplicación válida que no esté en el futuro.
                </p>
              }
            </div>
            <div>
              <label for="vaccine-next" class="pc-label">Próxima dosis</label>
              <input
                id="vaccine-next"
                type="date"
                formControlName="nextDoseOn"
                class="pc-input"
                [attr.aria-invalid]="showOrderError()"
              />
              @if (showOrderError()) {
                <p class="text-xs text-danger-fg mt-1" role="alert">
                  La próxima dosis debe ser posterior a la fecha de aplicación.
                </p>
              }
            </div>
            <div class="sm:col-span-2">
              <label for="vaccine-notes" class="pc-label">Notas</label>
              <textarea
                id="vaccine-notes"
                formControlName="notes"
                rows="3"
                class="pc-input"
                [attr.maxlength]="limits.longText"
              ></textarea>
              @if (showError('notes')) {
                <p class="text-xs text-danger-fg mt-1" role="alert">
                  Las notas no pueden superar {{ limits.longText }} caracteres.
                </p>
              }
            </div>
          </div>
          <div class="flex flex-wrap gap-2.5">
            <button type="submit" class="pc-btn pc-btn-primary" [disabled]="saving()">
              {{ saving() ? 'Guardando...' : 'Guardar vacuna' }}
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
          Cargando vacunas...
        </p>
      } @else if (state().items.length === 0) {
        <p class="text-sm text-ink-secondary" role="status">
          Aún no hay vacunas registradas para esta mascota.
        </p>
      } @else {
        <ul
          class="space-y-3"
          aria-label="Historial de vacunas"
          [@enterState]="state().items.length"
        >
          @for (item of state().items; track item.id) {
            <li
              class="rounded-xl border border-border-subtle p-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3"
            >
              <div class="min-w-0 space-y-1">
                <p class="font-semibold text-ink-primary">{{ item.name }}</p>
                <p class="text-sm text-ink-secondary">
                  Aplicada: {{ item.appliedOn.toDate() | date: 'mediumDate' }}
                </p>
                @if (item.nextDoseOn) {
                  <p class="text-sm text-ink-secondary">
                    Próxima dosis: {{ item.nextDoseOn.toDate() | date: 'mediumDate' }}
                  </p>
                }
                @if (item.notes) {
                  <p class="text-sm text-ink-primary whitespace-pre-line">{{ item.notes }}</p>
                }
              </div>
              <div class="flex gap-2 shrink-0">
                <button
                  type="button"
                  class="pc-btn pc-btn-secondary"
                  [disabled]="saving()"
                  [attr.aria-label]="'Editar vacuna ' + item.name"
                  (click)="openEdit(item)"
                >
                  <svg [lucideIcon]="editIcon" [size]="16" [strokeWidth]="1.75"></svg>
                  <span>Editar</span>
                </button>
                <button
                  type="button"
                  class="pc-btn pc-btn-danger"
                  [disabled]="saving()"
                  [attr.aria-label]="'Eliminar vacuna ' + item.name"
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
export class VaccinesPanelComponent {
  readonly petId = input.required<string>();

  private readonly healthService = inject(HealthService);
  private readonly dialog = inject(Dialog);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly sectionIcon = LucideSyringe;
  protected readonly addIcon = LucidePlus;
  protected readonly editIcon = LucidePencil;
  protected readonly trashIcon = LucideTrash;
  protected readonly limits = HEALTH_LIMITS;
  protected readonly todayIso = toDateInputValue(new Date());

  /** `null` = formulario oculto, `'new'` = alta, Vaccine = edición. */
  protected readonly editing = signal<Vaccine | 'new' | null>(null);
  protected readonly saving = signal(false);
  protected readonly actionError = signal<string | null>(null);

  protected readonly form = this.fb.group(
    {
      name: ['', [Validators.required, Validators.maxLength(HEALTH_LIMITS.name)]],
      appliedOn: ['', [Validators.required, notFutureDateValidator]],
      nextDoseOn: [''],
      notes: ['', [Validators.maxLength(HEALTH_LIMITS.longText)]],
    },
    { validators: [dateOrderValidator('appliedOn', 'nextDoseOn', true)] },
  );

  protected readonly state = toSignal(
    toObservable(this.petId).pipe(
      switchMap((id) =>
        this.healthService.watchVaccines(id).pipe(
          map((items): ListState => ({ loading: false, items, error: null })),
          startWith<ListState>({ loading: true, items: [], error: null }),
          catchError((err: unknown) =>
            of<ListState>({
              loading: false,
              items: [],
              error: errorMessage(err, 'No se pudieron cargar las vacunas.'),
            }),
          ),
        ),
      ),
    ),
    { initialValue: { loading: true, items: [], error: null } as ListState },
  );

  protected showError(name: 'name' | 'appliedOn' | 'notes'): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.dirty || c.touched);
  }

  protected showOrderError(): boolean {
    const c = this.form.controls.nextDoseOn;
    return this.form.hasError('dateOrder') && (c.dirty || c.touched);
  }

  protected openNew(): void {
    this.actionError.set(null);
    this.form.reset({ name: '', appliedOn: this.todayIso, nextDoseOn: '', notes: '' });
    this.editing.set('new');
  }

  protected openEdit(item: Vaccine): void {
    this.actionError.set(null);
    this.form.reset({
      name: item.name,
      appliedOn: toDateInputValue(item.appliedOn.toDate()),
      nextDoseOn: item.nextDoseOn ? toDateInputValue(item.nextDoseOn.toDate()) : '',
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
    const appliedOn = parseDateInput(raw.appliedOn);
    if (!appliedOn) {
      this.form.controls.appliedOn.setErrors({ required: true });
      this.form.markAllAsTouched();
      return;
    }
    const input = {
      name: raw.name,
      appliedOn,
      nextDoseOn: parseDateInput(raw.nextDoseOn),
      notes: raw.notes,
    };
    const current = this.editing();
    this.saving.set(true);
    try {
      if (current && current !== 'new' && current.id) {
        await this.healthService.updateVaccine(this.petId(), current.id, input);
      } else {
        await this.healthService.createVaccine(this.petId(), input);
      }
      this.editing.set(null);
      this.form.reset();
    } catch (error) {
      this.actionError.set(errorMessage(error, 'No se pudo guardar la vacuna.'));
    } finally {
      this.saving.set(false);
    }
  }

  protected async confirmDelete(item: Vaccine): Promise<void> {
    if (!item.id) {
      return;
    }
    const ref = this.dialog.open<boolean>(ConfirmDialogComponent, {
      data: {
        title: `¿Eliminar la vacuna ${item.name}?`,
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
      await this.healthService.deleteVaccine(this.petId(), item.id);
      if (this.editing() === item) {
        this.cancel();
      }
    } catch (error) {
      this.actionError.set(errorMessage(error, 'No se pudo eliminar la vacuna.'));
    } finally {
      this.saving.set(false);
    }
  }
}
