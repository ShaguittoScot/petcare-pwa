import { TestBed } from '@angular/core/testing';
import { PETCARE_ES_DICTIONARY } from './es.dictionary';
import { LocaleService } from './locale.service';

describe('LocaleService', () => {
  it('defaults to Spanish locale and exposes full dictionary via signal', () => {
    const service = TestBed.inject(LocaleService);

    expect(service.locale()).toBe('es');
    expect(service.t()).toBe(PETCARE_ES_DICTIONARY);
    expect(service.t().app.name).toBe('PetCare');
    expect(service.t().pages.notFound.title).toBe('Página no encontrada');
  });

  it('provides non-empty labels for all navigation and page keys', () => {
    const service = TestBed.inject(LocaleService);
    const dict = service.t();

    for (const value of Object.values(dict.nav)) {
      expect(value.trim().length).toBeGreaterThan(0);
    }

    for (const page of Object.values(dict.pages)) {
      expect(page.title.trim().length).toBeGreaterThan(0);
      expect(page.subtitle.trim().length).toBeGreaterThan(0);
    }
  });
});
