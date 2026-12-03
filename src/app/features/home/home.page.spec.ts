import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Timestamp } from '@angular/fire/firestore';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { AuthService, AuthUser } from '../../core/auth/auth.service';
import { Consultation, Treatment, Vaccine } from '../../core/models/health.model';
import { Pet } from '../../core/models/pet.model';
import { ReminderItem } from '../../core/models/reminder.model';
import { HealthService } from '../../core/services/health.service';
import { PetService } from '../../core/services/pet.service';
import { RemindersService } from '../../core/services/reminders.service';
import { HomePageComponent } from './home.page';

function makeTs(iso: string): Timestamp {
  return Timestamp.fromDate(new Date(iso));
}

describe('HomePageComponent (Fase 12)', () => {
  const userSignal = signal<AuthUser | null>(null);
  let petServiceMock: { watchPets: ReturnType<typeof vi.fn> };
  let healthServiceMock: {
    watchVaccines: ReturnType<typeof vi.fn>;
    watchTreatments: ReturnType<typeof vi.fn>;
    watchConsultations: ReturnType<typeof vi.fn>;
  };
  let remindersServiceMock: { watchReminders: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    userSignal.set({ uid: 'uid-1', email: 'ana@petcare.test', displayName: 'Ana', photoUrl: null });
    petServiceMock = { watchPets: vi.fn().mockReturnValue(of([])) };
    healthServiceMock = {
      watchVaccines: vi.fn().mockReturnValue(of([])),
      watchTreatments: vi.fn().mockReturnValue(of([])),
      watchConsultations: vi.fn().mockReturnValue(of([])),
    };
    remindersServiceMock = { watchReminders: vi.fn().mockReturnValue(of([])) };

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
        { provide: HealthService, useValue: healthServiceMock },
        { provide: RemindersService, useValue: remindersServiceMock },
      ],
    });
  });

  it('shows login prompt when unauthenticated', () => {
    userSignal.set(null);
    const fixture = TestBed.createComponent(HomePageComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Bienvenido a PetCare');
    expect(fixture.nativeElement.textContent).toContain('Ir a iniciar sesión');
  });

  it('shows welcome state with quick actions when there are no active pets', () => {
    const fixture = TestBed.createComponent(HomePageComponent);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Comienza registrando a tu primera mascota');
    expect(text).toContain('Registrar mascota');
    expect(text).toContain('Recordatorios');
  });

  it('renders active pets, upcoming and overdue reminders, active treatments, and recent health activity', () => {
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

    const past = new Date(Date.now() - 2 * 86_400_000);
    const future = new Date(Date.now() + 4 * 86_400_000);
    const reminders: ReminderItem[] = [
      {
        id: 'rem:1',
        petId: 'p1',
        petName: 'Luna',
        type: 'consultation',
        description: 'Control anual',
        dueAt: future,
        status: 'pending',
        completedAt: null,
        source: 'reminder',
        sourceId: '1',
        canDelete: true,
      },
      {
        id: 'vac:p1:v1',
        petId: 'p1',
        petName: 'Luna',
        type: 'vaccine',
        description: 'Próxima dosis: Rabia',
        dueAt: past,
        status: 'pending',
        completedAt: null,
        source: 'vaccine',
        sourceId: 'v1',
        canDelete: false,
      },
    ];

    const vaccines: Vaccine[] = [
      {
        id: 'v1',
        name: 'Rabia',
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
        startDate: makeTs('2026-11-28T12:00:00Z'),
        endDate: null,
        notes: null,
        status: 'active',
        createdAt: now,
        updatedAt: now,
      },
    ];
    const consultations: Consultation[] = [
      {
        id: 'c1',
        date: makeTs('2026-11-30T12:00:00Z'),
        reason: 'Revisión dental',
        vetOrClinic: null,
        diagnosis: null,
        treatment: null,
        notes: null,
        createdAt: now,
        updatedAt: now,
      },
    ];

    petServiceMock.watchPets.mockReturnValue(of(pets));
    remindersServiceMock.watchReminders.mockReturnValue(of(reminders));
    healthServiceMock.watchVaccines.mockReturnValue(of(vaccines));
    healthServiceMock.watchTreatments.mockReturnValue(of(treatments));
    healthServiceMock.watchConsultations.mockReturnValue(of(consultations));

    const fixture = TestBed.createComponent(HomePageComponent);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Luna');
    expect(text).not.toContain('Milo');
    expect(text).toContain('Control anual');
    expect(text).toContain('Próxima dosis: Rabia');
    expect(text).toContain('1 vencido(s)');
    expect(text).toContain('Atrasado');
    expect(text).toContain('Antibiótico');
    expect(text).toContain('Revisión dental');
  });

  it('displays error message when loading fails', () => {
    petServiceMock.watchPets.mockReturnValue(throwError(() => new Error('Sin conexión')));
    const fixture = TestBed.createComponent(HomePageComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Sin conexión');
  });
});
