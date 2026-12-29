import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Observable, of, throwError } from 'rxjs';
import { PaginaDto } from '../../interfaces/pagina/pagina.dto';
import { FiltroProdutoDto } from '../../interfaces/produto/filtro-produto.dto';
import { OpcoesFiltroDto } from '../../interfaces/produto/opcoes-filtro.dto';
import { ProdutoDto } from '../../interfaces/produto/produto.dto';
import { ProdutoService } from '../../services/produto/produto.service';
import { PaginaListagemComponent } from './pagina-listagem.component';

const OPCOES: OpcoesFiltroDto = {
  categorias: [
    { nome: 'Camisetas', slug: 'camisetas' },
    { nome: 'Jeans', slug: 'jeans' },
  ],
  estilos: [{ nome: 'Casual', slug: 'casual' }],
  marcas: [{ nome: 'Zara', slug: 'zara' }],
  cores: [{ nome: 'Preto', hex: '#000000' }],
  tamanhos: ['M'],
  precoMinimo: 80,
  precoMaximo: 300,
};

const produto = (id: number): ProdutoDto => ({
  id,
  slug: `produto-${id}`,
  nome: `Produto ${id}`,
  descricao: null,
  preco: 120,
  precoOriginal: null,
  percentualDesconto: null,
  nota: 4.5,
  disponivel: true,
  imagem: null,
  categoria: { id: 1, nome: 'Camisetas', slug: 'camisetas' },
});

const paginaCom = (total: number, numero = 0): PaginaDto<ProdutoDto> => {
  const quantidade = Math.max(0, Math.min(9, total - numero * 9));
  return {
    content: Array.from({ length: quantidade }, (_, indice) => produto(numero * 9 + indice + 1)),
    page: { size: 9, number: numero, totalElements: total, totalPages: Math.ceil(total / 9) },
  };
};

