import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { environment } from '../../environments/environment';
import { BaseService } from '../base/base.service';
import { EstiloService } from './estilo.service';

describe('EstiloService', () => {
  const get = vi.fn();
  let service: EstiloService;

  beforeEach(() => {
    get.mockReset();
    TestBed.configureTestingModule({
      providers: [{ provide: BaseService, useValue: { get } }],
    });
    service = TestBed.inject(EstiloService);
  });

  it('busca os estilos', () => {
    const corpo = [{ nome: 'Casual', slug: 'casual', imagemUrl: null }];
    const proximo = vi.fn();
    get.mockReturnValue(of(corpo));
    service.listar().subscribe(proximo);
    expect(get).toHaveBeenCalledExactlyOnceWith(`${environment.baseUrl}/api/estilos`);
    expect(proximo).toHaveBeenCalledExactlyOnceWith(corpo);
  });
});
