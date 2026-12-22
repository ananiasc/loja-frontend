import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { environment } from '../../environments/environment';
import { BaseService } from '../base/base.service';
import { InstitucionalService } from './institucional.service';

describe('InstitucionalService', () => {
  const get = vi.fn();
  let service: InstitucionalService;

  beforeEach(() => {
    get.mockReset();
    TestBed.configureTestingModule({
      providers: [{ provide: BaseService, useValue: { get } }],
    });
    service = TestBed.inject(InstitucionalService);
  });

  it('busca estatísticas e marcas', () => {
    const corpo = { estatisticas: [], marcas: [{ nome: 'Zara', slug: 'zara', logo: null }] };
    const proximo = vi.fn();
    get.mockReturnValue(of(corpo));
    service.buscar().subscribe(proximo);
    expect(get).toHaveBeenCalledExactlyOnceWith(`${environment.baseUrl}/api/institucional`);
    expect(proximo).toHaveBeenCalledExactlyOnceWith(corpo);
  });
});
