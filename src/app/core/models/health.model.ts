import { Timestamp } from '@angular/fire/firestore';

/**
 * Registros de salud de una mascota (Fase 10).
 *
 * Rutas Firestore:
 * - users/{uid}/pets/{petId}/vaccines/{vaccineId}
 * - users/{uid}/pets/{petId}/treatments/{treatmentId}
 * - users/{uid}/pets/{petId}/consultations/{consultationId}
 *
 * La pertenencia a la mascota y al propietario se deriva de la ruta,
 * por lo que no se duplican `ownerUid` ni `petId` dentro del documento.
 */
export type HealthRecordKind = 'vaccines' | 'treatments' | 'consultations';

export type TreatmentStatus = 'active' | 'finished';

export const TREATMENT_STATUS_OPTIONS: readonly TreatmentStatus[] = ['active', 'finished'] as const;

export interface Vaccine {
  readonly id?: string;
  readonly name: string;
  readonly appliedOn: Timestamp;
  readonly nextDoseOn: Timestamp | null;
  readonly notes: string | null;
  readonly createdAt: Timestamp;
  readonly updatedAt: Timestamp;
}

export interface VaccineWriteInput {
  readonly name: string;
  readonly appliedOn: Date;
  readonly nextDoseOn?: Date | null;
  readonly notes?: string | null;
}

export interface Treatment {
  readonly id?: string;
  readonly name: string;
  readonly dose: string;
  readonly frequency: string;
  readonly startDate: Timestamp;
  readonly endDate: Timestamp | null;
  readonly notes: string | null;
  readonly status: TreatmentStatus;
  readonly createdAt: Timestamp;
  readonly updatedAt: Timestamp;
}

export interface TreatmentWriteInput {
  readonly name: string;
  readonly dose: string;
  readonly frequency: string;
  readonly startDate: Date;
  readonly endDate?: Date | null;
  readonly notes?: string | null;
  readonly status: TreatmentStatus;
}

export interface Consultation {
  readonly id?: string;
  readonly date: Timestamp;
  readonly reason: string;
  readonly vetOrClinic: string | null;
  readonly diagnosis: string | null;
  readonly treatment: string | null;
  readonly notes: string | null;
  readonly createdAt: Timestamp;
  readonly updatedAt: Timestamp;
}

export interface ConsultationWriteInput {
  readonly date: Date;
  readonly reason: string;
  readonly vetOrClinic?: string | null;
  readonly diagnosis?: string | null;
  readonly treatment?: string | null;
  readonly notes?: string | null;
}

/** Límites compartidos por el servicio, los formularios y firestore.rules. */
export const HEALTH_LIMITS = {
  name: 80,
  dose: 60,
  frequency: 60,
  reason: 120,
  vetOrClinic: 100,
  longText: 500,
} as const;
