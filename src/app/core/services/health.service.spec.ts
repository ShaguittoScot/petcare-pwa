import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { vi } from 'vitest';
import { AuthService, AuthUser } from '../auth/auth.service';
import { FirestoreBaseService } from '../firebase/firestore-base.service';
import {
  HealthService,
  HealthValidationError,
  validateConsultationInput,
  validateTreatmentInput,
  validateVaccineInput,
} from './health.service';

describe('HealthService & Validation (Fase 10)', () => {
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
            healthCollectionRef: vi.fn(),
            healthDocRef: vi.fn(),
          },
        },
      ],
    });
  });

  it('validates vaccine input and rejects future appliedOn or invalid nextDoseOn', () => {
    const applied = new Date('2026-10-01T12:00:00Z');
    const nextDose = new Date('2027-10-01T12:00:00Z');

    const valid = validateVaccineInput({
      name: '  Rabia  ',
      appliedOn: applied,
      nextDoseOn: nextDose,
      notes: '  Refuerzo anual  ',
    });
    expect(valid.name).toBe('Rabia');
    expect(valid.notes).toBe('Refuerzo anual');
    expect(valid.nextDoseOn?.toDate().getTime()).toBe(nextDose.getTime());

    expect(() => validateVaccineInput({ name: '   ', appliedOn: applied })).toThrow(
      HealthValidationError,
    );

    expect(() =>
      validateVaccineInput({
        name: 'Rabia',
        appliedOn: new Date(Date.now() + 2 * 86_400_000),
      }),
    ).toThrow(HealthValidationError);

    expect(() =>
      validateVaccineInput({
        name: 'Rabia',
        appliedOn: applied,
        nextDoseOn: applied,
      }),
    ).toThrow(HealthValidationError);
  });

  it('validates treatment input and rejects invalid status or endDate before startDate', () => {
    const startDate = new Date('2026-11-10T12:00:00Z');
    const endDate = new Date('2026-11-20T12:00:00Z');

    const valid = validateTreatmentInput({
      name: 'Amoxicilina',
      dose: '1 tableta',
      frequency: 'Cada 12 horas',
      startDate,
      endDate,
      notes: '',
      status: 'active',
    });
    expect(valid.name).toBe('Amoxicilina');
    expect(valid.notes).toBeNull();

    expect(() =>
      validateTreatmentInput({
        name: 'Amoxicilina',
        dose: ' ',
        frequency: 'Cada 12 horas',
        startDate,
        status: 'active',
      }),
    ).toThrow(HealthValidationError);

    expect(() =>
      validateTreatmentInput({
        name: 'Amoxicilina',
        dose: '1 tableta',
        frequency: 'Cada 12 horas',
        startDate,
        endDate: new Date('2026-11-01T12:00:00Z'),
        status: 'finished',
      }),
    ).toThrow(HealthValidationError);

    expect(() =>
      validateTreatmentInput({
        name: 'Amoxicilina',
        dose: '1 tableta',
        frequency: 'Cada 12 horas',
        startDate,
        status: 'paused' as never,
      }),
    ).toThrow(HealthValidationError);
  });

  it('validates consultation input and rejects empty reason or future date', () => {
    const date = new Date('2026-11-15T12:00:00Z');

    const valid = validateConsultationInput({
      date,
      reason: '  Control general  ',
      vetOrClinic: null,
      diagnosis: 'Sano',
      treatment: undefined,
      notes: '   ',
    });
    expect(valid.reason).toBe('Control general');
    expect(valid.vetOrClinic).toBeNull();
    expect(valid.diagnosis).toBe('Sano');
    expect(valid.treatment).toBeNull();
    expect(valid.notes).toBeNull();

    expect(() => validateConsultationInput({ date, reason: '  ' })).toThrow(HealthValidationError);

    expect(() =>
      validateConsultationInput({
        date: new Date(Date.now() + 2 * 86_400_000),
        reason: 'Control',
      }),
    ).toThrow(HealthValidationError);
  });

  it('returns empty observables and rejects writes when unauthenticated', async () => {
    const service = TestBed.inject(HealthService);

    expect(await firstValueFrom(service.watchVaccines('pet-1'))).toEqual([]);
    expect(await firstValueFrom(service.watchTreatments('pet-1'))).toEqual([]);
    expect(await firstValueFrom(service.watchConsultations('pet-1'))).toEqual([]);

    const date = new Date('2026-11-01T12:00:00Z');
    await expect(
      service.createVaccine('pet-1', { name: 'Rabia', appliedOn: date }),
    ).rejects.toThrow('Debes iniciar sesión');
    await expect(
      service.createTreatment('pet-1', {
        name: 'Med',
        dose: '1',
        frequency: '12h',
        startDate: date,
        status: 'active',
      }),
    ).rejects.toThrow('Debes iniciar sesión');
    await expect(service.createConsultation('pet-1', { date, reason: 'Control' })).rejects.toThrow(
      'Debes iniciar sesión',
    );
  });

  it('rejects invalid petId or recordId when authenticated', async () => {
    userSignal.set({ uid: 'uid-1', email: 'ana@petcare.test', displayName: 'Ana', photoUrl: null });
    const service = TestBed.inject(HealthService);
    const date = new Date('2026-11-01T12:00:00Z');

    await expect(service.createVaccine('  ', { name: 'Rabia', appliedOn: date })).rejects.toThrow(
      HealthValidationError,
    );
    await expect(
      service.updateVaccine('pet-1', 'bad/id', { name: 'Rabia', appliedOn: date }),
    ).rejects.toThrow(HealthValidationError);
    await expect(service.deleteTreatment('pet-1', '')).rejects.toThrow(HealthValidationError);
    await expect(service.deleteConsultation('pet/1', 'c-1')).rejects.toThrow(HealthValidationError);
  });
});
