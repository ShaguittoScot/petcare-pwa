import { Dialog, DialogModule } from '@angular/cdk/dialog';
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  LucideBell,
  LucideCheck,
  LucideClock,
  LucideDynamicIcon,
  LucidePill,
  LucidePlus,
  LucideStethoscope,
  LucideSyringe,
  LucideTrash,
} from '@lucide/angular';
import { catchError, firstValueFrom, map, of, startWith } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { LocaleService } from '../../core/i18n/locale.service';
import { Pet } from '../../core/models/pet.model';
import {
  REMINDER_LIMITS,
  REMINDER_TYPE_OPTIONS,
  ReminderItem,
  ReminderType,
} from '../../core/models/reminder.model';
import { PetService } from '../../core/services/pet.service';
import { RemindersService } from '../../core/services/reminders.service';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
  EmptyStateComponent,
  PageHeaderComponent,
  StatusBadgeComponent,
} from '../../shared/components';
import { cardEnterAnimation, enterStateAnimation } from '../../shared/animations/enter.animations';
import { errorMessage, parseDateInput, toDateInputValue } from '../health/health-form.utils';

export type ReminderTab = 'upcoming' | 'pending' | 'completed';

interface RemindersListState {
  readonly loading: boolean;
  readonly items: ReminderItem[];
  readonly error: string | null;
}

const REMINDER_TABS: readonly { id: ReminderTab; label: string }[] = [
  { id: 'upcoming', label: 'Próximos' },
  { id: 'pending', label: 'Pendientes' },
  { id: 'completed', label: 'Completados' },
];

const REMINDER_TYPE_LABELS: Record<ReminderType, string> = {
  vaccine: 'Vacuna',
  treatment: 'Tratamiento',
  consultation: 'Consulta',
};

const REMINDER_TYPE_ICONS = {
  vaccine: LucideSyringe,
  treatment: LucidePill,
  consultation: LucideStethoscope,
} as const;

function startOfTodayMs(): number {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0).getTime();
}

