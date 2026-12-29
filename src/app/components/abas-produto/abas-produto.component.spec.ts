import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { ProdutoDetalheDto } from '../../interfaces/produto/produto-detalhe.dto';
import { TipoProduto } from '../../interfaces/produto/tipo-produto.enum';
import { PerguntaFrequenteService } from '../../services/pergunta-frequente/pergunta-frequente.service';
import { ProdutoService } from '../../services/produto/produto.service';
import { AbasProdutoComponent } from './abas-produto.component';

const PRODUTO: ProdutoDetalheDto = {
  id: 9,
  slug: 'camiseta',
  nome: 'Camiseta',
  descricao: 'Algodão macio.',
  detalhes: 'Tecido 100% algodão.',
  tipo: TipoProduto.UNICO,
  nota: 4.5,
  totalAvaliacoes: 0,
  categoria: { id: 1, nome: 'Camisetas', slug: 'camisetas' },
  preco: 100,
  precoOriginal: null,
  percentualDesconto: null,
  disponivel: true,
  imagens: [],
  variacoes: [],
};

describe('AbasProdutoComponent', () => {
  let fixture: ComponentFixture<AbasProdutoComponent>;
  let elemento: HTMLElement;
  const listar = vi.fn();
  const listarAvaliacoes = vi.fn();

  const renderizar = async (produto: ProdutoDetalheDto = PRODUTO) => {
    fixture = TestBed.createComponent(AbasProdutoComponent);
    fixture.componentRef.setInput('produto', produto);
    await fixture.whenStable();
    elemento = fixture.nativeElement;
  };
  const abas = () => Array.from(elemento.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
  const abrir = async (indice: number) => {
    abas()[indice].click();
    await fixture.whenStable();
  };
  const painel = () => elemento.querySelector('[role="tabpanel"]')!;

  beforeEach(() => {
    listar
      .mockReset()
      .mockReturnValue(of([{ id: 1, pergunta: 'Qual é o prazo?', resposta: 'Cinco dias.' }]));
    listarAvaliacoes
      .mockReset()
      .mockReturnValue(
        of({ content: [], page: { size: 6, number: 0, totalElements: 0, totalPages: 0 } }),
      );
    TestBed.configureTestingModule({
      providers: [
        { provide: PerguntaFrequenteService, useValue: { listar } },
        { provide: ProdutoService, useValue: { listarAvaliacoes } },
      ],
    });
  });

  it('abre em Avaliações, com as três abas', async () => {
    await renderizar();
    expect(abas().map((aba) => aba.textContent!.trim())).toEqual([
      'Detalhes do produto',
      'Avaliações',
      'Perguntas frequentes',
    ]);
    expect(abas().map((aba) => aba.getAttribute('aria-selected'))).toEqual([
      'false',
      'true',
      'false',
    ]);
    expect(painel().getAttribute('aria-labelledby')).toBe('aba-avaliacoes');
    expect(painel().querySelector('app-avaliacoes-produto')).not.toBeNull();
    expect(listarAvaliacoes).toHaveBeenCalledExactlyOnceWith('camiseta', 'RECENTES', 0);
    expect(listar).not.toHaveBeenCalled();
  });

  it('a aba de perguntas busca e mostra as perguntas frequentes', async () => {
    await renderizar();
    await abrir(2);
    expect(listar).toHaveBeenCalledExactlyOnceWith();
    expect(painel().getAttribute('aria-labelledby')).toBe('aba-perguntas');
    expect(painel().querySelector('summary')!.textContent!.trim()).toBe('Qual é o prazo?');
  });

  it('a aba de detalhes mostra descrição e detalhes', async () => {
    await renderizar();
    await abrir(0);
    const textos = Array.from(painel().querySelectorAll('p')).map((p) => p.textContent);
    expect(textos).toEqual(['Algodão macio.', 'Tecido 100% algodão.']);
  });

  it('sem detalhes, a aba mostra só a descrição', async () => {
    await renderizar({ ...PRODUTO, detalhes: null });
    await abrir(0);
    const textos = Array.from(painel().querySelectorAll('p')).map((p) => p.textContent);
    expect(textos).toEqual(['Algodão macio.']);
  });

  it('as setas do teclado passam de aba em aba, dando a volta', async () => {
    await renderizar();
    abas()[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    await fixture.whenStable();
    expect(abas()[2].getAttribute('aria-selected')).toBe('true');
    expect(abas().map((aba) => aba.tabIndex)).toEqual([-1, -1, 0]);
    abas()[2].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    await fixture.whenStable();
    expect(abas()[0].getAttribute('aria-selected')).toBe('true');
  });
});
