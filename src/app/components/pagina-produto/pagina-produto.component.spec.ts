import { HttpErrorResponse } from '@angular/common/http';
import { RESPONSE_INIT } from '@angular/core';
import { DeferBlockBehavior, TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Subject, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { ProdutoDetalheDto } from '../../interfaces/produto/produto-detalhe.dto';
import { TipoProduto } from '../../interfaces/produto/tipo-produto.enum';
import { VariacaoDto } from '../../interfaces/produto/variacao.dto';
import { ProdutoService } from '../../services/produto/produto.service';
import { PaginaProdutoComponent } from './pagina-produto.component';

const variacao = (id: number, cor: string, preco: number): VariacaoDto => ({
  id,
  cor,
  corHex: '#000000',
  tamanho: 'M',
  preco,
  precoOriginal: null,
  percentualDesconto: null,
  disponivel: true,
  imagens: [`${cor}-frente.avif`, `${cor}-costas.avif`],
});

const produto = (slug: string, nome: string): ProdutoDetalheDto => ({
  id: 9,
  slug,
  nome,
  descricao: 'Algodão macio.',
  detalhes: null,
  tipo: TipoProduto.VARIACAO,
  nota: 4.5,
  totalAvaliacoes: 6,
  categoria: { id: 1, nome: 'Camisetas', slug: 'camisetas' },
  preco: 260,
  precoOriginal: null,
  percentualDesconto: null,
  disponivel: true,
  imagens: ['verde-frente.avif', 'verde-costas.avif'],
  variacoes: [variacao(1, 'verde', 260), variacao(2, 'azul', 199)],
});

describe('PaginaProdutoComponent', () => {
  let harness: RouterTestingHarness;
  let resposta: Subject<ProdutoDetalheDto>;
  let respostaInicial: { status?: number };
  const buscar = vi.fn();

  const elemento = (): HTMLElement => harness.routeNativeElement!;
  const abrir = async (slug: string) => {
    await harness.navigateByUrl(`/produto/${slug}`, PaginaProdutoComponent);
  };
  const responder = async (corpo: ProdutoDetalheDto) => {
    resposta.next(corpo);
    resposta.complete();
    await harness.fixture.whenStable();
  };
  const falhar = async (status: number) => {
    resposta.error(new HttpErrorResponse({ status }));
    await harness.fixture.whenStable();
  };
  const texto = (seletor: string) => elemento().querySelector(seletor)?.textContent?.trim();

  beforeEach(async () => {
    resposta = new Subject();
    respostaInicial = {};
    buscar.mockReset().mockImplementation(() => resposta);
    TestBed.configureTestingModule({
      deferBlockBehavior: DeferBlockBehavior.Manual,
      providers: [
        provideRouter([{ path: 'produto/:slug', component: PaginaProdutoComponent }]),
        {
          provide: ProdutoService,
          useValue: {
            buscar,
            listarAvaliacoes: () =>
              of({ content: [], page: { size: 6, number: 0, totalElements: 0, totalPages: 0 } }),
            listarRelacionados: () => of([]),
          },
        },
        { provide: RESPONSE_INIT, useValue: respostaInicial },
      ],
    });
    harness = await RouterTestingHarness.create();
    await abrir('camiseta');
  });

  it('busca o produto do endereço e mostra o carregando', () => {
    expect(buscar).toHaveBeenCalledExactlyOnceWith('camiseta');
    expect(elemento().querySelector('[role="status"]')!.textContent).toContain(
      'Carregando o produto',
    );
  });

  it('mostra trilha, galeria, compra e abas, com o nome no título da aba', async () => {
    await responder(produto('camiseta', 'Camiseta estampada'));
    const trilha = Array.from(elemento().querySelectorAll('.trilha li')).map((li) =>
      li.textContent!.trim(),
    );
    expect(trilha).toEqual(['Início', 'Loja', 'Camisetas']);
    const links = Array.from(elemento().querySelectorAll('.trilha a'));
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/',
      '/loja',
      '/loja?categoria=camisetas',
    ]);
    expect(texto('h1')).toBe('Camiseta estampada');
    expect(elemento().querySelector('app-abas-produto')).not.toBeNull();
    expect(elemento().querySelector('app-reserva-secao h2')!.textContent).toBe(
      'Você também pode gostar',
    );
    expect(TestBed.inject(Title).getTitle()).toBe('Camiseta estampada | Loja');
    expect(respostaInicial.status).toBeUndefined();
  });

  it('trocar a cor troca preço e fotos da galeria', async () => {
    await responder(produto('camiseta', 'Camiseta estampada'));
    const foto = () => elemento().querySelector('app-galeria-produto .principal img')!;
    expect(foto().getAttribute('src')).toBe(`${environment.baseUrl}/imagens/verde-frente.avif`);
    elemento().querySelectorAll<HTMLButtonElement>('.cores button')[1].click();
    await harness.fixture.whenStable();
    expect(texto('.precos')).toBe('R$ 199');
    expect(foto().getAttribute('src')).toBe(`${environment.baseUrl}/imagens/azul-frente.avif`);
  });

  it('slug inexistente mostra a página não encontrada e responde 404 no servidor', async () => {
    await falhar(404);
    expect(texto('h1')).toBe('Página não encontrada');
    expect(elemento().querySelector('a')!.getAttribute('href')).toBe('/');
    expect(elemento().textContent).not.toContain('404');
    expect(respostaInicial.status).toBe(404);
    expect(TestBed.inject(Title).getTitle()).toBe('Página não encontrada');
  });

  it('outro erro pede para tentar de novo, sem 404', async () => {
    await falhar(500);
    expect(respostaInicial.status).toBeUndefined();
    resposta = new Subject();
    elemento().querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
    await harness.fixture.whenStable();
    expect(buscar).toHaveBeenCalledTimes(2);
    await responder(produto('camiseta', 'Camiseta estampada'));
    expect(texto('h1')).toBe('Camiseta estampada');
  });

  it('ir para outro produto na mesma página carrega o novo slug', async () => {
    await responder(produto('camiseta', 'Camiseta estampada'));
    resposta = new Subject();
    await abrir('polo');
    expect(buscar).toHaveBeenLastCalledWith('polo');
    expect(elemento().querySelector('h1')).toBeNull();
    await responder(produto('polo', 'Polo listrada'));
    expect(texto('h1')).toBe('Polo listrada');
  });
});