@Component({
  selector: 'pc-reminders-page',
  imports: [
    DatePipe,
    DialogModule,
    ReactiveFormsModule,
    RouterLink,
    LucideDynamicIcon,
    PageHeaderComponent,
    EmptyStateComponent,
    StatusBadgeComponent,
  ],
  animations: [enterStateAnimation, cardEnterAnimation],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-page-header
      [title]="locale.t().pages.reminders.title"
      [subtitle]="locale.t().pages.reminders.subtitle"
    >
      @if (authService.isAuthenticated() && activePets().length > 0 && !showForm()) {
        <button actions type="button" class="pc-btn pc-btn-primary" (click)="openForm()">
          <svg [lucideIcon]="addIcon" [size]="18" [strokeWidth]="1.75"></svg>
          <span>Nuevo recordatorio</span>
        </button>
      }
    </pc-page-header>

    @if (!authService.isAuthenticated()) {
      <pc-empty-state
        title="Inicia sesión para consultar tus recordatorios"
        description="Necesitas una cuenta activa para gestionar próximos recordatorios e historial."
      >
        <a actions routerLink="/cuenta/acceso" class="pc-btn pc-btn-primary">Ir a iniciar sesión</a>
      </pc-empty-state>
    } @else {
      <div class="space-y-5 max-w-3xl">
        @if (actionError(); as err) {
          <div
            class="pc-card border-danger-border bg-danger-bg text-danger-fg text-sm font-medium"
            role="alert"
          >
            {{ err }}
          </div>
        }

        @if (showForm()) {
          <form
            class="pc-card space-y-4"
            [formGroup]="form"
            (ngSubmit)="onSubmit()"
            aria-label="Formulario de recordatorio"
            @cardEnter
          >
            <h2 class="pc-title-md flex items-center gap-2">
              <svg
                [lucideIcon]="bellIcon"
                [size]="20"
                [strokeWidth]="1.75"
                aria-hidden="true"
              ></svg>
              <span>Nuevo recordatorio</span>
            </h2>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label for="reminder-pet" class="pc-label">Mascota *</label>
                <select
                  id="reminder-pet"
                  formControlName="petId"
                  class="pc-input"
                  [attr.aria-invalid]="showError('petId')"
                >
                  <option value="">Selecciona una mascota</option>
                  @for (pet of activePets(); track pet.id) {
                    <option [value]="pet.id">{{ pet.name }}</option>
                  }
                </select>
                @if (showError('petId')) {
                  <p class="text-xs text-danger-fg mt-1" role="alert">Selecciona una mascota.</p>
                }
              </div>

              <div>
                <label for="reminder-type" class="pc-label">Tipo *</label>
                <select id="reminder-type" formControlName="type" class="pc-input">
                  @for (type of typeOptions; track type) {
                    <option [value]="type">{{ typeLabels[type] }}</option>
                  }
                </select>
              </div>

              <div>
                <label for="reminder-date" class="pc-label">Fecha *</label>
                <input
                  id="reminder-date"
                  type="date"
                  formControlName="dueAt"
                  class="pc-input"
                  [attr.aria-invalid]="showError('dueAt')"
                />
                @if (showError('dueAt')) {
                  <p class="text-xs text-danger-fg mt-1" role="alert">Ingresa una fecha válida.</p>
                }
              </div>

              <div class="sm:col-span-2">
                <label for="reminder-description" class="pc-label">Descripción *</label>
                <input
                  id="reminder-description"
                  type="text"
                  formControlName="description"
                  class="pc-input"
                  placeholder="Ej. Consulta de control anual"
                  [attr.maxlength]="limits.description"
                  [attr.aria-invalid]="showError('description')"
                />
                @if (showError('description')) {
                  <p class="text-xs text-danger-fg mt-1" role="alert">
                    Ingresa una descripción entre 1 y {{ limits.description }} caracteres.
                  </p>
                }
              </div>
            </div>

            <div class="flex flex-wrap gap-2.5">
              <button type="submit" class="pc-btn pc-btn-primary" [disabled]="saving()">
                {{ saving() ? 'Guardando...' : 'Guardar recordatorio' }}
              </button>
              <button
                type="button"
                class="pc-btn pc-btn-secondary"
                [disabled]="saving()"
                (click)="cancelForm()"
              >
                Cancelar
              </button>
            </div>
          </form>
        }

        <div
          class="flex gap-1 overflow-x-auto border-b border-border-subtle"
          role="tablist"
          aria-label="Filtros de recordatorios"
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
              [id]="'reminders-tab-' + tab.id"
              [attr.aria-selected]="activeTab() === tab.id"
              (click)="activeTab.set(tab.id)"
            >
              {{ tab.label }} ({{ countForTab(tab.id) }})
            </button>
          }
        </div>

        @if (state().error; as err) {
          <div
            class="pc-card border-danger-border bg-danger-bg text-danger-fg text-sm font-medium"
            role="alert"
          >
            {{ err }}
          </div>
        } @else if (state().loading) {
          <div class="pc-card text-sm text-ink-secondary" role="status" aria-live="polite">
            Cargando recordatorios...
          </div>
        } @else if (filteredItems().length === 0) {
          <pc-empty-state [title]="emptyTitle()" [description]="emptyDescription()">
            @if (activePets().length === 0) {
              <a actions routerLink="/mascotas/nueva" class="pc-btn pc-btn-primary">
                Registrar mascota
              </a>
            }
          </pc-empty-state>
        } @else {
          <ul
            class="space-y-3"
            aria-label="Listado de recordatorios"
            [@enterState]="filteredItems().length"
          >
            @for (item of filteredItems(); track item.id) {
              <li class="pc-card flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div class="min-w-0 space-y-1.5">
                  <div class="flex flex-wrap items-center gap-2">
                    <span
                      class="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-700 bg-primary-50 px-2.5 py-0.5 rounded-full"
                    >
                      <svg
                        [lucideIcon]="typeIcons[item.type]"
                        [size]="14"
                        [strokeWidth]="1.75"
                        aria-hidden="true"
                      ></svg>
                      <span>{{ typeLabels[item.type] }}</span>
                    </span>

                    @if (item.status === 'completed') {
                      <pc-status-badge label="Completado" tone="success" />
                    } @else if (isOverdue(item)) {
                      <pc-status-badge label="Atrasado" tone="warning" />
                    } @else {
                      <pc-status-badge label="Pendiente" tone="neutral" />
                    }
                  </div>

                  <p class="font-semibold text-ink-primary">{{ item.description }}</p>

                  <p class="text-sm text-ink-secondary flex flex-wrap items-center gap-x-2 gap-y-1">
                    <a
                      [routerLink]="['/mascotas', item.petId]"
                      class="font-medium text-ink-primary hover:underline"
                    >
                      {{ item.petName }}
                    </a>
                    <span>·</span>
                    <span class="inline-flex items-center gap-1">
                      <svg
                        [lucideIcon]="clockIcon"
                        [size]="14"
                        [strokeWidth]="1.75"
                        aria-hidden="true"
                      ></svg>
                      <span>{{ item.dueAt | date: 'mediumDate' }}</span>
                    </span>
                    @if (item.status === 'completed' && item.completedAt) {
                      <span>· Completado: {{ item.completedAt | date: 'mediumDate' }}</span>
                    }
                  </p>
                </div>

                <div class="flex flex-wrap gap-2 shrink-0">
                  @if (item.status === 'pending') {
                    <button
                      type="button"
                      class="pc-btn pc-btn-primary"
                      [disabled]="saving()"
                      [attr.aria-label]="'Completar recordatorio ' + item.description"
                      (click)="completeItem(item)"
                    >
                      <svg [lucideIcon]="checkIcon" [size]="16" [strokeWidth]="1.75"></svg>
                      <span>Completar</span>
                    </button>
                  }

                  @if (item.canDelete) {
                    <button
                      type="button"
                      class="pc-btn pc-btn-danger"
                      [disabled]="saving()"
                      [attr.aria-label]="'Eliminar recordatorio ' + item.description"
                      (click)="confirmDelete(item)"
                    >
                      <svg [lucideIcon]="trashIcon" [size]="16" [strokeWidth]="1.75"></svg>
                      <span>Eliminar</span>
                    </button>
                  } @else {
                    <a
                      [routerLink]="['/mascotas', item.petId, 'salud']"
                      class="pc-btn pc-btn-secondary"
                    >
                      Ver en Salud
                    </a>
                  }
                </div>
              </li>
            }
          </ul>
        }
      </div>
    }
  `,
})
export class RemindersPageComponent {
  protected readonly authService = inject(AuthService);
  protected readonly locale = inject(LocaleService);
  private readonly remindersService = inject(RemindersService);
  private readonly petService = inject(PetService);
  private readonly dialog = inject(Dialog);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly bellIcon = LucideBell;
  protected readonly addIcon = LucidePlus;
  protected readonly checkIcon = LucideCheck;
  protected readonly clockIcon = LucideClock;
  protected readonly trashIcon = LucideTrash;

  protected readonly tabs = REMINDER_TABS;
  protected readonly typeOptions = REMINDER_TYPE_OPTIONS;
  protected readonly typeLabels = REMINDER_TYPE_LABELS;
  protected readonly typeIcons = REMINDER_TYPE_ICONS;
  protected readonly limits = REMINDER_LIMITS;

  protected readonly activeTab = signal<ReminderTab>('upcoming');
  protected readonly showForm = signal(false);
  protected readonly saving = signal(false);
  protected readonly actionError = signal<string | null>(null);

  protected readonly form = this.fb.group({
    petId: ['', [Validators.required]],
    type: ['consultation' as ReminderType, [Validators.required]],
    dueAt: [toDateInputValue(new Date()), [Validators.required]],
    description: ['', [Validators.required, Validators.maxLength(REMINDER_LIMITS.description)]],
  });

  private readonly pets = toSignal(
    this.petService.watchPets().pipe(catchError(() => of<Pet[]>([]))),
    { initialValue: [] as Pet[] },
  );

  protected readonly activePets = computed(() =>
    this.pets().filter((p): p is Pet & { id: string } => Boolean(p.id) && !p.isArchived),
  );

  protected readonly state = toSignal(
    this.remindersService.watchReminders().pipe(
      map((items): RemindersListState => ({ loading: false, items, error: null })),
      startWith<RemindersListState>({ loading: true, items: [], error: null }),
      catchError((err: unknown) =>
        of<RemindersListState>({
          loading: false,
          items: [],
          error: errorMessage(err, 'No se pudieron cargar los recordatorios.'),
        }),
      ),
    ),
    { initialValue: { loading: true, items: [], error: null } as RemindersListState },
  );

  protected readonly upcomingItems = computed(() => {
    const todayStart = startOfTodayMs();
    return this.state()
      .items.filter((i) => i.status === 'pending' && i.dueAt.getTime() >= todayStart)
      .sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime());
  });

  protected readonly pendingItems = computed(() =>
    this.state()
      .items.filter((i) => i.status === 'pending')
      .sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime()),
  );

  protected readonly completedItems = computed(() =>
    this.state()
      .items.filter((i) => i.status === 'completed')
      .sort((a, b) => (b.completedAt ?? b.dueAt).getTime() - (a.completedAt ?? a.dueAt).getTime()),
  );

  protected readonly filteredItems = computed(() => {
    switch (this.activeTab()) {
      case 'upcoming':
        return this.upcomingItems();
      case 'pending':
        return this.pendingItems();
      case 'completed':
        return this.completedItems();
    }
  });

  protected countForTab(tab: ReminderTab): number {
    switch (tab) {
      case 'upcoming':
        return this.upcomingItems().length;
      case 'pending':
        return this.pendingItems().length;
      case 'completed':
        return this.completedItems().length;
    }
  }

  protected isOverdue(item: ReminderItem): boolean {
    return item.status === 'pending' && item.dueAt.getTime() < startOfTodayMs();
  }

  protected emptyTitle(): string {
    switch (this.activeTab()) {
      case 'upcoming':
        return 'No hay recordatorios próximos';
      case 'pending':
        return 'No tienes recordatorios pendientes';
      case 'completed':
        return 'Aún no hay recordatorios completados';
    }
  }

  protected emptyDescription(): string {
    switch (this.activeTab()) {
      case 'upcoming':
        return 'Las próximas dosis de vacunas, tratamientos activos y consultas programadas aparecerán aquí.';
      case 'pending':
        return 'Cuando registres vacunas con próxima dosis, tratamientos o consultas programadas los verás en esta lista.';
      case 'completed':
        return 'Al marcar recordatorios como completados o finalizar tratamientos, su historial quedará guardado aquí.';
    }
  }

  protected showError(field: 'petId' | 'dueAt' | 'description'): boolean {
    const c = this.form.controls[field];
    return c.invalid && (c.dirty || c.touched);
  }

  protected openForm(): void {
    this.actionError.set(null);
    const defaultPetId = this.activePets()[0]?.id ?? '';
    this.form.reset({
      petId: defaultPetId,
      type: 'consultation',
      dueAt: toDateInputValue(new Date()),
      description: '',
    });
    this.showForm.set(true);
  }

  protected cancelForm(): void {
    this.showForm.set(false);
    this.form.reset();
  }

  protected async onSubmit(): Promise<void> {
    this.actionError.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    const dueAt = parseDateInput(raw.dueAt);
    if (!dueAt) {
      this.form.controls.dueAt.setErrors({ required: true });
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    try {
      await this.remindersService.createReminder({
        petId: raw.petId,
        type: raw.type,
        dueAt,
        description: raw.description,
      });
      this.showForm.set(false);
      this.form.reset();
    } catch (error) {
      this.actionError.set(errorMessage(error, 'No se pudo guardar el recordatorio.'));
    } finally {
      this.saving.set(false);
    }
  }

  protected async completeItem(item: ReminderItem): Promise<void> {
    this.actionError.set(null);
    this.saving.set(true);
    try {
      await this.remindersService.markAsCompleted(item);
    } catch (error) {
      this.actionError.set(errorMessage(error, 'No se pudo completar el recordatorio.'));
    } finally {
      this.saving.set(false);
    }
  }

  protected async confirmDelete(item: ReminderItem): Promise<void> {
    if (!item.canDelete) {
      return;
    }
    const ref = this.dialog.open<boolean>(ConfirmDialogComponent, {
      data: {
        title: '¿Eliminar este recordatorio?',
        message: `Se eliminará "${item.description}" de forma permanente.`,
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
      await this.remindersService.deleteReminder(item);
    } catch (error) {
      this.actionError.set(errorMessage(error, 'No se pudo eliminar el recordatorio.'));
    } finally {
      this.saving.set(false);
    }
  }
}
