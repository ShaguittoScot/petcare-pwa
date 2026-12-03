import { Injectable, inject } from '@angular/core';
import {
  Timestamp,
  collectionData,
  deleteDoc,
  doc,
  docData,
  getDoc,
  getDocFromCache,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from '@angular/fire/firestore';
import { Observable, of } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { FirestoreBaseService } from '../firebase/firestore-base.service';
import { HealthRecordKind } from '../models/health.model';
import { ConnectivityService } from '../pwa/connectivity.service';
import {
  PET_SEX_OPTIONS,
  PET_SPECIES_OPTIONS,
  Pet,
  PetSex,
  PetSpecies,
  PetWriteInput,
} from '../models/pet.model';

const HEALTH_RECORD_KINDS: readonly HealthRecordKind[] = [
  'vaccines',
  'treatments',
  'consultations',
];

export class PetValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PetValidationError';
  }
}

function cleanOptionalText(
  value: string | null | undefined,
  maxLen: number,
  label: string,
): string | null {
  if (value === undefined || value === null) {
    return null;
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }
  if (trimmed.length > maxLen) {
    throw new PetValidationError(`${label} no puede superar ${maxLen} caracteres.`);
  }
  return trimmed;
}

export function validatePetWriteInput(input: PetWriteInput): {
  name: string;
  species: PetSpecies;
  breed: string | null;
  sex: PetSex | null;
  birthDate: Timestamp | null;
  color: string | null;
  currentWeightKg: number | null;
  notes: string | null;
} {
  const name = input.name?.trim() ?? '';
  if (name.length < 1 || name.length > 50) {
    throw new PetValidationError('El nombre de la mascota debe tener entre 1 y 50 caracteres.');
  }

  if (!PET_SPECIES_OPTIONS.includes(input.species)) {
    throw new PetValidationError('Selecciona una especie válida.');
  }

  let sex: PetSex | null = null;
  if (input.sex !== undefined && input.sex !== null) {
    if (!PET_SEX_OPTIONS.includes(input.sex)) {
      throw new PetValidationError('Selecciona un sexo válido.');
    }
    sex = input.sex;
  }

  let birthDate: Timestamp | null = null;
  if (input.birthDate !== undefined && input.birthDate !== null) {
    if (!(input.birthDate instanceof Date) || Number.isNaN(input.birthDate.getTime())) {
      throw new PetValidationError('La fecha de nacimiento no es válida.');
    }
    if (input.birthDate.getTime() > Date.now()) {
      throw new PetValidationError('La fecha de nacimiento no puede estar en el futuro.');
    }
    birthDate = Timestamp.fromDate(input.birthDate);
  }

  let currentWeightKg: number | null = null;
  if (input.currentWeightKg !== undefined && input.currentWeightKg !== null) {
    if (
      typeof input.currentWeightKg !== 'number' ||
      Number.isNaN(input.currentWeightKg) ||
      input.currentWeightKg <= 0 ||
      input.currentWeightKg >= 200
    ) {
      throw new PetValidationError('El peso actual debe ser mayor a 0 y menor a 200 kg.');
    }
    currentWeightKg = Math.round(input.currentWeightKg * 100) / 100;
  }

  return {
    name,
    species: input.species,
    breed: cleanOptionalText(input.breed, 60, 'La raza'),
    sex,
    birthDate,
    color: cleanOptionalText(input.color, 40, 'El color'),
    currentWeightKg,
    notes: cleanOptionalText(input.notes, 500, 'Las notas'),
  };
}

function mapFirebaseError(error: unknown, fallback: string): Error {
  if (error instanceof PetValidationError) {
    return error;
  }
  const code = (error as { code?: string } | null)?.code;
  if (code === 'permission-denied') {
    return new Error('No tienes permisos para acceder o modificar esta mascota.');
  }
  if (code === 'unavailable') {
    return new Error('Sin conexión con Cloud Firestore. Verifica tu red e intenta nuevamente.');
  }
  if (error instanceof Error) {
    return error;
  }
  return new Error(fallback);
}

@Injectable({ providedIn: 'root' })
export class PetService {
  private readonly authService = inject(AuthService);
  private readonly firestoreBase = inject(FirestoreBaseService);
  private readonly connectivity = inject(ConnectivityService);

