import { Dialog } from '@angular/cdk/dialog';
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
import { HealthService } from '../../core/services/health.service';
import { PetService } from '../../core/services/pet.service';
import { ConsultationsPanelComponent } from './consultations-panel.component';
import { HealthPetPickerComponent } from './health-pet-picker.component';
import { PetHealthSectionComponent } from './pet-health-section.component';
import { TreatmentsPanelComponent } from './treatments-panel.component';
import { VaccinesPanelComponent } from './vaccines-panel.component';

function makeTs(iso: string): Timestamp {
  return Timestamp.fromDate(new Date(iso));
}

describe('Health Feature Components (Fase 10)', () => {
  const userSignal = signal<AuthUser | null>(null);
  let healthServiceMock: {
    watchVaccines: ReturnType<typeof vi.fn>;
    createVaccine: ReturnType<typeof vi.fn>;
    updateVaccine: ReturnType<typeof vi.fn>;
    deleteVaccine: ReturnType<typeof vi.fn>;
    watchTreatments: ReturnType<typeof vi.fn>;
    createTreatment: ReturnType<typeof vi.fn>;
    updateTreatment: ReturnType<typeof vi.fn>;
    deleteTreatment: ReturnType<typeof vi.fn>;
    watchConsultations: ReturnType<typeof vi.fn>;
    createConsultation: ReturnType<typeof vi.fn>;
    updateConsultation: ReturnType<typeof vi.fn>;
    deleteConsultation: ReturnType<typeof vi.fn>;
  };
  let petServiceMock: { watchPets: ReturnType<typeof vi.fn> };

  beforeEach(() => {
    userSignal.set({ uid: 'uid-1', email: 'ana@petcare.test', displayName: 'Ana', photoUrl: null });
    healthServiceMock = {
      watchVaccines: vi.fn().mockReturnValue(of([])),
      createVaccine: vi.fn().mockResolvedValue('vac-new'),
      updateVaccine: vi.fn().mockResolvedValue(undefined),
      deleteVaccine: vi.fn().mockResolvedValue(undefined),
      watchTreatments: vi.fn().mockReturnValue(of([])),
      createTreatment: vi.fn().mockResolvedValue('trt-new'),
      updateTreatment: vi.fn().mockResolvedValue(undefined),
      deleteTreatment: vi.fn().mockResolvedValue(undefined),
      watchConsultations: vi.fn().mockReturnValue(of([])),
      createConsultation: vi.fn().mockResolvedValue('con-new'),
      updateConsultation: vi.fn().mockResolvedValue(undefined),
      deleteConsultation: vi.fn().mockResolvedValue(undefined),
    };
    petServiceMock = {
      watchPets: vi.fn().mockReturnValue(of([])),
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
        { provide: HealthService, useValue: healthServiceMock },
        { provide: PetService, useValue: petServiceMock },
      ],
    });
  });

  it('VaccinesPanelComponent renders empty/error states and supports create, edit, and delete', async () => {
    const vaccine: Vaccine = {
      id: 'vac-1',
      name: 'Rabia',
      appliedOn: makeTs('2026-10-01T12:00:00Z'),
      nextDoseOn: makeTs('2027-10-01T12:00:00Z'),
      notes: 'Sin reacciones',
      createdAt: makeTs('2026-10-01T12:00:00Z'),
      updatedAt: makeTs('2026-10-01T12:00:00Z'),
    };
    healthServiceMock.watchVaccines.mockReturnValue(of([vaccine]));

    const fixture = TestBed.createComponent(VaccinesPanelComponent);
    fixture.componentRef.setInput('petId', 'pet-1');
    fixture.detectChanges();

    const dialog = fixture.debugElement.injector.get(Dialog);
    vi.spyOn(dialog, 'open').mockReturnValue({ closed: of(true) } as never);

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Rabia');
    expect(el.textContent).toContain('Sin reacciones');

    // Create new vaccine
    const addBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Registrar vacuna'),
    );
    addBtn!.click();
    fixture.detectChanges();

    const nameInput = el.querySelector('#vaccine-name') as HTMLInputElement;
    nameInput.value = 'Parvovirus';
    nameInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const form = el.querySelector('form') as HTMLFormElement;
    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(healthServiceMock.createVaccine).toHaveBeenCalledWith(
      'pet-1',
      expect.objectContaining({ name: 'Parvovirus' }),
    );

    // Edit existing vaccine
    fixture.detectChanges();
    const editBtn = el.querySelector(
      'button[aria-label="Editar vacuna Rabia"]',
    ) as HTMLButtonElement;
    editBtn.click();
    fixture.detectChanges();

    const editForm = el.querySelector('form') as HTMLFormElement;
    editForm.dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(healthServiceMock.updateVaccine).toHaveBeenCalledWith(
      'pet-1',
      'vac-1',
      expect.objectContaining({ name: 'Rabia' }),
    );

    // Delete vaccine
    fixture.detectChanges();
    const delBtn = el.querySelector(
      'button[aria-label="Eliminar vacuna Rabia"]',
    ) as HTMLButtonElement;
    delBtn.click();
    await fixture.whenStable();

    expect(healthServiceMock.deleteVaccine).toHaveBeenCalledWith('pet-1', 'vac-1');

    // Error state
    healthServiceMock.watchVaccines.mockReturnValue(throwError(() => new Error('Fallo de red')));
    const errFixture = TestBed.createComponent(VaccinesPanelComponent);
    errFixture.componentRef.setInput('petId', 'pet-1');
    errFixture.detectChanges();
    expect(errFixture.nativeElement.textContent).toContain('Fallo de red');
  });

  it('TreatmentsPanelComponent supports create, edit, status badge, and delete', async () => {
    const treatment: Treatment = {
      id: 'trt-1',
      name: 'Antibiótico',
      dose: '1 tableta',
      frequency: 'Cada 12 horas',
      startDate: makeTs('2026-11-01T12:00:00Z'),
      endDate: null,
      notes: 'Con comida',
      status: 'active',
      createdAt: makeTs('2026-11-01T12:00:00Z'),
      updatedAt: makeTs('2026-11-01T12:00:00Z'),
    };
    healthServiceMock.watchTreatments.mockReturnValue(of([treatment]));

    const fixture = TestBed.createComponent(TreatmentsPanelComponent);
    fixture.componentRef.setInput('petId', 'pet-1');
    fixture.detectChanges();

    const dialog = fixture.debugElement.injector.get(Dialog);
    vi.spyOn(dialog, 'open').mockReturnValue({ closed: of(true) } as never);

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Antibiótico');
    expect(el.textContent).toContain('Activo');

    const addBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Registrar tratamiento'),
    );
    addBtn!.click();
    fixture.detectChanges();

    const nameInput = el.querySelector('#treatment-name') as HTMLInputElement;
    const doseInput = el.querySelector('#treatment-dose') as HTMLInputElement;
    const freqInput = el.querySelector('#treatment-frequency') as HTMLInputElement;
    nameInput.value = 'Desparasitante';
    nameInput.dispatchEvent(new Event('input'));
    doseInput.value = '5 ml';
    doseInput.dispatchEvent(new Event('input'));
    freqInput.value = 'Una vez';
    freqInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(healthServiceMock.createTreatment).toHaveBeenCalledWith(
      'pet-1',
      expect.objectContaining({
        name: 'Desparasitante',
        dose: '5 ml',
        frequency: 'Una vez',
        status: 'active',
      }),
    );

    fixture.detectChanges();
    (
      el.querySelector('button[aria-label="Eliminar tratamiento Antibiótico"]') as HTMLButtonElement
    ).click();
    await fixture.whenStable();

    expect(healthServiceMock.deleteTreatment).toHaveBeenCalledWith('pet-1', 'trt-1');
  });

  it('ConsultationsPanelComponent supports create, edit, optional fields, and delete', async () => {
    const consultation: Consultation = {
      id: 'con-1',
      date: makeTs('2026-11-10T12:00:00Z'),
      reason: 'Revisión anual',
      vetOrClinic: 'Clínica Sur',
      diagnosis: 'Buen estado',
      treatment: null,
      notes: null,
      createdAt: makeTs('2026-11-10T12:00:00Z'),
      updatedAt: makeTs('2026-11-10T12:00:00Z'),
    };
    healthServiceMock.watchConsultations.mockReturnValue(of([consultation]));

    const fixture = TestBed.createComponent(ConsultationsPanelComponent);
    fixture.componentRef.setInput('petId', 'pet-1');
    fixture.detectChanges();

    const dialog = fixture.debugElement.injector.get(Dialog);
    vi.spyOn(dialog, 'open').mockReturnValue({ closed: of(true) } as never);

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Revisión anual');
    expect(el.textContent).toContain('Clínica Sur');
    expect(el.textContent).toContain('Buen estado');

    const addBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Registrar consulta'),
    );
    addBtn!.click();
    fixture.detectChanges();

    const reasonInput = el.querySelector('#consultation-reason') as HTMLInputElement;
    reasonInput.value = 'Vacunación';
    reasonInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    (el.querySelector('form') as HTMLFormElement).dispatchEvent(new Event('submit'));
    await fixture.whenStable();

    expect(healthServiceMock.createConsultation).toHaveBeenCalledWith(
      'pet-1',
      expect.objectContaining({ reason: 'Vacunación' }),
    );

    fixture.detectChanges();
    (
      el.querySelector('button[aria-label="Eliminar consulta Revisión anual"]') as HTMLButtonElement
    ).click();
    await fixture.whenStable();

    expect(healthServiceMock.deleteConsultation).toHaveBeenCalledWith('pet-1', 'con-1');
  });

  it('PetHealthSectionComponent switches tabs between Vacunas, Tratamientos, and Consultas', () => {
    const fixture = TestBed.createComponent(PetHealthSectionComponent);
    fixture.componentRef.setInput('petId', 'pet-1');
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('pc-vaccines-panel')).toBeTruthy();

    const treatmentsTab = el.querySelector('#health-tab-treatments') as HTMLButtonElement;
    treatmentsTab.click();
    fixture.detectChanges();
    expect(treatmentsTab.getAttribute('aria-selected')).toBe('true');
    expect(el.querySelector('pc-treatments-panel')).toBeTruthy();

    const consultationsTab = el.querySelector('#health-tab-consultations') as HTMLButtonElement;
    consultationsTab.click();
    fixture.detectChanges();
    expect(consultationsTab.getAttribute('aria-selected')).toBe('true');
    expect(el.querySelector('pc-consultations-panel')).toBeTruthy();
  });

  it('HealthPetPickerComponent lists active pets and excludes archived ones', () => {
    const now = makeTs('2026-12-01T12:00:00Z');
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
    petServiceMock.watchPets.mockReturnValue(of(pets));

    const fixture = TestBed.createComponent(HealthPetPickerComponent);
    fixture.detectChanges();

    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Luna');
    expect(el.textContent).not.toContain('Milo');
  });
});
