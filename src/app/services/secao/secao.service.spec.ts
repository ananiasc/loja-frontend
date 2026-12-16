import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { environment } from '../../environments/environment';
import { BaseService } from '../base/base.service';
import { SecaoService } from './secao.service';

describe('SecaoService', () => {
  const get = vi.fn();
  let service: SecaoService;

  beforeEach(() => {
    get.mockReset();
    TestBed.configureTestingModule({
      providers: [{ provide: BaseService, useValue: { get } }],
    });
    service = TestBed.inject(SecaoService);
  });

  it('busca as seções', () => {
    const corpo = [{ slug: 'new-arrivals', titulo: 'New Arrivals', tipo: 'PRODUTOS' }];
    const proximo = vi.fn();
    get.mockReturnValue(of(corpo));
    service.listar().subscribe(proximo);
    expect(get).toHaveBeenCalledExactlyOnceWith(`${environment.baseUrl}/api/secoes`);
    expect(proximo).toHaveBeenCalledExactlyOnceWith(corpo);
  });

  it.each([
    ['new-arrivals', undefined, 'new-arrivals', 4],
    ['top-selling', 8, 'top-selling', 8],
    ['a/b c', undefined, 'a%2Fb%20c', 4],
  ])('busca os produtos da seção %s com limite %s', (slug, limit, codificado, limite) => {
    get.mockReturnValue(of([]));
    service.listarProdutos(slug, limit).subscribe();
    expect(get).toHaveBeenCalledExactlyOnceWith(
      `${environment.baseUrl}/api/secoes/${codificado}/produtos`,
      { limite },
    );
  });
});
