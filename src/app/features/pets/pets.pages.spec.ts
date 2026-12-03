import { Dialog } from '@angular/cdk/dialog';
import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Timestamp } from '@angular/fire/firestore';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { AuthService, AuthUser } from '../../core/auth/auth.service';
import { Pet } from '../../core/models/pet.model';
import { HealthService } from '../../core/services/health.service';
import { PetService } from '../../core/services/pet.service';
import { PetDetailPageComponent } from './pet-detail.page';
import { PetFormPageComponent } from './pet-form.page';
import { PetListPageComponent } from './pet-list.page';

function makePet(overrides: Partial<Pet> = {}): Pet {
  const now = Timestamp.fromDate(new Date('2026-12-01T10:00:00Z'));
  return {
    id: 'pet-1',
    name: 'Luna',
    species: 'dog',
    breed: 'Labrador',
    sex: 'female',
    birthDate: now,
    color: 'Dorado',
    currentWeightKg: 24.5,
    notes: 'Sin alergias',
    isArchived: false,
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe('Pets Feature Pages (Fase 8)', () => {
  const userSignal = signal<AuthUser | null>(null);
  let petServiceMock: {
    watchPets: ReturnType<typeof vi.fn>;
    watchPetById: ReturnType<typeof vi.fn>;
    getPetById: ReturnType<typeof vi.fn>;
    createPet: ReturnType<typeof vi.fn>;
    updatePet: ReturnType<typeof vi.fn>;
    archivePet: ReturnType<typeof vi.fn>;
    deletePet: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    userSignal.set({ uid: 'uid-1', email: 'ana@petcare.test', displayName: 'Ana', photoUrl: null });
    petServiceMock = {
      watchPets: vi.fn().mockReturnValue(of([])),
      watchPetById: vi.fn().mockReturnValue(of(null)),
      getPetById: vi.fn().mockResolvedValue(null),
      createPet: vi.fn().mockResolvedValue('pet-new'),
      updatePet: vi.fn().mockResolvedValue(undefined),
      archivePet: vi.fn().mockResolvedValue(undefined),
      deletePet: vi.fn().mockResolvedValue(undefined),
    };

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideNoopAnimations(),
        {
          provide: AuthService,
          useValue: {
            user: userSignal,
            isAuthenticated: computed(() => userSignal() !== null),
          },
        },
        { provide: PetService, useValue: petServiceMock },
        {
          provide: HealthService,
          useValue: {
            watchVaccines: vi.fn().mockReturnValue(of([])),
            watchTreatments: vi.fn().mockReturnValue(of([])),
            watchConsultations: vi.fn().mockReturnValue(of([])),
          },
        },
      ],
    });
  });

  it('PetListPageComponent shows login prompt when unauthenticated', () => {
    userSignal.set(null);
    const fixture = TestBed.createComponent(PetListPageComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'Inicia sesión para gestionar tus mascotas',
    );
  });

  it('PetListPageComponent filters active and archived pets and shows errors', () => {
    petServiceMock.watchPets.mockReturnValue(
      of([
        makePet({ id: 'p1', name: 'Luna' }),
        makePet({ id: 'p2', name: 'Milo', isArchived: true }),
      ]),
    );
    const fixture = TestBed.createComponent(PetListPageComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Luna');
    expect(fixture.nativeElement.textContent).not.toContain('Milo');

    const buttons = fixture.nativeElement.querySelectorAll(
      'button',
    ) as NodeListOf<HTMLButtonElement>;
    buttons[1].click();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Milo');
    expect(fixture.nativeElement.textContent).not.toContain('Luna');

    petServiceMock.watchPets.mockReturnValue(throwError(() => new Error('Error de red')));
    const errFixture = TestBed.createComponent(PetListPageComponent);
    errFixture.detectChanges();
    expect(errFixture.nativeElement.textContent).toContain('Error de red');
  });

  it('PetFormPageComponent validates required name and creates a new pet', async () => {
    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    const fixture = TestBed.createComponent(PetFormPageComponent);
    fixture.detectChanges();

    const formEl = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    formEl.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'Ingresa un nombre entre 1 y 50 caracteres',
    );
    expect(petServiceMock.createPet).not.toHaveBeenCalled();

    const nameInput = fixture.nativeElement.querySelector('#pet-name') as HTMLInputElement;
    nameInput.value = 'Koda';
    nameInput.dispatchEvent(new Event('input'));
    const weightInput = fixture.nativeElement.querySelector('#pet-weight') as HTMLInputElement;
    weightInput.value = '12.5';
    weightInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    formEl.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(petServiceMock.createPet).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Koda', species: 'dog', currentWeightKg: 12.5 }),
    );
    expect(navSpy).toHaveBeenCalledWith(['/mascotas', 'pet-new']);
  });

  it('PetFormPageComponent loads existing pet in edit mode and updates it', async () => {
    const existing = makePet({ id: 'pet-9', name: 'Nala', species: 'cat' });
    petServiceMock.getPetById.mockResolvedValue(existing);
    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    const fixture = TestBed.createComponent(PetFormPageComponent);
    fixture.componentRef.setInput('petId', 'pet-9');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(petServiceMock.getPetById).toHaveBeenCalledWith('pet-9');
    const nameInput = fixture.nativeElement.querySelector('#pet-name') as HTMLInputElement;
    expect(nameInput.value).toBe('Nala');

    const formEl = fixture.nativeElement.querySelector('form') as HTMLFormElement;
    formEl.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(petServiceMock.updatePet).toHaveBeenCalledWith(
      'pet-9',
      expect.objectContaining({ name: 'Nala', species: 'cat' }),
    );
    expect(navSpy).toHaveBeenCalledWith(['/mascotas', 'pet-9']);
  });

  it('PetDetailPageComponent renders pet and confirms archive and delete via CDK Dialog', async () => {
    const pet = makePet({ id: 'pet-1', name: 'Luna' });
    petServiceMock.watchPetById.mockReturnValue(of(pet));
    const router = TestBed.inject(Router);
    const navSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    const fixture = TestBed.createComponent(PetDetailPageComponent);
    fixture.componentRef.setInput('petId', 'pet-1');
    fixture.detectChanges();

    const dialog = fixture.debugElement.injector.get(Dialog);
    vi.spyOn(dialog, 'open').mockReturnValue({ closed: of(true) } as never);

    expect(fixture.nativeElement.textContent).toContain('Luna');
    expect(fixture.nativeElement.textContent).toContain('24.5 kg');

    const buttons = fixture.nativeElement.querySelectorAll(
      'button',
    ) as NodeListOf<HTMLButtonElement>;
    buttons[0].click();
    await fixture.whenStable();
    expect(petServiceMock.archivePet).toHaveBeenCalledWith('pet-1', true);

    buttons[1].click();
    await fixture.whenStable();
    expect(petServiceMock.deletePet).toHaveBeenCalledWith('pet-1');
    expect(navSpy).toHaveBeenCalledWith(['/mascotas']);
  });
});
