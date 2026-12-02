import { Injectable, computed, signal } from '@angular/core';
import { PETCARE_ES_DICTIONARY, PetCareDictionary, SupportedLocale } from './es.dictionary';

const DICTIONARIES: Record<SupportedLocale, PetCareDictionary> = {
  es: PETCARE_ES_DICTIONARY,
};

@Injectable({ providedIn: 'root' })
export class LocaleService {
  readonly locale = signal<SupportedLocale>('es');
  readonly t = computed(() => DICTIONARIES[this.locale()]);
}
