import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { environment } from '../../environments/environment';
import { OrdemAvaliacao } from '../../interfaces/avaliacao/ordem-avaliacao.enum';
import { convertToParamMap } from '@angular/router';
import { lerFiltro } from '../../utils/filtro-url';
import { BaseService } from '../base/base.service';
import { ProdutoService } from './produto.service';

describe('ProdutoService', () => {
  const get = vi.fn();
  const base = `${environment.baseUrl}/api/produtos/slug`;
  let service: ProdutoService;

  beforeEach(() => {
    get.mockReset().mockReturnValue(of(null));
    TestBed.configureTestingModule({
      providers: [{ provide: BaseService, useValue: { get } }],
    });
    service = TestBed.inject(ProdutoService);
  });

  it('busca o produto pelo slug, codificado', () => {
    const corpo = { slug: 'camiseta' };
    const proximo = vi.fn();
    get.mockReturnValue(of(corpo));
    service.buscar('camiseta').subscribe(proximo);
    expect(get).toHaveBeenCalledExactlyOnceWith(`${base}/camiseta`);
    expect(proximo).toHaveBeenCalledExactlyOnceWith(corpo);
    service.buscar('a/b c').subscribe();
    expect(get).toHaveBeenLastCalledWith(`${base}/a%2Fb%20c`);
  });

  it('busca as avaliações com ordem, página e 6 por vez', () => {
    service.listarAvaliacoes('camiseta', OrdemAvaliacao.MAIOR_NOTA, 2).subscribe();
    expect(get).toHaveBeenCalledExactlyOnceWith(`${base}/camiseta/avaliacoes`, {
      ordem: 'MAIOR_NOTA',
      pagina: 2,
      tamanho: 6,
    });
  });

  it('busca os relacionados', () => {
    service.listarRelacionados('camiseta').subscribe();
    expect(get).toHaveBeenCalledExactlyOnceWith(`${base}/camiseta/relacionados`);
  });

  it('lista com os filtros, 9 por página, sem mandar os vazios', () => {
    const filtro = lerFiltro(convertToParamMap({ cor: ['Preto', 'Branco'], promocao: 'true' }));
    service.listar(filtro).subscribe();
    expect(get).toHaveBeenCalledExactlyOnceWith(`${environment.baseUrl}/api/produtos`, {
      cor: ['Preto', 'Branco'],
      promocao: true,
      ordem: 'MAIS_POPULARES',
      pagina: 0,
      porPagina: 9,
    });
  });

  it('busca as opções do painel de filtros', () => {
    service.buscarOpcoesFiltro().subscribe();
    expect(get).toHaveBeenCalledExactlyOnceWith(`${environment.baseUrl}/api/produtos/filtros`);
  });
});
