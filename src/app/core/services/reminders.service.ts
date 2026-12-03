import { Injectable, inject } from '@angular/core';
import {
  Timestamp,
  collectionData,
  deleteDoc,
  doc,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from '@angular/fire/firestore';
import { Observable, combineLatest, map, of, switchMap } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { FirestoreBaseService } from '../firebase/firestore-base.service';
import { Treatment, Vaccine } from '../models/health.model';
import { Pet } from '../models/pet.model';
import {
  REMINDER_LIMITS,
  REMINDER_TYPE_OPTIONS,
  ReminderDocument,
  ReminderItem,
  ReminderType,
  ReminderWriteInput,
} from '../models/reminder.model';
import { ConnectivityService } from '../pwa/connectivity.service';
import { HealthService } from './health.service';
import { PetService } from './pet.service';

export class ReminderValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ReminderValidationError';
  }
}

export function validateReminderInput(input: ReminderWriteInput): {
  petId: string;
  type: ReminderType;
  description: string;
  dueAt: Timestamp;
} {
  const petId = input.petId?.trim() ?? '';
  if (!petId || petId.includes('/')) {
    throw new ReminderValidationError('Selecciona una mascota válida.');
  }

  if (!REMINDER_TYPE_OPTIONS.includes(input.type)) {
    throw new ReminderValidationError('Selecciona un tipo de recordatorio válido.');
  }

  const description = input.description?.trim() ?? '';
  if (description.length < 1 || description.length > REMINDER_LIMITS.description) {
    throw new ReminderValidationError(
      `La descripción debe tener entre 1 y ${REMINDER_LIMITS.description} caracteres.`,
    );
  }

  if (!(input.dueAt instanceof Date) || Number.isNaN(input.dueAt.getTime())) {
    throw new ReminderValidationError('La fecha del recordatorio no es válida.');
  }

  return {
    petId,
    type: input.type,
    description,
    dueAt: Timestamp.fromDate(input.dueAt),
  };
}

function mapFirebaseError(error: unknown, fallback: string): Error {
  if (error instanceof ReminderValidationError) {
    return error;
  }
  const code = (error as { code?: string } | null)?.code;
  if (code === 'permission-denied') {
    return new Error('No tienes permisos para acceder o modificar estos recordatorios.');
  }
  if (code === 'unavailable') {
    return new Error('Sin conexión con Cloud Firestore. Verifica tu red e intenta nuevamente.');
  }
  if (error instanceof Error) {
    return error;
  }
  return new Error(fallback);
}

export function buildReminderItems(
  pets: readonly Pet[],
  persisted: readonly ReminderDocument[],
  healthByPet: ReadonlyMap<
    string,
    { vaccines: readonly Vaccine[]; treatments: readonly Treatment[] }
  >,
): ReminderItem[] {
  const petNameMap = new Map<string, string>();
  for (const pet of pets) {
    if (pet.id && !pet.isArchived) {
      petNameMap.set(pet.id, pet.name);
    }
  }

  const completedVaccineKeys = new Set<string>();
  const items: ReminderItem[] = [];

  for (const doc of persisted) {
    if (!doc.id || !petNameMap.has(doc.petId)) {
      continue;
    }
    if (doc.sourceKey) {
      completedVaccineKeys.add(`${doc.petId}:${doc.sourceKey}`);
    }
    items.push({
      id: `rem:${doc.id}`,
      petId: doc.petId,
      petName: petNameMap.get(doc.petId) ?? 'Mascota',
      type: doc.type,
      description: doc.description,
      dueAt: doc.dueAt.toDate(),
      status: doc.status,
      completedAt: doc.completedAt ? doc.completedAt.toDate() : null,
      source: 'reminder',
      sourceId: doc.id,
      canDelete: true,
    });
  }

  for (const pet of pets) {
    if (!pet.id || pet.isArchived) {
      continue;
    }
    const health = healthByPet.get(pet.id);
    if (!health) {
      continue;
    }

    for (const vaccine of health.vaccines) {
      if (!vaccine.id || !vaccine.nextDoseOn) {
        continue;
      }
      if (completedVaccineKeys.has(`${pet.id}:vaccines/${vaccine.id}`)) {
        continue;
      }
      items.push({
        id: `vac:${pet.id}:${vaccine.id}`,
        petId: pet.id,
        petName: pet.name,
        type: 'vaccine',
        description: `Próxima dosis: ${vaccine.name}`,
        dueAt: vaccine.nextDoseOn.toDate(),
        status: 'pending',
        completedAt: null,
        source: 'vaccine',
        sourceId: vaccine.id,
        canDelete: false,
      });
    }

    for (const treatment of health.treatments) {
      if (!treatment.id) {
        continue;
      }
      const dueTs = treatment.endDate ?? treatment.startDate;
      const isFinished = treatment.status === 'finished';
      items.push({
        id: `trt:${pet.id}:${treatment.id}`,
        petId: pet.id,
        petName: pet.name,
        type: 'treatment',
        description: `${treatment.name} (${treatment.dose} · ${treatment.frequency})`,
        dueAt: dueTs.toDate(),
        status: isFinished ? 'completed' : 'pending',
        completedAt: isFinished ? treatment.updatedAt.toDate() : null,
        source: 'treatment',
        sourceId: treatment.id,
        canDelete: false,
      });
    }
  }

  return items;
}