describe('PaginaListagemComponent', () => {
  let harness: RouterTestingHarness;
  let total: number;
  const listar = vi.fn<(filtro: FiltroProdutoDto) => Observable<PaginaDto<ProdutoDto>>>();
  const buscarOpcoesFiltro = vi.fn<() => Observable<OpcoesFiltroDto>>();
  const showModal = vi.fn(function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  });
  const close = vi.fn(function (this: HTMLDialogElement) {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  });

  const elemento = (): HTMLElement => harness.routeNativeElement!;
  const abrir = async (url: string) => {
    await harness.navigateByUrl(url, PaginaListagemComponent);
    await harness.fixture.whenStable();
  };
  const clicar = async (seletor: string) => {
    elemento().querySelector<HTMLElement>(seletor)!.click();
    await harness.fixture.whenStable();
  };
  const texto = (seletor: string) =>
    elemento().querySelector(seletor)?.textContent?.replace(/\s+/g, ' ').trim();
  const url = () => TestBed.inject(Router).url;
  const ultimoFiltro = () => listar.mock.lastCall![0];

  beforeEach(async () => {
    total = 20;
    listar.mockReset().mockImplementation(({ pagina }) => of(paginaCom(total, pagina)));
    buscarOpcoesFiltro.mockReset().mockImplementation(() => of(OPCOES));
    showModal.mockClear();
    close.mockClear();
    Object.assign(HTMLDialogElement.prototype, { showModal, close });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'loja', component: PaginaListagemComponent }]),
        { provide: ProdutoService, useValue: { listar, buscarOpcoesFiltro } },
      ],
    });
    harness = await RouterTestingHarness.create();
  });

  it.each([
    ['/loja', 'Loja', 'Loja', ['Início', 'Loja']],
    ['/loja?promocao=true', 'Promoções', 'Promoções | Loja', ['Início', 'Loja']],
    ['/loja?ordem=MAIS_RECENTES', 'Novidades', 'Novidades | Loja', ['Início', 'Loja']],
    ['/loja?categoria=camisetas', 'Camisetas', 'Camisetas | Loja', ['Início', 'Loja', 'Camisetas']],
    ['/loja?estilo=casual', 'Casual', 'Casual | Loja', ['Início', 'Loja', 'Casual']],
    ['/loja?marca=zara', 'Zara', 'Zara | Loja', ['Início', 'Loja', 'Zara']],
    ['/loja?categoria=camisetas&categoria=jeans', 'Loja', 'Loja', ['Início', 'Loja']],
    ['/loja?categoria=camisetas&categoria=jeans&estilo=casual', 'Loja', 'Loja', ['Início', 'Loja']],
    ['/loja?estilo=nao-existe', 'Loja', 'Loja', ['Início', 'Loja']],
  ])('%s tem o título %s', async (endereco, titulo, aba, trilha) => {
    await abrir(endereco);
    expect(texto('h1')).toBe(titulo);
    expect(TestBed.inject(Title).getTitle()).toBe(aba);
    const itens = Array.from(elemento().querySelectorAll('.trilha li'));
    expect(itens.map((li) => li.textContent!.trim())).toEqual(trilha);
  });

  it('a URL vira filtro e aparece marcada no painel', async () => {
    await abrir('/loja?estilo=casual&cor=Preto&tamanho=M&precoMinimo=100&pagina=1');
    expect(ultimoFiltro()).toMatchObject({
      estilo: ['casual'],
      cor: ['Preto'],
      tamanho: ['M'],
      precoMinimo: 100,
      pagina: 1,
    });
    expect(elemento().querySelectorAll('app-painel-filtros [aria-pressed="true"]').length).toBe(2);
    expect(elemento().querySelectorAll('app-painel-filtros [aria-checked="true"]').length).toBe(1);
  });

  it('várias categorias repetem o parâmetro na URL', async () => {
    await abrir('/loja?categoria=camisetas');
    await clicar('app-lista-opcoes li:nth-child(2) button');
    await clicar('.aplicar');
    expect(url()).toBe('/loja?categoria=camisetas&categoria=jeans');
    expect(ultimoFiltro().categoria).toEqual(['camisetas', 'jeans']);
  });

  it('o filtro vira URL, mantém busca e ordem e volta à primeira página', async () => {
    await abrir('/loja?busca=polo&ordem=MENOR_PRECO&pagina=2');
    await clicar('.cores button');
    await clicar('.tamanhos button');
    expect(listar).toHaveBeenCalledTimes(1);
    await clicar('.aplicar');
    expect(url()).toBe('/loja?busca=polo&cor=Preto&tamanho=M&ordem=MENOR_PRECO');
    expect(ultimoFiltro()).toMatchObject({ busca: 'polo', cor: ['Preto'], pagina: 0 });
  });

  it('mostra o intervalo e pagina mantendo os filtros', async () => {
    await abrir('/loja?estilo=casual');
    expect(texto('.contagem')).toBe('Mostrando 1–9 de 20 produtos');
    await clicar('[rel="next"]');
    expect(url()).toBe('/loja?estilo=casual&pagina=1');
    expect(texto('.contagem')).toBe('Mostrando 10–18 de 20 produtos');
    await clicar('[aria-label="Página 3"]');
    expect(texto('.contagem')).toBe('Mostrando 19–20 de 20 produtos');
    expect(elemento().querySelectorAll('app-card-produto').length).toBe(2);
  });

  it('página além da última leva à última', async () => {
    await abrir('/loja?pagina=50');
    await harness.fixture.whenStable();
    expect(url()).toBe('/loja?pagina=2');
    expect(texto('.contagem')).toBe('Mostrando 19–20 de 20 produtos');
  });

  it('com uma página só não há paginação', async () => {
    total = 1;
    await abrir('/loja?busca=polo');
    expect(texto('.contagem')).toBe('Mostrando 1–1 de 1 produto para “polo”');
    expect(elemento().querySelector('app-paginacao')).toBeNull();
  });

  it('trocar a ordem muda a URL e volta à primeira página', async () => {
    await abrir('/loja?estilo=casual&pagina=1');
    const seletor = elemento().querySelector('select')!;
    expect(seletor.value).toBe('MAIS_POPULARES');
    seletor.value = 'MAIOR_PRECO';
    seletor.dispatchEvent(new Event('change'));
    await harness.fixture.whenStable();
    expect(url()).toBe('/loja?estilo=casual&ordem=MAIOR_PRECO');
    expect(ultimoFiltro()).toMatchObject({ ordem: 'MAIOR_PRECO', pagina: 0 });
  });

  it('lista vazia oferece limpar os filtros', async () => {
    total = 0;
    await abrir('/loja?busca=xyz&cor=Preto');
    expect(texto('.vazia p')).toBe('Nenhum produto encontrado para “xyz”');
    total = 20;
    await clicar('.limpar');
    expect(url()).toBe('/loja');
    expect(elemento().querySelectorAll('app-card-produto').length).toBe(9);
  });

  it('a gaveta abre, fecha no botão, no fundo e ao aplicar', async () => {
    await abrir('/loja');
    const gaveta = elemento().querySelector('dialog')!;
    expect(gaveta.getAttribute('role')).toBe('region');
    for (const fechar of ['[aria-label="Fechar filtros"]', 'dialog', '.aplicar']) {
      await clicar('[aria-label="Abrir filtros"]');
      expect(gaveta.open).toBe(true);
      expect(gaveta.hasAttribute('role')).toBe(false);
      await clicar(fechar);
      expect(gaveta.open).toBe(false);
    }
    expect(showModal).toHaveBeenCalledTimes(3);
    expect(close).toHaveBeenCalledTimes(3);
  });

  it('clicar dentro da gaveta não fecha', async () => {
    await abrir('/loja');
    await clicar('[aria-label="Abrir filtros"]');
    await clicar('.cores button');
    expect(close).not.toHaveBeenCalled();
  });

  it('falha dos produtos não derruba os filtros e pode ser tentada de novo', async () => {
    listar.mockReturnValueOnce(throwError(() => new Error()));
    await abrir('/loja');
    expect(elemento().querySelector('app-painel-filtros')).not.toBeNull();
    await clicar('.resultado [role="alert"] button');
    expect(elemento().querySelectorAll('app-card-produto').length).toBe(9);
  });

  it('falha dos filtros não derruba os produtos e pode ser tentada de novo', async () => {
    buscarOpcoesFiltro.mockReturnValueOnce(throwError(() => new Error()));
    await abrir('/loja');
    expect(elemento().querySelectorAll('app-card-produto').length).toBe(9);
    await clicar('dialog [role="alert"] button');
    expect(elemento().querySelector('app-painel-filtros')).not.toBeNull();
  });
});
