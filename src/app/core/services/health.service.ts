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
import { Observable, of } from 'rxjs';
import { AuthService } from '../auth/auth.service';
import { FirestoreBaseService } from '../firebase/firestore-base.service';
import { ConnectivityService } from '../pwa/connectivity.service';
import {
  Consultation,
  ConsultationWriteInput,
  HEALTH_LIMITS,
  HealthRecordKind,
  TREATMENT_STATUS_OPTIONS,
  Treatment,
  TreatmentStatus,
  TreatmentWriteInput,
  Vaccine,
  VaccineWriteInput,
} from '../models/health.model';

export class HealthValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'HealthValidationError';
  }
}

function requiredText(value: string | null | undefined, maxLen: number, label: string): string {
  const trimmed = value?.trim() ?? '';
  if (trimmed.length < 1 || trimmed.length > maxLen) {
    throw new HealthValidationError(`${label} debe tener entre 1 y ${maxLen} caracteres.`);
  }
  return trimmed;
}

function optionalText(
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
    throw new HealthValidationError(`${label} no puede superar ${maxLen} caracteres.`);
  }
  return trimmed;
}

function isValidDate(value: unknown): value is Date {
  return value instanceof Date && !Number.isNaN(value.getTime());
}

function requiredDate(value: Date | null | undefined, label: string): Date {
  if (!isValidDate(value)) {
    throw new HealthValidationError(`${label} no es válida.`);
  }
  return value;
}

function optionalDate(value: Date | null | undefined, label: string): Date | null {
  if (value === undefined || value === null) {
    return null;
  }
  return requiredDate(value, label);
}

function endOfToday(): number {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999).getTime();
}

function notInFuture(date: Date, label: string): void {
  if (date.getTime() > endOfToday()) {
    throw new HealthValidationError(`${label} no puede estar en el futuro.`);
  }
}

export function validateVaccineInput(input: VaccineWriteInput): {
  name: string;
  appliedOn: Timestamp;
  nextDoseOn: Timestamp | null;
  notes: string | null;
} {
  const name = requiredText(input.name, HEALTH_LIMITS.name, 'El nombre de la vacuna');
  const appliedOn = requiredDate(input.appliedOn, 'La fecha de aplicación');
  notInFuture(appliedOn, 'La fecha de aplicación');
  const nextDoseOn = optionalDate(input.nextDoseOn, 'La fecha de próxima dosis');
  if (nextDoseOn && nextDoseOn.getTime() <= appliedOn.getTime()) {
    throw new HealthValidationError(
      'La fecha de próxima dosis debe ser posterior a la fecha de aplicación.',
    );
  }
  return {
    name,
    appliedOn: Timestamp.fromDate(appliedOn),
    nextDoseOn: nextDoseOn ? Timestamp.fromDate(nextDoseOn) : null,
    notes: optionalText(input.notes, HEALTH_LIMITS.longText, 'Las notas'),
  };
}

export function validateTreatmentInput(input: TreatmentWriteInput): {
  name: string;
  dose: string;
  frequency: string;
  startDate: Timestamp;
  endDate: Timestamp | null;
  notes: string | null;
  status: TreatmentStatus;
} {
  const name = requiredText(input.name, HEALTH_LIMITS.name, 'El nombre del tratamiento');
  const dose = requiredText(input.dose, HEALTH_LIMITS.dose, 'La dosis');
  const frequency = requiredText(input.frequency, HEALTH_LIMITS.frequency, 'La frecuencia');
  const startDate = requiredDate(input.startDate, 'La fecha de inicio');
  const endDate = optionalDate(input.endDate, 'La fecha de finalización');
  if (endDate && endDate.getTime() < startDate.getTime()) {
    throw new HealthValidationError(
      'La fecha de finalización no puede ser anterior a la fecha de inicio.',
    );
  }
  if (!TREATMENT_STATUS_OPTIONS.includes(input.status)) {
    throw new HealthValidationError('Selecciona un estado válido.');
  }
  return {
    name,
    dose,
    frequency,
    startDate: Timestamp.fromDate(startDate),
    endDate: endDate ? Timestamp.fromDate(endDate) : null,
    notes: optionalText(input.notes, HEALTH_LIMITS.longText, 'Las indicaciones y notas'),
    status: input.status,
  };
}