  watchPets(): Observable<Pet[]> {
    const uid = this.authService.user()?.uid;
    if (!uid || !this.firestoreBase.isReady()) {
      return of([]);
    }
    const petsQuery = query(this.firestoreBase.petsCollectionRef(uid), orderBy('name', 'asc'));
    return collectionData(petsQuery, { idField: 'id' }) as Observable<Pet[]>;
  }

  watchPetById(petId: string): Observable<Pet | null> {
    const uid = this.authService.user()?.uid;
    if (!uid || !petId.trim() || !this.firestoreBase.isReady()) {
      return of(null);
    }
    return docData(this.firestoreBase.petDocRef(uid, petId), {
      idField: 'id',
    }) as Observable<Pet | null>;
  }

  async getPetById(petId: string): Promise<Pet | null> {
    const uid = this.requireUid();
    if (!petId.trim()) {
      throw new PetValidationError('Identificador de mascota inválido.');
    }
    try {
      const ref = this.firestoreBase.petDocRef(uid, petId);
      const snap = this.connectivity.isOnline()
        ? await getDoc(ref)
        : await getDocFromCache(ref).catch(() => getDoc(ref));
      if (!snap.exists()) {
        return null;
      }
      return { ...snap.data(), id: snap.id };
    } catch (error) {
      throw mapFirebaseError(error, 'No se pudo consultar la mascota.');
    }
  }

  async createPet(input: PetWriteInput): Promise<string> {
    const uid = this.requireUid();
    const validated = validatePetWriteInput(input);
    try {
      const ref = doc(this.firestoreBase.petsCollectionRef(uid));
      await this.connectivity.runOfflineSafeWrite(
        setDoc(ref, {
          ...validated,
          isArchived: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        } as unknown as Pet),
        undefined,
      );
      return ref.id;
    } catch (error) {
      throw mapFirebaseError(error, 'No se pudo registrar la mascota.');
    }
  }

  async updatePet(petId: string, input: PetWriteInput): Promise<void> {
    const uid = this.requireUid();
    if (!petId.trim()) {
      throw new PetValidationError('Identificador de mascota inválido.');
    }
    const validated = validatePetWriteInput(input);
    try {
      await this.connectivity.runOfflineSafeWrite(
        updateDoc(this.firestoreBase.petDocRef(uid, petId), {
          ...validated,
          updatedAt: serverTimestamp(),
        }),
        undefined,
      );
    } catch (error) {
      throw mapFirebaseError(error, 'No se pudo actualizar la mascota.');
    }
  }

  async archivePet(petId: string, archived = true): Promise<void> {
    const uid = this.requireUid();
    if (!petId.trim()) {
      throw new PetValidationError('Identificador de mascota inválido.');
    }
    try {
      await this.connectivity.runOfflineSafeWrite(
        updateDoc(this.firestoreBase.petDocRef(uid, petId), {
          isArchived: archived,
          updatedAt: serverTimestamp(),
        }),
        undefined,
      );
    } catch (error) {
      throw mapFirebaseError(error, 'No se pudo actualizar el estado de la mascota.');
    }
  }

  async deletePet(petId: string): Promise<void> {
    const uid = this.requireUid();
    if (!petId.trim()) {
      throw new PetValidationError('Identificador de mascota inválido.');
    }
    try {
      // Firestore no elimina subcolecciones en cascada: se borran primero los registros de salud y recordatorios.
      for (const kind of HEALTH_RECORD_KINDS) {
        const snap = await getDocs(this.firestoreBase.healthCollectionRef(uid, petId, kind));
        await Promise.all(
          snap.docs.map((d) => this.connectivity.runOfflineSafeWrite(deleteDoc(d.ref), undefined)),
        );
      }
      const remindersSnap = await getDocs(
        query(this.firestoreBase.remindersCollectionRef(uid), where('petId', '==', petId)),
      );
      await Promise.all(
        remindersSnap.docs.map((d) =>
          this.connectivity.runOfflineSafeWrite(deleteDoc(d.ref), undefined),
        ),
      );
      await this.connectivity.runOfflineSafeWrite(
        deleteDoc(this.firestoreBase.petDocRef(uid, petId)),
        undefined,
      );
    } catch (error) {
      throw mapFirebaseError(error, 'No se pudo eliminar la mascota.');
    }
  }

  private requireUid(): string {
    if (!this.firestoreBase.isReady()) {
      throw new Error('Firebase no está listo. Verifica tu configuración.');
    }
    const uid = this.authService.user()?.uid;
    if (!uid) {
      throw new Error('Debes iniciar sesión para gestionar tus mascotas.');
    }
    return uid;
  }
}