@Injectable({ providedIn: 'root' })
export class RemindersService {
  private readonly authService = inject(AuthService);
  private readonly firestoreBase = inject(FirestoreBaseService);
  private readonly petService = inject(PetService);
  private readonly healthService = inject(HealthService);
  private readonly connectivity = inject(ConnectivityService);

  watchReminders(): Observable<ReminderItem[]> {
    const uid = this.authService.user()?.uid;
    if (!uid || !this.firestoreBase.isReady()) {
      return of([]);
    }

    const persisted$ = collectionData(
      query(this.firestoreBase.remindersCollectionRef(uid), orderBy('dueAt', 'asc')),
      { idField: 'id' },
    ) as Observable<ReminderDocument[]>;

    return this.petService.watchPets().pipe(
      switchMap((pets) => {
        const activePets = pets.filter(
          (p): p is Pet & { id: string } => Boolean(p.id) && !p.isArchived,
        );
        if (activePets.length === 0) {
          return of<ReminderItem[]>([]);
        }

        const perPetHealth$ = activePets.map((pet) =>
          combineLatest([
            this.healthService.watchVaccines(pet.id),
            this.healthService.watchTreatments(pet.id),
          ]).pipe(
            map(([vaccines, treatments]) => ({
              petId: pet.id,
              vaccines,
              treatments,
            })),
          ),
        );

        return combineLatest([persisted$, combineLatest(perPetHealth$)]).pipe(
          map(([persisted, healthEntries]) => {
            const healthMap = new Map<
              string,
              { vaccines: readonly Vaccine[]; treatments: readonly Treatment[] }
            >();
            for (const entry of healthEntries) {
              healthMap.set(entry.petId, {
                vaccines: entry.vaccines,
                treatments: entry.treatments,
              });
            }
            return buildReminderItems(activePets, persisted, healthMap);
          }),
        );
      }),
    );
  }

  async createReminder(input: ReminderWriteInput): Promise<string> {
    const uid = this.requireUid();
    const validated = validateReminderInput(input);
    try {
      const ref = doc(this.firestoreBase.remindersCollectionRef(uid));
      await this.connectivity.runOfflineSafeWrite(
        setDoc(ref, {
          ...validated,
          status: 'pending',
          completedAt: null,
          sourceKey: null,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        } as unknown as ReminderDocument),
        undefined,
      );
      return ref.id;
    } catch (error) {
      throw mapFirebaseError(error, 'No se pudo registrar el recordatorio.');
    }
  }

  async markAsCompleted(item: ReminderItem): Promise<void> {
    const uid = this.requireUid();
    if (!item.sourceId || !item.petId) {
      throw new ReminderValidationError('Identificador de recordatorio inválido.');
    }

    try {
      if (item.source === 'reminder') {
        await this.connectivity.runOfflineSafeWrite(
          updateDoc(this.firestoreBase.reminderDocRef(uid, item.sourceId), {
            status: 'completed',
            completedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          }),
          undefined,
        );
        return;
      }

      if (item.source === 'treatment') {
        await this.connectivity.runOfflineSafeWrite(
          updateDoc(this.firestoreBase.healthDocRef(uid, item.petId, 'treatments', item.sourceId), {
            status: 'finished',
            updatedAt: serverTimestamp(),
          }),
          undefined,
        );
        return;
      }

      // Para vacunas derivadas con nextDoseOn, guardamos únicamente el cierre en reminders
      // sin duplicar la ficha médica completa ni alterar el historial de vacunas.
      const completionId = `derived_vac_${item.petId}_${item.sourceId}`;
      await this.connectivity.runOfflineSafeWrite(
        setDoc(this.firestoreBase.reminderDocRef(uid, completionId), {
          petId: item.petId,
          type: 'vaccine',
          description: item.description,
          dueAt: Timestamp.fromDate(item.dueAt),
          status: 'completed',
          completedAt: serverTimestamp(),
          sourceKey: `vaccines/${item.sourceId}`,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        } as unknown as ReminderDocument),
        undefined,
      );
    } catch (error) {
      throw mapFirebaseError(error, 'No se pudo completar el recordatorio.');
    }
  }

  async deleteReminder(item: ReminderItem): Promise<void> {
    const uid = this.requireUid();
    if (!item.canDelete || item.source !== 'reminder' || !item.sourceId) {
      throw new ReminderValidationError(
        'Este recordatorio proviene de Salud y se administra desde la ficha de la mascota.',
      );
    }
    try {
      await this.connectivity.runOfflineSafeWrite(
        deleteDoc(this.firestoreBase.reminderDocRef(uid, item.sourceId)),
        undefined,
      );
    } catch (error) {
      throw mapFirebaseError(error, 'No se pudo eliminar el recordatorio.');
    }
  }

  private requireUid(): string {
    if (!this.firestoreBase.isReady()) {
      throw new Error('Firebase no está listo. Verifica tu configuración.');
    }
    const uid = this.authService.user()?.uid;
    if (!uid) {
      throw new Error('Debes iniciar sesión para gestionar tus recordatorios.');
    }
    return uid;
  }
}
