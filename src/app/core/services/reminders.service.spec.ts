import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Timestamp } from '@angular/fire/firestore';
import { firstValueFrom, of } from 'rxjs';
import { vi } from 'vitest';
import { AuthService, AuthUser } from '../auth/auth.service';
import { FirestoreBaseService } from '../firebase/firestore-base.service';
import { Treatment, Vaccine } from '../models/health.model';
import { Pet } from '../models/pet.model';
import { ReminderDocument, ReminderItem } from '../models/reminder.model';
import { HealthService } from './health.service';
import { PetService } from './pet.service';
import {
  ReminderValidationError,
  RemindersService,
  buildReminderItems,
  validateReminderInput,
} from './reminders.service';

function makeTs(iso: string): Timestamp {
  return Timestamp.fromDate(new Date(iso));
}

describe('RemindersService & Projection (Fase 11)', () => {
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
            remindersCollectionRef: vi.fn(),
            reminderDocRef: vi.fn(),
            healthDocRef: vi.fn(),
          },
        },
        {
          provide: PetService,
          useValue: { watchPets: vi.fn().mockReturnValue(of([])) },
        },
        {
          provide: HealthService,
          useValue: {
            watchVaccines: vi.fn().mockReturnValue(of([])),
            watchTreatments: vi.fn().mockReturnValue(of([])),
          },
        },
      ],
    });
  });

  it('validates reminder input and rejects invalid petId, type, description, or date', () => {
    const dueAt = new Date('2026-12-20T12:00:00Z');
    const valid = validateReminderInput({
      petId: 'pet-1',
      type: 'consultation',
      description: '  Control veterinario  ',
      dueAt,
    });
    expect(valid.description).toBe('Control veterinario');
    expect(valid.dueAt.toDate().getTime()).toBe(dueAt.getTime());

    expect(() =>
      validateReminderInput({ petId: ' ', type: 'consultation', description: 'Test', dueAt }),
    ).toThrow(ReminderValidationError);
    expect(() =>
      validateReminderInput({
        petId: 'pet-1',
        type: 'feeding' as never,
        description: 'Test',
        dueAt,
      }),
    ).toThrow(ReminderValidationError);
    expect(() =>
      validateReminderInput({ petId: 'pet-1', type: 'vaccine', description: '   ', dueAt }),
    ).toThrow(ReminderValidationError);
    expect(() =>
      validateReminderInput({
        petId: 'pet-1',
        type: 'treatment',
        description: 'Test',
        dueAt: new Date('invalid'),
      }),
    ).toThrow(ReminderValidationError);
  });

  it('projects non-redundant reminders from persisted docs and Salud records, deduplicating completed vaccines', () => {
    const now = makeTs('2026-12-01T10:00:00Z');
    const pets: Pet[] = [
      {
        id: 'p1',
        name: 'Luna',
        species: 'dog',
        breed: null,
        sex: null,
        birthDate: null,
        color: null,
        currentWeightKg: null,
        notes: null,
        isArchived: false,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'p2',
        name: 'Milo',
        species: 'cat',
        breed: null,
        sex: null,
        birthDate: null,
        color: null,
        currentWeightKg: null,
        notes: null,
        isArchived: true,
        createdAt: now,
        updatedAt: now,
      },
    ];

    const persisted: ReminderDocument[] = [
      {
        id: 'rem-1',
        petId: 'p1',
        type: 'consultation',
        description: 'Revisión anual',
        dueAt: makeTs('2026-12-20T12:00:00Z'),
        status: 'pending',
        completedAt: null,
        sourceKey: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'derived_vac_p1_v1',
        petId: 'p1',
        type: 'vaccine',
        description: 'Próxima dosis: Rabia',
        dueAt: makeTs('2026-12-10T12:00:00Z'),
        status: 'completed',
        completedAt: makeTs('2026-12-10T14:00:00Z'),
        sourceKey: 'vaccines/v1',
        createdAt: now,
        updatedAt: now,
      },
    ];

    const vaccines: Vaccine[] = [
      {
        id: 'v1',
        name: 'Rabia',
        appliedOn: makeTs('2025-12-10T12:00:00Z'),
        nextDoseOn: makeTs('2026-12-10T12:00:00Z'),
        notes: null,
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'v2',
        name: 'Parvovirus',
        appliedOn: makeTs('2026-10-01T12:00:00Z'),
        nextDoseOn: makeTs('2027-10-01T12:00:00Z'),
        notes: null,
        createdAt: now,
        updatedAt: now,
      },
    ];

    const treatments: Treatment[] = [
      {
        id: 't1',
        name: 'Antibiótico',
        dose: '1 tableta',
        frequency: 'Cada 12 horas',
        startDate: makeTs('2026-12-01T12:00:00Z'),
        endDate: makeTs('2026-12-15T12:00:00Z'),
        notes: null,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 't2',
        name: 'Desparasitante',
        dose: '5 ml',
        frequency: 'Dosis única',
        startDate: makeTs('2026-11-01T12:00:00Z'),
        endDate: null,
        notes: null,
        status: 'finished',
        createdAt: now,
        updatedAt: now,
      },
    ];

    const healthMap = new Map([['p1', { vaccines, treatments }]]);
    const items = buildReminderItems(pets, persisted, healthMap);

    expect(items.length).toBe(5);
    expect(items.some((i) => i.id === 'vac:p1:v1')).toBe(false); // deduplicated
    expect(items.some((i) => i.id === 'vac:p1:v2' && i.status === 'pending')).toBe(true);
    expect(items.some((i) => i.id === 'trt:p1:t1' && i.status === 'pending')).toBe(true);
    expect(items.some((i) => i.id === 'trt:p1:t2' && i.status === 'completed')).toBe(true);
    expect(items.some((i) => i.petId === 'p2')).toBe(false); // archived excluded
  });

  it('returns empty list and rejects writes when unauthenticated, and blocks deleting derived items', async () => {
    const service = TestBed.inject(RemindersService);
    expect(await firstValueFrom(service.watchReminders())).toEqual([]);

    await expect(
      service.createReminder({
        petId: 'p1',
        type: 'consultation',
        description: 'Control',
        dueAt: new Date('2026-12-20T12:00:00Z'),
      }),
    ).rejects.toThrow('Debes iniciar sesión');

    const derivedItem: ReminderItem = {
      id: 'vac:p1:v1',
      petId: 'p1',
      petName: 'Luna',
      type: 'vaccine',
      description: 'Próxima dosis: Rabia',
      dueAt: new Date('2026-12-20T12:00:00Z'),
      status: 'pending',
      completedAt: null,
      source: 'vaccine',
      sourceId: 'v1',
      canDelete: false,
    };

    await expect(service.markAsCompleted(derivedItem)).rejects.toThrow('Debes iniciar sesión');

    userSignal.set({ uid: 'uid-1', email: 'ana@petcare.test', displayName: 'Ana', photoUrl: null });
    await expect(service.deleteReminder(derivedItem)).rejects.toThrow(ReminderValidationError);
  });
});
