import { TestBed } from '@angular/core/testing';
import { PrecoPipe } from './preco.pipe';

describe('PrecoPipe', () => {
  it('formata em reais, com centavos só quando existem', () => {
    const pipe = TestBed.runInInjectionContext(() => new PrecoPipe());
    expect(pipe.transform(240)).toBe('R$ 240');
    expect(pipe.transform(79.9)).toBe('R$ 79,90');
    expect(pipe.transform(1260.5)).toBe('R$ 1.260,50');
  });
});
