import { Dialog, DialogModule } from '@angular/cdk/dialog';
import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import {
  LucideArchive,
  LucideArrowLeft,
  LucideDynamicIcon,
  LucidePencil,
  LucideRotateCcw,
  LucideTrash,
} from '@lucide/angular';
import { catchError, combineLatest, firstValueFrom, map, of, startWith, switchMap } from 'rxjs';
import { AuthService } from '../../core/auth/auth.service';
import { LocaleService } from '../../core/i18n/locale.service';
import { Pet } from '../../core/models/pet.model';
import { PetService } from '../../core/services/pet.service';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
  EmptyStateComponent,
  PageHeaderComponent,
  StatusBadgeComponent,
} from '../../shared/components';
import { cardEnterAnimation } from '../../shared/animations/enter.animations';
import { PetHealthSectionComponent } from '../health/pet-health-section.component';
import { PET_SEX_LABELS, PET_SPECIES_LABELS } from './pet-labels';

interface PetDetailState {
  readonly loading: boolean;
  readonly pet: Pet | null;
  readonly error: string | null;
}

@Component({
  selector: 'pc-pet-detail-page',
  imports: [
    DatePipe,
    DialogModule,
    RouterLink,
    LucideDynamicIcon,
    PageHeaderComponent,
    EmptyStateComponent,
    StatusBadgeComponent,
    PetHealthSectionComponent,
  ],
  animations: [cardEnterAnimation],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-page-header
      [title]="detailState().pet?.name ?? locale.t().pages.petDetail.title"
      [subtitle]="locale.t().pages.petDetail.subtitle"
    >
      <a actions routerLink="/mascotas" class="pc-btn pc-btn-secondary">
        <svg [lucideIcon]="backIcon" [size]="18" [strokeWidth]="1.75"></svg>
        <span>Volver</span>
      </a>
    </pc-page-header>

    @if (!authService.isAuthenticated()) {
      <pc-empty-state
        title="Inicia sesión para consultar esta ficha"
        description="Necesitas una cuenta activa para ver o modificar la información de tus mascotas."
      >
        <a actions routerLink="/cuenta/acceso" class="pc-btn pc-btn-primary">Ir a iniciar sesión</a>
      </pc-empty-state>
    } @else if (detailState().error; as errorMsg) {
      <div
        class="pc-card border-danger-border bg-danger-bg text-danger-fg text-sm font-medium"
        role="alert"
      >
        {{ errorMsg }}
      </div>
    } @else if (detailState().loading) {
      <div class="pc-card text-sm text-ink-secondary" role="status" aria-live="polite">
        Cargando ficha de mascota...
      </div>
    } @else if (!detailState().pet) {
      <pc-empty-state
        title="Mascota no encontrada"
        description="El registro no existe o fue eliminado."
      >
        <a actions routerLink="/mascotas" class="pc-btn pc-btn-primary">Volver a mascotas</a>
      </pc-empty-state>
    } @else {
      @let pet = detailState().pet!;
      <div class="space-y-4 max-w-3xl">
        @if (actionError(); as err) {
          <div
            class="pc-card border-danger-border bg-danger-bg text-danger-fg text-sm font-medium"
            role="alert"
          >
            {{ err }}
          </div>
        }

        <section class="pc-card space-y-6" @cardEnter>
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="pc-title-md">{{ pet.name }}</h2>
              <p class="pc-subtitle">{{ speciesLabels[pet.species] }}</p>
            </div>
            <pc-status-badge
              [label]="pet.isArchived ? 'Archivada' : 'Activa'"
              [tone]="pet.isArchived ? 'neutral' : 'success'"
            />
          </div>

          <dl class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <dt class="pc-caption">Raza</dt>
              <dd class="font-medium text-ink-primary mt-0.5">
                {{ pet.breed || 'No especificada' }}
              </dd>
            </div>
            <div>
              <dt class="pc-caption">Sexo</dt>
              <dd class="font-medium text-ink-primary mt-0.5">
                {{ pet.sex ? sexLabels[pet.sex] : 'No especificado' }}
              </dd>
            </div>
            <div>
              <dt class="pc-caption">Fecha de nacimiento</dt>
              <dd class="font-medium text-ink-primary mt-0.5">
                {{
                  pet.birthDate ? (pet.birthDate.toDate() | date: 'mediumDate') : 'No registrada'
                }}
              </dd>
            </div>
            <div>
              <dt class="pc-caption">Color</dt>
              <dd class="font-medium text-ink-primary mt-0.5">
                {{ pet.color || 'No especificado' }}
              </dd>
            </div>
            <div>
              <dt class="pc-caption">Peso actual</dt>
              <dd class="font-medium text-ink-primary mt-0.5">
                {{ pet.currentWeightKg !== null ? pet.currentWeightKg + ' kg' : 'No registrado' }}
              </dd>
            </div>
            <div>
              <dt class="pc-caption">Última actualización</dt>
              <dd class="font-medium text-ink-primary mt-0.5">
                {{ pet.updatedAt ? (pet.updatedAt.toDate() | date: 'mediumDate') : 'Pendiente' }}
              </dd>
            </div>
            <div class="sm:col-span-2">
              <dt class="pc-caption">Notas</dt>
              <dd class="font-medium text-ink-primary mt-0.5 whitespace-pre-line">
                {{ pet.notes || 'Sin notas adicionales.' }}
              </dd>
            </div>
          </dl>

          <div class="flex flex-wrap gap-2.5 pt-4 border-t border-border-subtle">
            <a [routerLink]="['/mascotas', pet.id, 'editar']" class="pc-btn pc-btn-primary">
              <svg [lucideIcon]="editIcon" [size]="18" [strokeWidth]="1.75"></svg>
              <span>Editar</span>
            </a>

            <button
              type="button"
              class="pc-btn pc-btn-secondary"
              [disabled]="busy()"
              (click)="confirmArchive(pet)"
            >
              <svg
                [lucideIcon]="pet.isArchived ? restoreIcon : archiveIcon"
                [size]="18"
                [strokeWidth]="1.75"
              ></svg>
              <span>{{ pet.isArchived ? 'Reactivar' : 'Archivar' }}</span>
            </button>

            <button
              type="button"
              class="pc-btn pc-btn-danger"
              [disabled]="busy()"
              (click)="confirmDelete(pet)"
            >
              <svg [lucideIcon]="trashIcon" [size]="18" [strokeWidth]="1.75"></svg>
              <span>Eliminar</span>
            </button>
          </div>
        </section>

        @if (pet.id; as id) {
          <pc-pet-health-section [petId]="id" />
        }
      </div>
    }
  `,
})
export class PetDetailPageComponent {
  readonly petId = input.required<string>();

  protected readonly authService = inject(AuthService);
  protected readonly locale = inject(LocaleService);
  private readonly petService = inject(PetService);
  private readonly dialog = inject(Dialog);
  private readonly router = inject(Router);

  protected readonly backIcon = LucideArrowLeft;
  protected readonly editIcon = LucidePencil;
  protected readonly archiveIcon = LucideArchive;
  protected readonly restoreIcon = LucideRotateCcw;
  protected readonly trashIcon = LucideTrash;
  protected readonly speciesLabels = PET_SPECIES_LABELS;
  protected readonly sexLabels = PET_SEX_LABELS;

  protected readonly busy = signal(false);
  protected readonly actionError = signal<string | null>(null);

  protected readonly detailState = toSignal(
    combineLatest([toObservable(this.authService.user), toObservable(this.petId)]).pipe(
      switchMap(([user, id]) => {
        if (!user || !id) {
          return of<PetDetailState>({ loading: false, pet: null, error: null });
        }
        return this.petService.watchPetById(id).pipe(
          map((pet): PetDetailState => ({ loading: false, pet: pet ?? null, error: null })),
          startWith<PetDetailState>({ loading: true, pet: null, error: null }),
          catchError((err: unknown) =>
            of<PetDetailState>({
              loading: false,
              pet: null,
              error: err instanceof Error ? err.message : 'No se pudo cargar la mascota.',
            }),
          ),
        );
      }),
    ),
    { initialValue: { loading: false, pet: null, error: null } },
  );

  protected async confirmArchive(pet: Pet): Promise<void> {
    if (!pet.id) {
      return;
    }
    const nextArchived = !pet.isArchived;
    const ref = this.dialog.open<boolean>(ConfirmDialogComponent, {
      data: {
        title: nextArchived ? `¿Archivar a ${pet.name}?` : `¿Reactivar a ${pet.name}?`,
        message: nextArchived
          ? 'La mascota dejará de mostrarse en el listado activo, pero conservará su ficha.'
          : 'La mascota volverá a mostrarse en el listado activo.',
        confirmLabel: nextArchived ? 'Archivar' : 'Reactivar',
        cancelLabel: 'Cancelar',
        tone: 'primary',
      } satisfies ConfirmDialogData,
    });

    const confirmed = await firstValueFrom(ref.closed);
    if (!confirmed) {
      return;
    }

    this.busy.set(true);
    this.actionError.set(null);
    try {
      await this.petService.archivePet(pet.id, nextArchived);
    } catch (error) {
      this.actionError.set(
        error instanceof Error ? error.message : 'No se pudo actualizar el estado.',
      );
    } finally {
      this.busy.set(false);
    }
  }

  protected async confirmDelete(pet: Pet): Promise<void> {
    if (!pet.id) {
      return;
    }
    const ref = this.dialog.open<boolean>(ConfirmDialogComponent, {
      data: {
        title: `¿Eliminar a ${pet.name}?`,
        message: 'Esta acción eliminará la ficha de la mascota de forma permanente.',
        confirmLabel: 'Eliminar',
        cancelLabel: 'Cancelar',
        tone: 'danger',
      } satisfies ConfirmDialogData,
    });

    const confirmed = await firstValueFrom(ref.closed);
    if (!confirmed) {
      return;
    }

    this.busy.set(true);
    this.actionError.set(null);
    try {
      await this.petService.deletePet(pet.id);
      await this.router.navigate(['/mascotas']);
    } catch (error) {
      this.actionError.set(
        error instanceof Error ? error.message : 'No se pudo eliminar la mascota.',
      );
    } finally {
      this.busy.set(false);
    }
  }
}