export function validateConsultationInput(input: ConsultationWriteInput): {
  date: Timestamp;
  reason: string;
  vetOrClinic: string | null;
  diagnosis: string | null;
  treatment: string | null;
  notes: string | null;
} {
  const date = requiredDate(input.date, 'La fecha de la consulta');
  notInFuture(date, 'La fecha de la consulta');
  return {
    date: Timestamp.fromDate(date),
    reason: requiredText(input.reason, HEALTH_LIMITS.reason, 'El motivo'),
    vetOrClinic: optionalText(
      input.vetOrClinic,
      HEALTH_LIMITS.vetOrClinic,
      'El veterinario o clínica',
    ),
    diagnosis: optionalText(input.diagnosis, HEALTH_LIMITS.longText, 'El diagnóstico'),
    treatment: optionalText(
      input.treatment,
      HEALTH_LIMITS.longText,
      'El tratamiento o indicaciones',
    ),
    notes: optionalText(input.notes, HEALTH_LIMITS.longText, 'Las notas'),
  };
}

function mapFirebaseError(error: unknown, fallback: string): Error {
  if (error instanceof HealthValidationError) {
    return error;
  }
  const code = (error as { code?: string } | null)?.code;
  if (code === 'permission-denied') {
    return new Error('No tienes permisos para acceder o modificar los registros de esta mascota.');
  }
  if (code === 'unavailable') {
    return new Error('Sin conexión con Cloud Firestore. Verifica tu red e intenta nuevamente.');
  }
  if (error instanceof Error) {
    return error;
  }
  return new Error(fallback);
}

const ORDER_FIELD: Record<HealthRecordKind, string> = {
  vaccines: 'appliedOn',
  treatments: 'startDate',
  consultations: 'date',
};

@Injectable({ providedIn: 'root' })
export class HealthService {
  private readonly authService = inject(AuthService);
  private readonly firestoreBase = inject(FirestoreBaseService);
  private readonly connectivity = inject(ConnectivityService);

  // ---- Vacunas ----
  watchVaccines(petId: string): Observable<Vaccine[]> {
    return this.watch<Vaccine>(petId, 'vaccines');
  }

  async createVaccine(petId: string, input: VaccineWriteInput): Promise<string> {
    return this.create(
      petId,
      'vaccines',
      validateVaccineInput(input),
      'No se pudo registrar la vacuna.',
    );
  }

  async updateVaccine(petId: string, recordId: string, input: VaccineWriteInput): Promise<void> {
    return this.update(
      petId,
      'vaccines',
      recordId,
      validateVaccineInput(input),
      'No se pudo actualizar la vacuna.',
    );
  }

  async deleteVaccine(petId: string, recordId: string): Promise<void> {
    return this.remove(petId, 'vaccines', recordId, 'No se pudo eliminar la vacuna.');
  }

  // ---- Tratamientos ----
  watchTreatments(petId: string): Observable<Treatment[]> {
    return this.watch<Treatment>(petId, 'treatments');
  }

  async createTreatment(petId: string, input: TreatmentWriteInput): Promise<string> {
    return this.create(
      petId,
      'treatments',
      validateTreatmentInput(input),
      'No se pudo registrar el tratamiento.',
    );
  }

  async updateTreatment(
    petId: string,
    recordId: string,
    input: TreatmentWriteInput,
  ): Promise<void> {
    return this.update(
      petId,
      'treatments',
      recordId,
      validateTreatmentInput(input),
      'No se pudo actualizar el tratamiento.',
    );
  }

