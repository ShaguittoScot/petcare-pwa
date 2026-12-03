import { Timestamp } from '@angular/fire/firestore';

export type ReminderType = 'vaccine' | 'treatment' | 'consultation';

export const REMINDER_TYPE_OPTIONS: readonly ReminderType[] = [
  'vaccine',
  'treatment',
  'consultation',
] as const;

export type ReminderStatus = 'pending' | 'completed';

export type ReminderSource = 'reminder' | 'vaccine' | 'treatment';

export const REMINDER_LIMITS = {
  description: 160,
} as const;

/**
 * Documento persistido en `users/{uid}/reminders/{reminderId}`.
 * Se utiliza para recordatorios programados (p. ej. consultas veterinarias
 * o refuerzos manuales) y para registrar el estado completado de dosis de
 * vacunas derivadas de Salud sin duplicar los registros médicos.
 */
export interface ReminderDocument {
  readonly id?: string;
  readonly petId: string;
  readonly type: ReminderType;
  readonly description: string;
  readonly dueAt: Timestamp;
  readonly status: ReminderStatus;
  readonly completedAt: Timestamp | null;
  readonly sourceKey?: string | null;
  readonly createdAt: Timestamp;
  readonly updatedAt: Timestamp;
}

export interface ReminderWriteInput {
  readonly petId: string;
  readonly type: ReminderType;
  readonly description: string;
  readonly dueAt: Date;
}

/** Modelo unificado en UI que combina recordatorios persistidos y derivados de Salud. */
export interface ReminderItem {
  readonly id: string;
  readonly petId: string;
  readonly petName: string;
  readonly type: ReminderType;
  readonly description: string;
  readonly dueAt: Date;
  readonly status: ReminderStatus;
  readonly completedAt: Date | null;
  readonly source: ReminderSource;
  readonly sourceId: string;
  readonly canDelete: boolean;
}
