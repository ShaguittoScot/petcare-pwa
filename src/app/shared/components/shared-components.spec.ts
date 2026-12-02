import { DIALOG_DATA, Dialog, DialogModule, DialogRef } from '@angular/cdk/dialog';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { vi } from 'vitest';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
  EmptyStateComponent,
  PageHeaderComponent,
  StatusBadgeComponent,
  StatusTone,
} from './index';

describe('Shared UI Components (Etapa 2 y 4B)', () => {
  it('StatusBadgeComponent renders label and all semantic tone classes', () => {
    const tones: StatusTone[] = ['success', 'warning', 'danger', 'info', 'neutral'];
    const fixture = TestBed.createComponent(StatusBadgeComponent);
    fixture.componentRef.setInput('label', 'Estado');

    for (const tone of tones) {
      fixture.componentRef.setInput('tone', tone);
      fixture.detectChanges();
      const badge = fixture.nativeElement.querySelector('span') as HTMLElement;
      expect(badge.textContent?.trim()).toBe('Estado');
      if (tone === 'neutral') {
        expect(badge.className).toContain('bg-surface-subtle');
      } else {
        expect(badge.className).toContain(`bg-${tone}-bg`);
      }
    }
  });

  it('PageHeaderComponent renders h1 title and hides subtitle when omitted', () => {
    const fixture = TestBed.createComponent(PageHeaderComponent);
    fixture.componentRef.setInput('title', 'Mis Mascotas');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent?.trim()).toBe('Mis Mascotas');
    expect(compiled.querySelector('p')).toBeNull();

    fixture.componentRef.setInput('subtitle', 'Gestiona su salud y rutinas');
    fixture.detectChanges();
    expect(compiled.querySelector('p')?.textContent?.trim()).toBe('Gestiona su salud y rutinas');
  });

  it('EmptyStateComponent renders accessible status region and SVG icon without emojis', () => {
    const fixture = TestBed.createComponent(EmptyStateComponent);
    fixture.componentRef.setInput('title', 'Sin registros');
    fixture.detectChanges();

    const section = fixture.nativeElement.querySelector('section') as HTMLElement;
    expect(section.getAttribute('role')).toBe('status');
    expect(section.getAttribute('aria-live')).toBe('polite');
    expect(section.querySelector('p')).toBeNull();
    expect(section.querySelector('svg')).toBeTruthy();

    fixture.componentRef.setInput('description', 'Agrega tu primer elemento.');
    fixture.detectChanges();
    expect(section.querySelector('p')?.textContent?.trim()).toBe('Agrega tu primer elemento.');
  });

  it('ConfirmDialogComponent enforces ARIA alertdialog attributes and button types', async () => {
    const closeSpy = vi.fn();
    const dialogData: ConfirmDialogData = {
      title: '¿Eliminar registro?',
      message: 'Esta acción no se puede deshacer.',
      confirmLabel: 'Eliminar',
      cancelLabel: 'Volver',
      tone: 'danger',
    };

    await TestBed.configureTestingModule({
      imports: [ConfirmDialogComponent],
      providers: [
        { provide: DialogRef, useValue: { close: closeSpy } },
        { provide: DIALOG_DATA, useValue: dialogData },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(ConfirmDialogComponent);
    fixture.detectChanges();

    const dialogEl = fixture.nativeElement.querySelector('[role="alertdialog"]') as HTMLElement;
    expect(dialogEl).toBeTruthy();
    expect(dialogEl.getAttribute('aria-modal')).toBe('true');
    expect(dialogEl.getAttribute('aria-labelledby')).toBe('pc-confirm-title');
    expect(dialogEl.getAttribute('aria-describedby')).toBe('pc-confirm-message');
    expect(dialogEl.querySelector('#pc-confirm-title')?.textContent?.trim()).toBe(
      '¿Eliminar registro?',
    );
    expect(dialogEl.querySelector('#pc-confirm-message')?.textContent?.trim()).toBe(
      'Esta acción no se puede deshacer.',
    );

    const buttons = fixture.nativeElement.querySelectorAll(
      'button',
    ) as NodeListOf<HTMLButtonElement>;
    expect(buttons[0].type).toBe('button');
    expect(buttons[1].type).toBe('button');
    expect(buttons[1].className).toContain('pc-btn-danger');

    buttons[0].click();
    expect(closeSpy).toHaveBeenCalledWith(false);

    buttons[1].click();
    expect(closeSpy).toHaveBeenCalledWith(true);
  });

  it('ConfirmDialogComponent uses default labels and primary tone when optional fields are omitted', async () => {
    const closeSpy = vi.fn();

    await TestBed.configureTestingModule({
      imports: [ConfirmDialogComponent],
      providers: [
        { provide: DialogRef, useValue: { close: closeSpy } },
        {
          provide: DIALOG_DATA,
          useValue: { title: 'Confirmar acción', message: '¿Deseas continuar?' },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(ConfirmDialogComponent);
    fixture.detectChanges();

    const buttons = fixture.nativeElement.querySelectorAll(
      'button',
    ) as NodeListOf<HTMLButtonElement>;
    expect(buttons[0].textContent?.trim()).toBe('Cancelar');
    expect(buttons[1].textContent?.trim()).toBe('Confirmar');
    expect(buttons[1].className).toContain('pc-btn-primary');
  });

  it('ConfirmDialogComponent opens, confirms, cancels, and closes on Escape via real CDK Dialog service', async () => {
    await TestBed.configureTestingModule({
      imports: [DialogModule, ConfirmDialogComponent],
    }).compileComponents();

    const dialog = TestBed.inject(Dialog);

    const confirmRef = dialog.open<boolean>(ConfirmDialogComponent, {
      data: { title: 'Confirmar', message: '¿Guardar cambios?' } satisfies ConfirmDialogData,
    });
    const confirmClosed = firstValueFrom(confirmRef.closed);
    const confirmEl = confirmRef.overlayRef.overlayElement;
    expect(confirmEl.querySelector('[role="alertdialog"]')).toBeTruthy();

    const confirmButtons = confirmEl.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;
    confirmButtons[1].click();
    expect(await confirmClosed).toBe(true);

    const cancelRef = dialog.open<boolean>(ConfirmDialogComponent, {
      data: { title: 'Cancelar', message: '¿Descartar cambios?' } satisfies ConfirmDialogData,
    });
    const cancelClosed = firstValueFrom(cancelRef.closed);
    const cancelButtons = cancelRef.overlayRef.overlayElement.querySelectorAll(
      'button',
    ) as NodeListOf<HTMLButtonElement>;
    cancelButtons[0].click();
    expect(await cancelClosed).toBe(false);

    const escRef = dialog.open<boolean>(ConfirmDialogComponent, {
      data: { title: 'Escape', message: 'Cerrar con teclado' } satisfies ConfirmDialogData,
    });
    const escClosed = firstValueFrom(escRef.closed);
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true }),
    );
    expect(await escClosed).toBeUndefined();

    dialog.closeAll();
  });
});