  async deleteTreatment(petId: string, recordId: string): Promise<void> {
    return this.remove(petId, 'treatments', recordId, 'No se pudo eliminar el tratamiento.');
  }

  // ---- Consultas ----
  watchConsultations(petId: string): Observable<Consultation[]> {
    return this.watch<Consultation>(petId, 'consultations');
  }

  async createConsultation(petId: string, input: ConsultationWriteInput): Promise<string> {
    return this.create(
      petId,
      'consultations',
      validateConsultationInput(input),
      'No se pudo registrar la consulta.',
    );
  }

  async updateConsultation(
    petId: string,
    recordId: string,
    input: ConsultationWriteInput,
  ): Promise<void> {
    return this.update(
      petId,
      'consultations',
      recordId,
      validateConsultationInput(input),
      'No se pudo actualizar la consulta.',
    );
  }

  async deleteConsultation(petId: string, recordId: string): Promise<void> {
    return this.remove(petId, 'consultations', recordId, 'No se pudo eliminar la consulta.');
  }

  // ---- Internos ----
  private watch<T extends { id?: string }>(petId: string, kind: HealthRecordKind): Observable<T[]> {
    const uid = this.authService.user()?.uid;
    if (!uid || !this.isValidId(petId) || !this.firestoreBase.isReady()) {
      return of([]);
    }
    const q = query(
      this.firestoreBase.healthCollectionRef<T>(uid, petId, kind),
      orderBy(ORDER_FIELD[kind], 'desc'),
    );
    return collectionData(q, { idField: 'id' }) as Observable<T[]>;
  }

  private async create(
    petId: string,
    kind: HealthRecordKind,
    data: object,
    fallback: string,
  ): Promise<string> {
    const uid = this.requireUid();
    this.requireId(petId, 'mascota');
    try {
      const ref = doc(this.firestoreBase.healthCollectionRef<object>(uid, petId, kind));
      await this.connectivity.runOfflineSafeWrite(
        setDoc(ref, {
          ...data,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        }),
        undefined,
      );
      return ref.id;
    } catch (error) {
      throw mapFirebaseError(error, fallback);
    }
  }

  private async update(
    petId: string,
    kind: HealthRecordKind,
    recordId: string,
    data: object,
    fallback: string,
  ): Promise<void> {
    const uid = this.requireUid();
    this.requireId(petId, 'mascota');
    this.requireId(recordId, 'registro');
    try {
      await this.connectivity.runOfflineSafeWrite(
        updateDoc(this.firestoreBase.healthDocRef<object>(uid, petId, kind, recordId), {
          ...data,
          updatedAt: serverTimestamp(),
        }),
        undefined,
      );
    } catch (error) {
      throw mapFirebaseError(error, fallback);
    }
  }

  private async remove(
    petId: string,
    kind: HealthRecordKind,
    recordId: string,
    fallback: string,
  ): Promise<void> {
    const uid = this.requireUid();
    this.requireId(petId, 'mascota');
    this.requireId(recordId, 'registro');
    try {
      await this.connectivity.runOfflineSafeWrite(
        deleteDoc(this.firestoreBase.healthDocRef(uid, petId, kind, recordId)),
        undefined,
      );
    } catch (error) {
      throw mapFirebaseError(error, fallback);
    }
  }

  private isValidId(id: string | null | undefined): id is string {
    return typeof id === 'string' && id.trim().length > 0 && !id.includes('/');
  }

  private requireId(id: string, label: string): void {
    if (!this.isValidId(id)) {
      throw new HealthValidationError(`Identificador de ${label} inválido.`);
    }
  }

  private requireUid(): string {
    if (!this.firestoreBase.isReady()) {
      throw new Error('Firebase no está listo. Verifica tu configuración.');
    }
    const uid = this.authService.user()?.uid;
    if (!uid) {
      throw new Error('Debes iniciar sesión para gestionar la salud de tus mascotas.');
    }
    return uid;
  }
}
