import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { ProdutoDto } from '../../interfaces/produto/produto.dto';
import { SecaoDto } from '../../interfaces/secao/secao.dto';
import { TipoSecao } from '../../interfaces/secao/tipo-secao.enum';
import { SecaoService } from '../../services/secao/secao.service';
import { SecaoProdutosComponent } from './secao-produtos.component';

const SECAO: SecaoDto = {
  slug: 'new-arrivals',
  titulo: 'New Arrivals',
  tipo: TipoSecao.PRODUTOS,
};

const ITENS: ProdutoDto[] = [1, 2].map((id) => ({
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
}));

describe('SecaoProdutosComponent', () => {
  let fixture: ComponentFixture<SecaoProdutosComponent>;
  let elemento: HTMLElement;
  let resposta: Subject<ProdutoDto[]>;
  const listarProdutos = vi.fn();

  const responder = async (itens: ProdutoDto[]) => {
    resposta.next(itens);
    resposta.complete();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    resposta = new Subject();
    listarProdutos.mockReset().mockImplementation(() => resposta);
    TestBed.configureTestingModule({
      providers: [{ provide: SecaoService, useValue: { listarProdutos } }],
    });
    fixture = TestBed.createComponent(SecaoProdutosComponent);
    fixture.componentRef.setInput('secao', SECAO);
    await fixture.whenStable();
    elemento = fixture.nativeElement;
  });

  it('mostra o título e o carregando antes da resposta', () => {
    expect(listarProdutos).toHaveBeenCalledExactlyOnceWith('new-arrivals');
    expect(elemento.querySelector('h2')!.textContent).toBe('New Arrivals');
    expect(elemento.querySelector('[role="status"]')).not.toBeNull();
  });

  it('lista os produtos na ordem, com o link Ver tudo identificado', async () => {
    await responder(ITENS);
    const cards = Array.from(elemento.querySelectorAll('app-card-produto h3'));
    expect(cards.map((card) => card.textContent!.trim())).toEqual(['Produto 1', 'Produto 2']);
    expect(elemento.querySelector('.botao')!.getAttribute('aria-label')).toBe(
      'Ver tudo em New Arrivals',
    );
  });

  it('mostra o estado vazio', async () => {
    await responder([]);
    expect(elemento.textContent).toContain('Sem produtos no momento');
  });

  it('se recupera do erro com Tentar novamente', async () => {
    resposta.error(new Error());
    await fixture.whenStable();
    resposta = new Subject();
    elemento.querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
    await fixture.whenStable();
    expect(elemento.querySelector('[role="alert"]')).toBeNull();
    expect(elemento.querySelector('[role="status"]')).not.toBeNull();
    await responder(ITENS);
    expect(elemento.querySelectorAll('li').length).toBe(ITENS.length);
  });

  it('cancela a requisição ao ser destruído', () => {
    expect(resposta.observed).toBe(true);
    fixture.destroy();
    expect(resposta.observed).toBe(false);
  });

  it.each([
    ['novidades', 'MAIS_RECENTES'],
    ['mais-vendidos', 'MAIS_POPULARES'],
  ])('Ver tudo da seção %s ordena por %s', async (slug, ordem) => {
    fixture.componentRef.setInput('secao', { ...SECAO, slug });
    await responder(ITENS);
    expect(elemento.querySelector('.botao')!.getAttribute('href')).toBe(`/loja?ordem=${ordem}`);
  });
});
