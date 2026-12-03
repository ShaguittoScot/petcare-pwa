import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import {
  LucideBell,
  LucideChevronRight,
  LucideDynamicIcon,
  LucideHeartPulse,
  LucidePawPrint,
  LucidePill,
  LucidePlus,
  LucideStethoscope,
  LucideSyringe,
} from '@lucide/angular';
import { catchError, combineLatest, map, of, startWith, switchMap } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { LocaleService } from '../../core/i18n/locale.service';
import { Treatment } from '../../core/models/health.model';
import { Pet } from '../../core/models/pet.model';
import { ReminderItem } from '../../core/models/reminder.model';
import { HealthService } from '../../core/services/health.service';
import { PetService } from '../../core/services/pet.service';
import { RemindersService } from '../../core/services/reminders.service';
import {
  EmptyStateComponent,
  PageHeaderComponent,
  StatusBadgeComponent,
} from '../../shared/components';
import { enterStateAnimation } from '../../shared/animations/enter.animations';
import { PET_SPECIES_LABELS } from '../pets/pet-labels';

export interface ActiveTreatmentSummary {
  readonly id: string;
  readonly petId: string;
  readonly petName: string;
  readonly treatment: Treatment;
}

export interface RecentHealthActivity {
  readonly id: string;
  readonly petId: string;
  readonly petName: string;
  readonly kind: 'vaccine' | 'treatment' | 'consultation';
  readonly label: string;
  readonly date: Date;
}

interface DashboardState {
  readonly loading: boolean;
  readonly error: string | null;
  readonly activePets: Pet[];
  readonly reminders: ReminderItem[];
  readonly activeTreatments: ActiveTreatmentSummary[];
  readonly recentActivity: RecentHealthActivity[];
}

const ACTIVITY_LABELS: Record<RecentHealthActivity['kind'], string> = {
  vaccine: 'Vacuna',
  treatment: 'Tratamiento',
  consultation: 'Consulta',
};

const ACTIVITY_ICONS = {
  vaccine: LucideSyringe,
  treatment: LucidePill,
  consultation: LucideStethoscope,
} as const;

function startOfTodayMs(): number {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0).getTime();
}

