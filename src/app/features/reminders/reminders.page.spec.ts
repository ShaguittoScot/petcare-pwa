import { Dialog } from '@angular/cdk/dialog';
import { computed, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Timestamp } from '@angular/fire/firestore';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';
import { AuthService, AuthUser } from '../../core/auth/auth.service';
import { Pet } from '../../core/models/pet.model';
import { ReminderItem } from '../../core/models/reminder.model';
import { PetService } from '../../core/services/pet.service';
import { RemindersService } from '../../core/services/reminders.service';
import { RemindersPageComponent } from './reminders.page';

function makePet(id = 'p1', name = 'Luna'): Pet {
  const now = Timestamp.fromDate(new Date('2026-12-01T10:00:00Z'));
  return {
    id,
    name,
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
  };
}

describe('RemindersPageComponent (Fase 11)', () => {
  const userSignal = signal<AuthUser | null>(null);
  let remindersServiceMock: {
    watchReminders: ReturnType<typeof vi.fn>;
    createReminder: ReturnType<typeof vi.fn>;
    markAsCompleted: ReturnType<typeof vi.fn>;
    deleteReminder: ReturnType<typeof vi.fn>;
  };
  let petServiceMock: { watchPets: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    userSignal.set({ uid: 'uid-1', email: 'ana@petcare.test', displayName: 'Ana', photoUrl: null });
    remindersServiceMock = {
      watchReminders: vi.fn().mockReturnValue(of([])),
      createReminder: vi.fn().mockResolvedValue('rem-new'),
      markAsCompleted: vi.fn().mockResolvedValue(undefined),
      deleteReminder: vi.fn().mockResolvedValue(undefined),
    };
    petServiceMock = {
      watchPets: vi.fn().mockReturnValue(of([makePet('p1', 'Luna')])),
    };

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
        { provide: RemindersService, useValue: remindersServiceMock },
        { provide: PetService, useValue: petServiceMock },
      ],
    });
  });

  it('shows login prompt when unauthenticated', () => {
    userSignal.set(null);
    const fixture = TestBed.createComponent(RemindersPageComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain(
      'Inicia sesión para consultar tus recordatorios',
    );
  });

  it('filters upcoming, pending (with overdue badge), and completed reminders and handles actions', async () => {
    const future = new Date(Date.now() + 5 * 86_400_000);
    const past = new Date(Date.now() - 3 * 86_400_000);
    const items: ReminderItem[] = [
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
      {
        id: 'trt:p1:t1',
        petId: 'p1',
        petName: 'Luna',
        type: 'treatment',
        description: 'Antibiótico (1 tableta)',
        dueAt: past,
        status: 'completed',
        completedAt: past,
        source: 'treatment',
        sourceId: 't1',
        canDelete: false,
      },
    ];

    remindersServiceMock.watchReminders.mockReturnValue(of(items));

    const fixture = TestBed.createComponent(RemindersPageComponent);
    fixture.detectChanges();

    const dialog = fixture.debugElement.injector.get(Dialog);
    vi.spyOn(dialog, 'open').mockReturnValue({ closed: of(true) } as never);

    const el = fixture.nativeElement as HTMLElement;
    // Upcoming tab shows only future pending
    expect(el.textContent).toContain('Control anual');
    expect(el.textContent).not.toContain('Próxima dosis: Rabia');

    // Complete upcoming item
    const completeBtn = el.querySelector(
      'button[aria-label="Completar recordatorio Control anual"]',
    ) as HTMLButtonElement;
    completeBtn.click();
    await fixture.whenStable();
    expect(remindersServiceMock.markAsCompleted).toHaveBeenCalledWith(items[0]);

    // Delete persisted item
    const deleteBtn = el.querySelector(
      'button[aria-label="Eliminar recordatorio Control anual"]',
    ) as HTMLButtonElement;
    deleteBtn.click();
    await fixture.whenStable();
    expect(remindersServiceMock.deleteReminder).toHaveBeenCalledWith(items[0]);

    // Switch to Pendientes tab -> shows overdue badge
    (el.querySelector('#reminders-tab-pending') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.textContent).toContain('Próxima dosis: Rabia');
    expect(el.textContent).toContain('Atrasado');

    // Switch to Completados tab -> shows completed treatment
    (el.querySelector('#reminders-tab-completed') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(el.textContent).toContain('Antibiótico (1 tableta)');
    expect(el.textContent).toContain('Completado');
  });

  it('creates a new reminder from the inline form and displays load errors', async () => {
    const fixture = TestBed.createComponent(RemindersPageComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    const newBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Nuevo recordatorio'),
    );
    newBtn!.click();
    fixture.detectChanges();

    const descInput = el.querySelector('#reminder-description') as HTMLInputElement;
    descInput.value = 'Vacuna séxtuple';
    descInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(remindersServiceMock.createReminder).toHaveBeenCalledWith(
      expect.objectContaining({
        petId: 'p1',
        type: 'consultation',
        description: 'Vacuna séxtuple',
      }),
    );

    remindersServiceMock.watchReminders.mockReturnValue(
      throwError(() => new Error('Error cargando recordatorios')),
    );
    const errFixture = TestBed.createComponent(RemindersPageComponent);
    errFixture.detectChanges();
    expect(errFixture.nativeElement.textContent).toContain('Error cargando recordatorios');
  });
});
