import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { environment } from '../../environments/environment';
import { BaseService } from '../base/base.service';
import { AvaliacaoService } from './avaliacao.service';

describe('AvaliacaoService', () => {
  const get = vi.fn();
  let service: AvaliacaoService;

  beforeEach(() => {
    get.mockReset();
    TestBed.configureTestingModule({
      providers: [{ provide: BaseService, useValue: { get } }],
    });
    service = TestBed.inject(AvaliacaoService);
  });

  it('busca as avaliações', () => {
    const corpo = [{ id: 1, autor: 'Ana', nota: 5, verificado: true, texto: 'Great' }];
    const proximo = vi.fn();
    get.mockReturnValue(of(corpo));
    service.listar().subscribe(proximo);
    expect(get).toHaveBeenCalledExactlyOnceWith(`${environment.baseUrl}/api/avaliacoes`);
    expect(proximo).toHaveBeenCalledExactlyOnceWith(corpo);
  });
});
