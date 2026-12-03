import { Timestamp } from '@angular/fire/firestore';

export type PetSpecies = 'dog' | 'cat' | 'bird' | 'rabbit' | 'other';
export type PetSex = 'male' | 'female' | 'unknown';

export const PET_SPECIES_OPTIONS: readonly PetSpecies[] = [
  'dog',
  'cat',
  'bird',
  'rabbit',
  'other',
] as const;

export const PET_SEX_OPTIONS: readonly PetSex[] = ['female', 'male', 'unknown'] as const;

export interface Pet {
  readonly id?: string;
  readonly name: string;
  readonly species: PetSpecies;
  readonly breed: string | null;
  readonly sex: PetSex | null;
  readonly birthDate: Timestamp | null;
  readonly color: string | null;
  readonly currentWeightKg: number | null;
  readonly notes: string | null;
  readonly isArchived: boolean;
  readonly createdAt: Timestamp;
  readonly updatedAt: Timestamp;
}

export interface PetWriteInput {
  readonly name: string;
  readonly species: PetSpecies;
  readonly breed?: string | null;
  readonly sex?: PetSex | null;
  readonly birthDate?: Date | null;
  readonly color?: string | null;
  readonly currentWeightKg?: number | null;
  readonly notes?: string | null;
}
