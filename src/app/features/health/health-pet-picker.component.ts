import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { LucideChevronRight, LucideDynamicIcon } from '@lucide/angular';
import { catchError, map, of, startWith } from 'rxjs';
import { Pet } from '../../core/models/pet.model';
import { PetService } from '../../core/services/pet.service';
import { EmptyStateComponent } from '../../shared/components';
import { PET_SPECIES_LABELS } from '../pets/pet-labels';

interface PickerState {
  readonly loading: boolean;
  readonly pets: Pet[];
  readonly error: string | null;
}

/**
 * Selector de mascota para las vistas globales de Salud. Los registros de salud
 * siempre pertenecen a una mascota, por lo que aquí sólo se elige a cuál acceder.
 */
@Component({
  selector: 'pc-health-pet-picker',
  imports: [RouterLink, LucideDynamicIcon, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (state().error; as err) {
      <div
        class="pc-card border-danger-border bg-danger-bg text-danger-fg text-sm font-medium"
        role="alert"
      >
        {{ err }}
      </div>
    } @else if (state().loading) {
      <div class="pc-card text-sm text-ink-secondary" role="status" aria-live="polite">
        Cargando mascotas...
      </div>
    } @else if (state().pets.length === 0) {
      <pc-empty-state
        title="Aún no tienes mascotas activas"
        description="Registra una mascota para comenzar a llevar su historial de salud."
      >
        <a actions routerLink="/mascotas/nueva" class="pc-btn pc-btn-primary">Registrar mascota</a>
      </pc-empty-state>
    } @else {
      <section class="pc-card space-y-3 max-w-2xl" aria-labelledby="health-picker-heading">
        <h2 id="health-picker-heading" class="pc-title-md">Selecciona una mascota</h2>
        <ul class="divide-y divide-border-subtle">
          @for (pet of state().pets; track pet.id) {
            <li>
              <a
                class="flex items-center justify-between gap-3 py-3 hover:text-primary-600"
                [routerLink]="
                  segment()
                    ? ['/mascotas', pet.id, 'salud', segment()]
                    : ['/mascotas', pet.id, 'salud']
                "
              >
                <span>
                  <span class="font-medium text-ink-primary">{{ pet.name }}</span>
                  <span class="text-sm text-ink-secondary">
                    · {{ speciesLabels[pet.species] }}</span
                  >
                </span>
                <svg [lucideIcon]="chevronIcon" [size]="18" [strokeWidth]="1.75"></svg>
              </a>
            </li>
          }
        </ul>
      </section>
    }
  `,
})
export class HealthPetPickerComponent {
  /** Subruta de salud a abrir: '' (todas), 'vacunas', 'tratamientos' o 'consultas'. */
  readonly segment = input<'' | 'vacunas' | 'tratamientos' | 'consultas'>('');

  private readonly petService = inject(PetService);
  protected readonly chevronIcon = LucideChevronRight;
  protected readonly speciesLabels = PET_SPECIES_LABELS;

  protected readonly state = toSignal(
    this.petService.watchPets().pipe(
      map((pets): PickerState => ({
        loading: false,
        pets: pets.filter((p) => !p.isArchived),
        error: null,
      })),
      startWith<PickerState>({ loading: true, pets: [], error: null }),
      catchError((err: unknown) =>
        of<PickerState>({
          loading: false,
          pets: [],
          error: err instanceof Error ? err.message : 'No se pudieron cargar las mascotas.',
        }),
      ),
    ),
    { initialValue: { loading: true, pets: [], error: null } as PickerState },
  );
}
