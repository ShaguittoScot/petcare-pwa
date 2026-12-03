import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { TreatmentStatus } from '../../core/models/health.model';

export const TREATMENT_STATUS_LABELS: Record<TreatmentStatus, string> = {
  active: 'Activo',
  finished: 'Finalizado',
};

/** Convierte una fecha a `YYYY-MM-DD` en hora local para `<input type="date">`. */
export function toDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Convierte `YYYY-MM-DD` a Date a mediodía local para evitar corrimientos de día
 * por zona horaria. Devuelve null si el valor está vacío o es inválido.
 */
export function parseDateInput(value: string | null | undefined): Date | null {
  const trimmed = value?.trim() ?? '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return null;
  }
  const [y, m, d] = trimmed.split('-').map(Number);
  const date = new Date(y, m - 1, d, 12, 0, 0, 0);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Valida que la fecha no sea posterior a hoy. */
export const notFutureDateValidator: ValidatorFn = (control: AbstractControl) => {
  const value = control.value as string;
  if (!value) {
    return null;
  }
  return value > toDateInputValue(new Date()) ? { futureDate: true } : null;
};

/**
 * Valida el orden entre dos campos de fecha del mismo grupo.
 * `strict = true` exige que `later` sea posterior; si no, permite el mismo día.
 */
export function dateOrderValidator(earlier: string, later: string, strict: boolean): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const a = group.get(earlier)?.value as string | undefined;
    const b = group.get(later)?.value as string | undefined;
    if (!a || !b) {
      return null;
    }
    const invalid = strict ? b <= a : b < a;
    return invalid ? { dateOrder: true } : null;
  };
}

export function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}
