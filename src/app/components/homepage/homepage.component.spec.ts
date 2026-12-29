import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import {
  ComponentFixture,
  DeferBlockBehavior,
  DeferBlockState,
  TestBed,
} from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { ProdutoDto } from '../../interfaces/produto/produto.dto';
import { SecaoDto } from '../../interfaces/secao/secao.dto';
import { TipoSecao } from '../../interfaces/secao/tipo-secao.enum';
import { HomepageComponent } from './homepage.component';

const SECOES: SecaoDto[] = [
  { slug: 'new-arrivals', titulo: 'New Arrivals', tipo: TipoSecao.PRODUTOS },
  { slug: 'top-selling', titulo: 'Top Selling', tipo: TipoSecao.PRODUTOS },
  { slug: 'dress-style', titulo: 'Browse by dress style', tipo: TipoSecao.ESTILOS },
  { slug: 'happy-customers', titulo: 'Our happy customers', tipo: TipoSecao.AVALIACOES },
];

const INSTITUCIONAL = {
  estatisticas: [{ valor: '200+', rotulo: 'International Brands' }],
  marcas: [{ nome: 'Zara', slug: 'zara', logo: null }],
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
  categoria: { id: 1, nome: 'Jeans', slug: 'jeans' },
});

describe('HomepageComponent', () => {
  let fixture: ComponentFixture<HomepageComponent>;
  let http: HttpTestingController;
  let elemento: HTMLElement;

  const estabilizar = async () => {
    await new Promise((resolver) => setTimeout(resolver));
    fixture.detectChanges();
  };
  const responder = async (caminho: string, corpo: object) => {
    http.expectOne(environment.baseUrl + caminho).flush(corpo);
    await estabilizar();
  };
  const falhar = async (caminho: string) => {
    http.expectOne(environment.baseUrl + caminho).flush('', { status: 500, statusText: 'Error' });
    await estabilizar();
  };
  const carregarSecao = async (indice: number) => {
    const blocos = await fixture.getDeferBlocks();
    await blocos[indice].render(DeferBlockState.Complete);
    await estabilizar();
  };
  const secao = (indice: number) =>
    elemento.querySelectorAll<HTMLElement>(':scope > section')[indice];

  beforeEach(async () => {
    TestBed.configureTestingModule({
      deferBlockBehavior: DeferBlockBehavior.Manual,
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(HomepageComponent);
    elemento = fixture.nativeElement;
    await estabilizar();
  });

  afterEach(() => http.verify());

  describe('com as seções carregadas', () => {
    beforeEach(async () => {
      await responder('/api/institucional', INSTITUCIONAL);
      await responder('/api/secoes', SECOES);
    });

    it('segue a ordem da API sem buscar os itens antes da hora', () => {
      const titulos = Array.from(elemento.querySelectorAll('h2')).map((h2) => h2.textContent);
      expect(titulos).toEqual(SECOES.map(({ titulo }) => titulo));
    });

    it('dá a cada seção o seu estilo e só separa seções de produtos seguidas', () => {
      expect([0, 1, 2, 3].map((indice) => secao(indice).className)).toEqual([
        'produtos com-divisor',
        'produtos',
        'estilos',
        'avaliacoes',
      ]);
    });

    it('repassa estatísticas e marcas para o topo e a faixa', () => {
      expect(elemento.querySelector('app-topo li')!.textContent).toContain('200+');
      expect(elemento.querySelector('app-faixa-marcas li')!.textContent!.trim()).toBe('Zara');
    });

    it('usa o mesmo component para as duas seções de produtos', async () => {
      await carregarSecao(0);
      await responder('/api/secoes/new-arrivals/produtos?limite=4', [produto(1), produto(2)]);
      await carregarSecao(1);
      await responder('/api/secoes/top-selling/produtos?limite=4', [produto(3)]);
      const cards = (indice: number) =>
        secao(indice).querySelectorAll('app-secao-produtos app-card-produto').length;
      expect([cards(0), cards(1)]).toEqual([2, 1]);
    });

    it('seção que falha não afeta as outras e pode ser tentada de novo', async () => {
      await carregarSecao(0);
      await falhar('/api/secoes/new-arrivals/produtos?limite=4');
      await carregarSecao(2);
      await responder('/api/estilos', [{ nome: 'Casual', slug: 'casual', imagem: null }]);
      expect(secao(0).querySelector('[role="alert"]')).not.toBeNull();
      expect(secao(2).querySelector('h3')!.textContent).toBe('Casual');

      secao(0).querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
      await estabilizar();
      await responder('/api/secoes/new-arrivals/produtos?limite=4', [produto(1)]);
      expect(secao(0).querySelectorAll('app-card-produto').length).toBe(1);
    });
  });

  it('com a API fora do ar, cada parte mostra o próprio erro e se recupera', async () => {
    await falhar('/api/institucional');
    await falhar('/api/secoes');
    expect(elemento.querySelector('h1')).not.toBeNull();
    expect(elemento.querySelectorAll('[role="alert"]').length).toBe(3);

    elemento.querySelector<HTMLButtonElement>('app-topo [role="alert"] button')!.click();
    await estabilizar();
    await responder('/api/institucional', INSTITUCIONAL);
    expect(elemento.querySelectorAll('[role="alert"]').length).toBe(1);

    elemento.querySelector<HTMLButtonElement>('.sem-secoes button')!.click();
    await estabilizar();
    await responder('/api/secoes', SECOES);
    expect(elemento.querySelector('[role="alert"]')).toBeNull();
    expect(elemento.querySelectorAll(':scope > section').length).toBe(4);
  });

  it('explica quando não há seções, estatísticas nem marcas', async () => {
    await responder('/api/institucional', { estatisticas: [], marcas: [] });
    await responder('/api/secoes', []);
    expect(elemento.textContent).toContain('Sem números da loja no momento');
    expect(elemento.textContent).toContain('Sem marcas no momento');
    expect(elemento.textContent).toContain('Sem seções no momento');
  });

  it('cancela as requisições pendentes ao ser destruído', () => {
    const requisicoes = ['/api/institucional', '/api/secoes'].map((caminho) =>
      http.expectOne(environment.baseUrl + caminho),
    );
    fixture.destroy();
    expect(requisicoes.map(({ cancelled }) => cancelled)).toEqual([true, true]);
  });
});
