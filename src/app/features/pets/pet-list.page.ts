import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { LucideDynamicIcon, LucidePawPrint, LucidePencil, LucidePlus } from '@lucide/angular';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { LocaleService } from '../../core/i18n/locale.service';
import { Pet } from '../../core/models/pet.model';
import { PetService } from '../../core/services/pet.service';
import {
  EmptyStateComponent,
  PageHeaderComponent,
  StatusBadgeComponent,
} from '../../shared/components';
import { enterStateAnimation } from '../../shared/animations/enter.animations';
import { PET_SPECIES_LABELS } from './pet-labels';

interface PetsLoadState {
  readonly loading: boolean;
  readonly pets: readonly Pet[];
  readonly error: string | null;
}

@Component({
  selector: 'pc-pet-list-page',
  imports: [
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
      [title]="locale.t().pages.petsList.title"
      [subtitle]="locale.t().pages.petsList.subtitle"
    >
      @if (authService.isAuthenticated()) {
        <a actions routerLink="/mascotas/nueva" class="pc-btn pc-btn-primary">
          <svg [lucideIcon]="plusIcon" [size]="18" [strokeWidth]="2"></svg>
          <span>Nueva mascota</span>
        </a>
      }
    </pc-page-header>

    @if (!authService.isAuthenticated()) {
      <pc-empty-state
        title="Inicia sesión para gestionar tus mascotas"
        description="Necesitas una cuenta activa para registrar, consultar y editar las fichas de tus mascotas."
      >
        <a actions routerLink="/cuenta/acceso" class="pc-btn pc-btn-primary">Ir a iniciar sesión</a>
      </pc-empty-state>
    } @else {
      <div
        class="flex flex-wrap items-center gap-2 mb-5"
        role="group"
        aria-label="Filtrar mascotas"
      >
        <button
          type="button"
          class="pc-btn"
          [class.pc-btn-primary]="!showArchived()"
          [class.pc-btn-secondary]="showArchived()"
          (click)="showArchived.set(false)"
        >
          Activas ({{ activeCount() }})
        </button>
        <button
          type="button"
          class="pc-btn"
          [class.pc-btn-primary]="showArchived()"
          [class.pc-btn-secondary]="!showArchived()"
          (click)="showArchived.set(true)"
        >
          Archivadas ({{ archivedCount() }})
        </button>
      </div>

      @if (loadState().error; as errorMsg) {
        <div
          class="pc-card border-danger-border bg-danger-bg text-danger-fg mb-4 text-sm font-medium"
          role="alert"
        >
          {{ errorMsg }}
        </div>
      } @else if (loadState().loading) {
        <div class="pc-card text-sm text-ink-secondary" role="status" aria-live="polite">
          Cargando mascotas...
        </div>
      } @else if (filteredPets().length === 0) {
        <pc-empty-state
          [title]="
            showArchived() ? 'Sin mascotas archivadas' : 'Aún no tienes mascotas registradas'
          "
          [description]="
            showArchived()
              ? 'Las mascotas que archives aparecerán aquí.'
              : 'Registra tu primera mascota para llevar su ficha y seguimiento de salud.'
          "
        >
          @if (!showArchived()) {
            <a actions routerLink="/mascotas/nueva" class="pc-btn pc-btn-primary">
              <svg [lucideIcon]="plusIcon" [size]="18" [strokeWidth]="2"></svg>
              <span>Registrar mascota</span>
            </a>
          }
        </pc-empty-state>
      } @else {
        <div
          class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          [@enterState]="filteredPets().length"
        >
          @for (pet of filteredPets(); track pet.id ?? pet.name) {
            <article class="pc-card-interactive flex flex-col justify-between gap-4">
              <div class="flex items-start justify-between gap-3">
                <div class="flex items-center gap-3 min-w-0">
                  <div
                    class="w-11 h-11 rounded-full bg-primary-50 text-primary-700 flex items-center justify-center shrink-0"
                    aria-hidden="true"
                  >
                    <svg [lucideIcon]="pawIcon" [size]="20" [strokeWidth]="1.75"></svg>
                  </div>
                  <div class="min-w-0">
                    <h2 class="pc-title-md truncate">{{ pet.name }}</h2>
                    <p class="pc-caption truncate">
                      {{ speciesLabels[pet.species] }}
                      @if (pet.breed) {
                        · {{ pet.breed }}
                      }
                    </p>
                  </div>
                </div>
                <pc-status-badge
                  [label]="pet.isArchived ? 'Archivada' : 'Activa'"
                  [tone]="pet.isArchived ? 'neutral' : 'success'"
                />
              </div>

              @if (pet.currentWeightKg !== null || pet.color) {
                <dl class="grid grid-cols-2 gap-2 text-xs text-ink-secondary">
                  @if (pet.currentWeightKg !== null) {
                    <div>
                      <dt class="text-ink-muted">Peso</dt>
                      <dd class="font-medium text-ink-primary">{{ pet.currentWeightKg }} kg</dd>
                    </div>
                  }
                  @if (pet.color) {
                    <div>
                      <dt class="text-ink-muted">Color</dt>
                      <dd class="font-medium text-ink-primary truncate">{{ pet.color }}</dd>
                    </div>
                  }
                </dl>
              }

              <div class="flex items-center gap-2 pt-2 border-t border-border-subtle">
                <a [routerLink]="['/mascotas', pet.id]" class="pc-btn pc-btn-secondary flex-1">
                  Ver ficha
                </a>
                <a
                  [routerLink]="['/mascotas', pet.id, 'editar']"
                  class="pc-btn pc-btn-ghost"
                  [attr.aria-label]="'Editar a ' + pet.name"
                >
                  <svg [lucideIcon]="editIcon" [size]="18" [strokeWidth]="1.75"></svg>
                </a>
              </div>
            </article>
          }
        </div>
      }
    }
  `,
})
export class PetListPageComponent {
  protected readonly authService = inject(AuthService);
  protected readonly locale = inject(LocaleService);
  private readonly petService = inject(PetService);

  protected readonly speciesLabels = PET_SPECIES_LABELS;
  protected readonly plusIcon = LucidePlus;
  protected readonly pawIcon = LucidePawPrint;
  protected readonly editIcon = LucidePencil;

  protected readonly showArchived = signal(false);

  protected readonly loadState = toSignal(
    toObservable(this.authService.user).pipe(
      switchMap((user) => {
        if (!user) {
          return of<PetsLoadState>({ loading: false, pets: [], error: null });
        }
        return this.petService.watchPets().pipe(
          map((pets): PetsLoadState => ({ loading: false, pets, error: null })),
          startWith<PetsLoadState>({ loading: true, pets: [], error: null }),
          catchError((err: unknown) =>
            of<PetsLoadState>({
              loading: false,
              pets: [],
              error: err instanceof Error ? err.message : 'No se pudieron cargar tus mascotas.',
            }),
          ),
        );
      }),
    ),
    { initialValue: { loading: false, pets: [], error: null } },
  );

  protected readonly activeCount = computed(
    () => this.loadState().pets.filter((pet) => !pet.isArchived).length,
  );
  protected readonly archivedCount = computed(
    () => this.loadState().pets.filter((pet) => pet.isArchived).length,
  );
  protected readonly filteredPets = computed(() =>
    this.loadState().pets.filter((pet) => pet.isArchived === this.showArchived()),
  );
}
