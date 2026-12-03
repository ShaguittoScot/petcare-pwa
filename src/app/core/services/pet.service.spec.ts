import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { vi } from 'vitest';
import { AuthService, AuthUser } from '../auth/auth.service';
import { FirestoreBaseService } from '../firebase/firestore-base.service';
import { PetService, PetValidationError, validatePetWriteInput } from './pet.service';

describe('PetService & Validation (Fase 8)', () => {
  const userSignal = signal<AuthUser | null>(null);
  const readySignal = signal(true);

  beforeEach(() => {
    userSignal.set(null);
    readySignal.set(true);

    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: {
            user: userSignal,
            isAuthenticated: () => userSignal() !== null,
          },
        },
        {
          provide: FirestoreBaseService,
          useValue: {
            isReady: readySignal,
            petsCollectionRef: vi.fn(),
            petDocRef: vi.fn(),
          },
        },
      ],
    });
  });

  it('validates and normalizes valid pet input', () => {
    const birthDate = new Date('2023-05-10T00:00:00Z');
    const result = validatePetWriteInput({
      name: '  Luna  ',
      species: 'dog',
      breed: '  Labrador  ',
      sex: 'female',
      birthDate,
      color: ' Dorado ',
      currentWeightKg: 24.567,
      notes: '  Sin alergias  ',
    });

    expect(result.name).toBe('Luna');
    expect(result.species).toBe('dog');
    expect(result.breed).toBe('Labrador');
    expect(result.sex).toBe('female');
    expect(result.birthDate?.toDate().getTime()).toBe(birthDate.getTime());
    expect(result.color).toBe('Dorado');
    expect(result.currentWeightKg).toBe(24.57);
    expect(result.notes).toBe('Sin alergias');
  });

  it('rejects invalid name, weight, and future birthDate', () => {
    expect(() => validatePetWriteInput({ name: '   ', species: 'dog' })).toThrow(
      PetValidationError,
    );
    expect(() => validatePetWriteInput({ name: 'a'.repeat(51), species: 'cat' })).toThrow(
      PetValidationError,
    );
    expect(() =>
      validatePetWriteInput({ name: 'Max', species: 'dog', currentWeightKg: 0 }),
    ).toThrow(PetValidationError);
    expect(() =>
      validatePetWriteInput({ name: 'Max', species: 'dog', currentWeightKg: 250 }),
    ).toThrow(PetValidationError);
    expect(() =>
      validatePetWriteInput({
        name: 'Max',
        species: 'dog',
        birthDate: new Date(Date.now() + 86_400_000),
      }),
    ).toThrow(PetValidationError);
  });

  it('denies CRUD operations and returns empty observables when user is unauthenticated', async () => {
    const service = TestBed.inject(PetService);

    expect(await firstValueFrom(service.watchPets())).toEqual([]);
    expect(await firstValueFrom(service.watchPetById('pet-1'))).toBeNull();

    await expect(service.getPetById('pet-1')).rejects.toThrow('Debes iniciar sesión');
    await expect(service.createPet({ name: 'Luna', species: 'dog' })).rejects.toThrow(
      'Debes iniciar sesión',
    );
    await expect(service.updatePet('pet-1', { name: 'Luna', species: 'dog' })).rejects.toThrow(
      'Debes iniciar sesión',
    );
    await expect(service.archivePet('pet-1', true)).rejects.toThrow('Debes iniciar sesión');
    await expect(service.deletePet('pet-1')).rejects.toThrow('Debes iniciar sesión');
  });

  it('rejects empty petId even when authenticated', async () => {
    userSignal.set({ uid: 'uid-1', email: 'a@b.com', displayName: 'Ana', photoUrl: null });
    const service = TestBed.inject(PetService);

    await expect(service.getPetById('  ')).rejects.toThrow(PetValidationError);
    await expect(service.updatePet('', { name: 'Luna', species: 'dog' })).rejects.toThrow(
      PetValidationError,
    );
    await expect(service.archivePet('')).rejects.toThrow(PetValidationError);
    await expect(service.deletePet('')).rejects.toThrow(PetValidationError);
  });
});