@Component({
  selector: 'pc-home-page',
  imports: [
    DatePipe,
    RouterLink,
    LucideDynamicIcon,
    PageHeaderComponent,
    EmptyStateComponent,
    StatusBadgeComponent,
  ],
  animations: [enterStateAnimation],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-page-header
      [title]="locale.t().pages.home.title"
      [subtitle]="locale.t().pages.home.subtitle"
    >
      @if (authService.isAuthenticated()) {
        <a actions routerLink="/mascotas/nueva" class="pc-btn pc-btn-primary">
          <svg [lucideIcon]="addIcon" [size]="18" [strokeWidth]="1.75"></svg>
          <span>Nueva mascota</span>
        </a>
      }
    </pc-page-header>

    @if (!authService.isAuthenticated()) {
      <pc-empty-state
        title="Bienvenido a PetCare"
        description="Inicia sesión para consultar el resumen de tus mascotas, salud y próximos recordatorios."
      >
        <a actions routerLink="/cuenta/acceso" class="pc-btn pc-btn-primary">Ir a iniciar sesión</a>
      </pc-empty-state>
    } @else if (state().error; as err) {
      <div
        class="pc-card border-danger-border bg-danger-bg text-danger-fg text-sm font-medium"
        role="alert"
      >
        {{ err }}
      </div>
    } @else if (state().loading) {
      <div class="pc-card text-sm text-ink-secondary" role="status" aria-live="polite">
        Cargando resumen de tu cuenta...
      </div>
    } @else if (state().activePets.length === 0) {
      <div class="space-y-6 max-w-4xl">
        <pc-empty-state
          title="Comienza registrando a tu primera mascota"
          description="Desde aquí verás el estado de tus mascotas, sus tratamientos activos, actividad de salud y próximos recordatorios."
        >
          <a actions routerLink="/mascotas/nueva" class="pc-btn pc-btn-primary">
            <svg [lucideIcon]="addIcon" [size]="18" [strokeWidth]="1.75"></svg>
            <span>Registrar mascota</span>
          </a>
          <a actions routerLink="/mascotas" class="pc-btn pc-btn-secondary">Ver mis mascotas</a>
        </pc-empty-state>

        <section class="grid grid-cols-1 sm:grid-cols-3 gap-4" aria-label="Accesos rápidos">
          <a
            routerLink="/mascotas"
            class="pc-card flex items-center justify-between gap-3 hover:border-primary-600"
          >
            <span class="flex items-center gap-3 font-medium text-ink-primary">
              <svg
                [lucideIcon]="pawIcon"
                [size]="20"
                [strokeWidth]="1.75"
                class="text-primary-600"
              ></svg>
              <span>Mascotas</span>
            </span>
            <svg
              [lucideIcon]="chevronIcon"
              [size]="18"
              [strokeWidth]="1.75"
              class="text-ink-muted"
            ></svg>
          </a>
          <a
            routerLink="/salud"
            class="pc-card flex items-center justify-between gap-3 hover:border-primary-600"
          >
            <span class="flex items-center gap-3 font-medium text-ink-primary">
              <svg
                [lucideIcon]="healthIcon"
                [size]="20"
                [strokeWidth]="1.75"
                class="text-primary-600"
              ></svg>
              <span>Salud</span>
            </span>
            <svg
              [lucideIcon]="chevronIcon"
              [size]="18"
              [strokeWidth]="1.75"
              class="text-ink-muted"
            ></svg>
          </a>
          <a
            routerLink="/recordatorios"
            class="pc-card flex items-center justify-between gap-3 hover:border-primary-600"
          >
            <span class="flex items-center gap-3 font-medium text-ink-primary">
              <svg
                [lucideIcon]="bellIcon"
                [size]="20"
                [strokeWidth]="1.75"
                class="text-primary-600"
              ></svg>
              <span>Recordatorios</span>
            </span>
            <svg
              [lucideIcon]="chevronIcon"
              [size]="18"
              [strokeWidth]="1.75"
              class="text-ink-muted"
            ></svg>
          </a>
        </section>
      </div>
    } @else {
      <div class="space-y-6 max-w-5xl">
        <!-- Accesos rápidos y conteo real -->
        <section
          class="grid grid-cols-1 sm:grid-cols-3 gap-4"
          aria-label="Resumen y accesos rápidos"
        >
          <a
            routerLink="/mascotas"
            class="pc-card flex items-center justify-between gap-3 hover:border-primary-600"
          >
            <div>
              <p class="pc-caption">Mascotas activas</p>
              <p class="text-2xl font-bold text-ink-primary mt-0.5">
                {{ state().activePets.length }}
              </p>
            </div>
            <svg
              [lucideIcon]="pawIcon"
              [size]="24"
              [strokeWidth]="1.75"
              class="text-primary-600"
              aria-hidden="true"
            ></svg>
          </a>

          <a
            routerLink="/recordatorios"
            class="pc-card flex items-center justify-between gap-3 hover:border-primary-600"
          >
            <div>
              <p class="pc-caption">Recordatorios pendientes</p>
              <p class="text-2xl font-bold text-ink-primary mt-0.5">
                {{ pendingReminders().length }}
              </p>
              @if (overdueCount() > 0) {
                <p class="text-xs text-warning-fg font-medium mt-0.5">
                  {{ overdueCount() }} vencido(s)
                </p>
              }
            </div>
            <svg
              [lucideIcon]="bellIcon"
              [size]="24"
              [strokeWidth]="1.75"
              class="text-primary-600"
              aria-hidden="true"
            ></svg>
          </a>

          <a
            routerLink="/salud"
            class="pc-card flex items-center justify-between gap-3 hover:border-primary-600"
          >
            <div>
              <p class="pc-caption">Tratamientos activos</p>
              <p class="text-2xl font-bold text-ink-primary mt-0.5">
                {{ state().activeTreatments.length }}
              </p>
            </div>
            <svg
              [lucideIcon]="healthIcon"
              [size]="24"
              [strokeWidth]="1.75"
              class="text-primary-600"
              aria-hidden="true"
            ></svg>
          </a>
        </section>

        <div
          class="grid grid-cols-1 lg:grid-cols-2 gap-6"
          [@enterState]="state().activePets.length"
        >
          <!-- Próximos recordatorios y vencidos -->
          <section class="pc-card space-y-4" aria-labelledby="home-reminders-heading">
            <div class="flex items-center justify-between gap-2">
              <h2 id="home-reminders-heading" class="pc-title-md flex items-center gap-2">
                <svg
                  [lucideIcon]="bellIcon"
                  [size]="18"
                  [strokeWidth]="1.75"
                  aria-hidden="true"
                ></svg>
                <span>Próximos y vencidos</span>
              </h2>
              <a
                routerLink="/recordatorios"
                class="text-sm font-medium text-primary-600 hover:underline"
              >
                Ver todos
              </a>
            </div>

            @if (visibleReminders().length === 0) {
              <p class="text-sm text-ink-secondary">No tienes recordatorios pendientes.</p>
            } @else {
              <ul class="divide-y divide-border-subtle">
                @for (item of visibleReminders(); track item.id) {
                  <li class="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                    <div class="min-w-0">
                      <p class="font-medium text-ink-primary truncate">{{ item.description }}</p>
                      <p class="text-xs text-ink-secondary mt-0.5">
                        {{ item.petName }} · {{ item.dueAt | date: 'mediumDate' }}
                      </p>
                    </div>
                    @if (isOverdue(item)) {
                      <pc-status-badge label="Atrasado" tone="warning" />
                    } @else {
                      <pc-status-badge label="Próximo" tone="neutral" />
                    }
                  </li>
                }
              </ul>
            }
          </section>

          <!-- Tratamientos activos -->
          <section class="pc-card space-y-4" aria-labelledby="home-treatments-heading">
            <div class="flex items-center justify-between gap-2">
              <h2 id="home-treatments-heading" class="pc-title-md flex items-center gap-2">
                <svg
                  [lucideIcon]="pillIcon"
                  [size]="18"
                  [strokeWidth]="1.75"
                  aria-hidden="true"
                ></svg>
                <span>Tratamientos activos</span>
              </h2>
              <a
                routerLink="/salud/tratamientos"
                class="text-sm font-medium text-primary-600 hover:underline"
              >
                Ver en Salud
              </a>
            </div>

            @if (state().activeTreatments.length === 0) {
              <p class="text-sm text-ink-secondary">No hay tratamientos activos en curso.</p>
            } @else {
              <ul class="divide-y divide-border-subtle">
                @for (entry of state().activeTreatments.slice(0, 5); track entry.id) {
                  <li class="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3">
                    <div class="min-w-0">
                      <a
                        [routerLink]="['/mascotas', entry.petId, 'salud', 'tratamientos']"
                        class="font-medium text-ink-primary hover:underline"
                      >
                        {{ entry.treatment.name }}
                      </a>
                      <p class="text-xs text-ink-secondary mt-0.5">
                        {{ entry.petName }} · {{ entry.treatment.dose }} ·
                        {{ entry.treatment.frequency }}
                      </p>
                    </div>
                    <pc-status-badge label="Activo" tone="success" />
                  </li>
                }
              </ul>
            }
          </section>

          <!-- Mis mascotas activas -->
          <section class="pc-card space-y-4" aria-labelledby="home-pets-heading">
            <div class="flex items-center justify-between gap-2">
              <h2 id="home-pets-heading" class="pc-title-md flex items-center gap-2">
                <svg
                  [lucideIcon]="pawIcon"
                  [size]="18"
                  [strokeWidth]="1.75"
                  aria-hidden="true"
                ></svg>
                <span>Mis mascotas</span>
              </h2>
              <a
                routerLink="/mascotas"
                class="text-sm font-medium text-primary-600 hover:underline"
              >
                Ver todas
              </a>
            </div>

            <ul class="divide-y divide-border-subtle">
              @for (pet of state().activePets.slice(0, 5); track pet.id) {
                <li class="py-3 first:pt-0 last:pb-0">
                  <a
                    [routerLink]="['/mascotas', pet.id]"
                    class="flex items-center justify-between gap-3 hover:text-primary-600"
                  >
                    <span>
                      <span class="font-medium text-ink-primary">{{ pet.name }}</span>
                      <span class="text-sm text-ink-secondary">
                        · {{ speciesLabels[pet.species] }}</span
                      >
                    </span>
                    <svg
                      [lucideIcon]="chevronIcon"
                      [size]="16"
                      [strokeWidth]="1.75"
                      class="text-ink-muted"
                    ></svg>
                  </a>
                </li>
              }
            </ul>
          </section>

          <!-- Actividad reciente de salud -->
          <section class="pc-card space-y-4" aria-labelledby="home-activity-heading">
            <div class="flex items-center justify-between gap-2">
              <h2 id="home-activity-heading" class="pc-title-md flex items-center gap-2">
                <svg
                  [lucideIcon]="healthIcon"
                  [size]="18"
                  [strokeWidth]="1.75"
                  aria-hidden="true"
                ></svg>
                <span>Actividad reciente de salud</span>
              </h2>
              <a routerLink="/salud" class="text-sm font-medium text-primary-600 hover:underline">
                Ir a Salud
              </a>
            </div>

            @if (state().recentActivity.length === 0) {
              <p class="text-sm text-ink-secondary">
                Aún no hay vacunas, tratamientos ni consultas registradas.
              </p>
            } @else {
              <ul class="divide-y divide-border-subtle">
                @for (act of state().recentActivity; track act.id) {
                  <li class="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
                    <svg
                      [lucideIcon]="activityIcons[act.kind]"
                      [size]="16"
                      [strokeWidth]="1.75"
                      class="text-primary-600 mt-1 shrink-0"
                      aria-hidden="true"
                    ></svg>
                    <div class="min-w-0">
                      <a
                        [routerLink]="['/mascotas', act.petId]"
                        class="font-medium text-ink-primary hover:underline block truncate"
                      >
                        {{ act.label }}
                      </a>
                      <p class="text-xs text-ink-secondary mt-0.5">
                        {{ activityLabels[act.kind] }} · {{ act.petName }} ·
                        {{ act.date | date: 'mediumDate' }}
                      </p>
                    </div>
                  </li>
                }
              </ul>
            }
          </section>
        </div>
      </div>
    }
  `,
})
export class HomePageComponent {
  protected readonly authService = inject(AuthService);
  protected readonly locale = inject(LocaleService);
  private readonly petService = inject(PetService);
  private readonly healthService = inject(HealthService);
  private readonly remindersService = inject(RemindersService);

  protected readonly addIcon = LucidePlus;
  protected readonly pawIcon = LucidePawPrint;
  protected readonly bellIcon = LucideBell;
  protected readonly pillIcon = LucidePill;
  protected readonly healthIcon = LucideHeartPulse;
  protected readonly chevronIcon = LucideChevronRight;
  protected readonly speciesLabels = PET_SPECIES_LABELS;
  protected readonly activityLabels = ACTIVITY_LABELS;
  protected readonly activityIcons = ACTIVITY_ICONS;

  protected readonly state = toSignal(
    this.petService.watchPets().pipe(
      switchMap((pets) => {
        const activePets = pets.filter(
          (p): p is Pet & { id: string } => Boolean(p.id) && !p.isArchived,
        );
        if (activePets.length === 0) {
          return of<DashboardState>({
            loading: false,
            error: null,
            activePets: [],
            reminders: [],
            activeTreatments: [],
            recentActivity: [],
          });
        }

        const perPetHealth$ = activePets.map((pet) =>
          combineLatest([
            this.healthService.watchVaccines(pet.id),
            this.healthService.watchTreatments(pet.id),
            this.healthService.watchConsultations(pet.id),
          ]).pipe(
            map(([vaccines, treatments, consultations]) => ({
              pet,
              vaccines,
              treatments,
              consultations,
            })),
          ),
        );

        return combineLatest([
          this.remindersService.watchReminders(),
          combineLatest(perPetHealth$),
        ]).pipe(
          map(([reminders, healthEntries]): DashboardState => {
            const activeTreatments: ActiveTreatmentSummary[] = [];
            const recentActivity: RecentHealthActivity[] = [];

            for (const entry of healthEntries) {
              for (const v of entry.vaccines) {
                if (v.id) {
                  recentActivity.push({
                    id: `vac:${entry.pet.id}:${v.id}`,
                    petId: entry.pet.id,
                    petName: entry.pet.name,
                    kind: 'vaccine',
                    label: v.name,
                    date: v.appliedOn.toDate(),
                  });
                }
              }
              for (const t of entry.treatments) {
                if (t.id) {
                  if (t.status === 'active') {
                    activeTreatments.push({
                      id: `trt:${entry.pet.id}:${t.id}`,
                      petId: entry.pet.id,
                      petName: entry.pet.name,
                      treatment: t,
                    });
                  }
                  recentActivity.push({
                    id: `trt:${entry.pet.id}:${t.id}`,
                    petId: entry.pet.id,
                    petName: entry.pet.name,
                    kind: 'treatment',
                    label: t.name,
                    date: t.startDate.toDate(),
                  });
                }
              }
              for (const c of entry.consultations) {
                if (c.id) {
                  recentActivity.push({
                    id: `con:${entry.pet.id}:${c.id}`,
                    petId: entry.pet.id,
                    petName: entry.pet.name,
                    kind: 'consultation',
                    label: c.reason,
                    date: c.date.toDate(),
                  });
                }
              }
            }

            recentActivity.sort((a, b) => b.date.getTime() - a.date.getTime());

            return {
              loading: false,
              error: null,
              activePets,
              reminders,
              activeTreatments,
              recentActivity: recentActivity.slice(0, 5),
            };
          }),
        );
      }),
      startWith<DashboardState>({
        loading: true,
        error: null,
        activePets: [],
        reminders: [],
        activeTreatments: [],
        recentActivity: [],
      }),
      catchError((err: unknown) =>
        of<DashboardState>({
          loading: false,
          error: err instanceof Error ? err.message : 'No se pudo cargar el resumen de Inicio.',
          activePets: [],
          reminders: [],
          activeTreatments: [],
          recentActivity: [],
        }),
      ),
    ),
    {
      initialValue: {
        loading: true,
        error: null,
        activePets: [],
        reminders: [],
        activeTreatments: [],
        recentActivity: [],
      } as DashboardState,
    },
  );

  protected readonly pendingReminders = computed(() =>
    this.state()
      .reminders.filter((r) => r.status === 'pending')
      .sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime()),
  );

  protected readonly visibleReminders = computed(() => this.pendingReminders().slice(0, 5));

  protected readonly overdueCount = computed(() => {
    const today = startOfTodayMs();
    return this.pendingReminders().filter((r) => r.dueAt.getTime() < today).length;
  });

  protected isOverdue(item: ReminderItem): boolean {
    return item.status === 'pending' && item.dueAt.getTime() < startOfTodayMs();
  }
}
