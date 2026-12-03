import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LucideArrowLeft, LucideDynamicIcon } from '@lucide/angular';
import { AuthService } from '../../core/auth/auth.service';
import { LocaleService } from '../../core/i18n/locale.service';
import {
  PET_SEX_OPTIONS,
  PET_SPECIES_OPTIONS,
  PetSex,
  PetSpecies,
} from '../../core/models/pet.model';
import { PetService } from '../../core/services/pet.service';
import { EmptyStateComponent, PageHeaderComponent } from '../../shared/components';
import { cardEnterAnimation } from '../../shared/animations/enter.animations';
import { PET_SEX_LABELS, PET_SPECIES_LABELS } from './pet-labels';

function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

@Component({
  selector: 'pc-pet-form-page',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    LucideDynamicIcon,
    PageHeaderComponent,
    EmptyStateComponent,
  ],
  animations: [cardEnterAnimation],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <pc-page-header [title]="headerCopy().title" [subtitle]="headerCopy().subtitle">
      <a
        actions
        [routerLink]="petId() ? ['/mascotas', petId()] : ['/mascotas']"
        class="pc-btn pc-btn-secondary"
      >
        <svg [lucideIcon]="backIcon" [size]="18" [strokeWidth]="1.75"></svg>
        <span>Cancelar</span>
      </a>
    </pc-page-header>

    @if (!authService.isAuthenticated()) {
      <pc-empty-state
        title="Inicia sesión para guardar mascotas"
        description="Necesitas una cuenta activa para registrar o editar la ficha de tu mascota."
      >
        <a actions routerLink="/cuenta/acceso" class="pc-btn pc-btn-primary">Ir a iniciar sesión</a>
      </pc-empty-state>
    } @else if (loadingInitial()) {
      <div class="pc-card text-sm text-ink-secondary" role="status" aria-live="polite">
        Cargando datos de la mascota...
      </div>
    } @else if (notFoundError()) {
      <pc-empty-state
        title="Mascota no encontrada"
        description="No encontramos la mascota solicitada o no tienes permisos para editarla."
      >
        <a actions routerLink="/mascotas" class="pc-btn pc-btn-primary">Volver a mascotas</a>
      </pc-empty-state>
    } @else {
      <form
        class="pc-card max-w-2xl space-y-5"
        [formGroup]="form"
        (ngSubmit)="onSubmit()"
        @cardEnter
      >
        @if (submitError(); as errorMsg) {
          <div
            class="p-3 rounded-lg border border-danger-border bg-danger-bg text-danger-fg text-sm font-medium"
            role="alert"
          >
            {{ errorMsg }}
          </div>
        }

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="sm:col-span-2">
            <label for="pet-name" class="pc-label">Nombre *</label>
            <input
              id="pet-name"
              type="text"
              formControlName="name"
              class="pc-input"
              placeholder="Ej. Luna"
              [attr.aria-invalid]="showFieldError('name')"
            />
            @if (showFieldError('name')) {
              <p class="text-xs text-danger-fg mt-1" role="alert">
                Ingresa un nombre entre 1 y 50 caracteres.
              </p>
            }
          </div>

          <div>
            <label for="pet-species" class="pc-label">Especie *</label>
            <select id="pet-species" formControlName="species" class="pc-input">
              @for (item of speciesOptions; track item) {
                <option [value]="item">{{ speciesLabels[item] }}</option>
              }
            </select>
          </div>

          <div>
            <label for="pet-sex" class="pc-label">Sexo</label>
            <select id="pet-sex" formControlName="sex" class="pc-input">
              @for (item of sexOptions; track item) {
                <option [value]="item">{{ sexLabels[item] }}</option>
              }
            </select>
          </div>

          <div>
            <label for="pet-breed" class="pc-label">Raza</label>
            <input
              id="pet-breed"
              type="text"
              formControlName="breed"
              class="pc-input"
              placeholder="Ej. Mestizo"
              [attr.aria-invalid]="showFieldError('breed')"
            />
            @if (showFieldError('breed')) {
              <p class="text-xs text-danger-fg mt-1" role="alert">
                La raza no puede superar 60 caracteres.
              </p>
            }
          </div>

          <div>
            <label for="pet-color" class="pc-label">Color</label>
            <input
              id="pet-color"
              type="text"
              formControlName="color"
              class="pc-input"
              placeholder="Ej. Dorado"
              [attr.aria-invalid]="showFieldError('color')"
            />
            @if (showFieldError('color')) {
              <p class="text-xs text-danger-fg mt-1" role="alert">
                El color no puede superar 40 caracteres.
              </p>
            }
          </div>

          <div>
            <label for="pet-birth-date" class="pc-label">Fecha de nacimiento</label>
            <input
              id="pet-birth-date"
              type="date"
              formControlName="birthDate"
              [max]="todayIso"
              class="pc-input"
            />
          </div>

          <div>
            <label for="pet-weight" class="pc-label">Peso actual (kg)</label>
            <input
              id="pet-weight"
              type="number"
              step="0.1"
              min="0.1"
              max="199.9"
              formControlName="currentWeightKg"
              class="pc-input"
              placeholder="Ej. 12.5"
              [attr.aria-invalid]="showFieldError('currentWeightKg')"
            />
            @if (showFieldError('currentWeightKg')) {
              <p class="text-xs text-danger-fg mt-1" role="alert">
                El peso debe estar entre 0.1 y 199.9 kg.
              </p>
            }
          </div>

          <div class="sm:col-span-2">
            <label for="pet-notes" class="pc-label">Notas</label>
            <textarea
              id="pet-notes"
              rows="3"
              formControlName="notes"
              class="pc-input min-h-[96px]"
              placeholder="Alergias, cuidados o señas particulares"
              [attr.aria-invalid]="showFieldError('notes')"
            ></textarea>
            @if (showFieldError('notes')) {
              <p class="text-xs text-danger-fg mt-1" role="alert">
                Las notas no pueden superar 500 caracteres.
              </p>
            }
          </div>
        </div>

        <div class="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
          <a
            [routerLink]="petId() ? ['/mascotas', petId()] : ['/mascotas']"
            class="pc-btn pc-btn-secondary"
          >
            Cancelar
          </a>
          <button type="submit" class="pc-btn pc-btn-primary" [disabled]="saving()">
            {{ saving() ? 'Guardando...' : petId() ? 'Guardar cambios' : 'Registrar mascota' }}
          </button>
        </div>
      </form>
    }
  `,
})
export class PetFormPageComponent {
  readonly petId = input<string>();

  protected readonly authService = inject(AuthService);
  protected readonly locale = inject(LocaleService);
  private readonly petService = inject(PetService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly backIcon = LucideArrowLeft;
  protected readonly speciesOptions = PET_SPECIES_OPTIONS;
  protected readonly sexOptions = PET_SEX_OPTIONS;
  protected readonly speciesLabels = PET_SPECIES_LABELS;
  protected readonly sexLabels = PET_SEX_LABELS;
  protected readonly todayIso = toDateInputValue(new Date());

  protected readonly loadingInitial = signal(false);
  protected readonly notFoundError = signal(false);
  protected readonly saving = signal(false);
  protected readonly submitted = signal(false);
  protected readonly submitError = signal<string | null>(null);

  protected readonly headerCopy = computed(() =>
    this.petId() ? this.locale.t().pages.petEdit : this.locale.t().pages.petCreate,
  );

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(50)]],
    species: ['dog' as PetSpecies, [Validators.required]],
    sex: ['unknown' as PetSex],
    breed: ['', [Validators.maxLength(60)]],
    color: ['', [Validators.maxLength(40)]],
    birthDate: [''],
    currentWeightKg: ['', [Validators.min(0.1), Validators.max(199.9)]],
    notes: ['', [Validators.maxLength(500)]],
  });

  constructor() {
    effect(() => {
      const id = this.petId();
      const user = this.authService.user();
      if (!id || !user) {
        return;
      }
      void this.loadExistingPet(id);
    });
  }

  protected showFieldError(controlName: keyof typeof this.form.controls): boolean {
    const control = this.form.controls[controlName];
    return control.invalid && (control.touched || this.submitted());
  }

  protected async onSubmit(): Promise<void> {
    this.submitted.set(true);
    this.submitError.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const rawWeight = raw.currentWeightKg as string | number | null | undefined;
    const weightText =
      rawWeight === null || rawWeight === undefined ? '' : String(rawWeight).trim();
    const parsedWeight = weightText.length > 0 ? Number(weightText) : null;
    const birthDateText = String(raw.birthDate ?? '').trim();
    const parsedDate = birthDateText.length > 0 ? new Date(`${birthDateText}T00:00:00`) : null;

    this.saving.set(true);
    try {
      const id = this.petId();
      if (id) {
        await this.petService.updatePet(id, {
          name: raw.name,
          species: raw.species,
          sex: raw.sex,
          breed: raw.breed,
          color: raw.color,
          birthDate: parsedDate,
          currentWeightKg: parsedWeight,
          notes: raw.notes,
        });
        await this.router.navigate(['/mascotas', id]);
      } else {
        const createdId = await this.petService.createPet({
          name: raw.name,
          species: raw.species,
          sex: raw.sex,
          breed: raw.breed,
          color: raw.color,
          birthDate: parsedDate,
          currentWeightKg: parsedWeight,
          notes: raw.notes,
        });
        await this.router.navigate(['/mascotas', createdId]);
      }
    } catch (error) {
      this.submitError.set(
        error instanceof Error ? error.message : 'No se pudo guardar la mascota.',
      );
    } finally {
      this.saving.set(false);
    }
  }

  private async loadExistingPet(id: string): Promise<void> {
    this.loadingInitial.set(true);
    this.notFoundError.set(false);
    this.submitError.set(null);
    try {
      const pet = await this.petService.getPetById(id);
      if (!pet) {
        this.notFoundError.set(true);
        return;
      }
      this.form.patchValue({
        name: pet.name,
        species: pet.species,
        sex: pet.sex ?? 'unknown',
        breed: pet.breed ?? '',
        color: pet.color ?? '',
        birthDate: pet.birthDate ? toDateInputValue(pet.birthDate.toDate()) : '',
        currentWeightKg: pet.currentWeightKg !== null ? String(pet.currentWeightKg) : '',
        notes: pet.notes ?? '',
      });
    } catch (error) {
      this.submitError.set(
        error instanceof Error ? error.message : 'No se pudo cargar la mascota.',
      );
    } finally {
      this.loadingInitial.set(false);
    }
  }
}
