import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { ProdutoDto } from '../../interfaces/produto/produto.dto';
import { ProdutoService } from '../../services/produto/produto.service';
import { ProdutosRelacionadosComponent } from './produtos-relacionados.component';

const ITENS: ProdutoDto[] = [1, 2].map((id) => ({
  id,
  slug: `polo-${id}`,
  nome: `Polo ${id}`,
  descricao: null,
  preco: 120,
  precoOriginal: null,
  percentualDesconto: null,
  nota: 4,
  disponivel: true,
  imagem: null,
  categoria: { id: 1, nome: 'Camisetas', slug: 'camisetas' },
}));

describe('ProdutosRelacionadosComponent', () => {
  let fixture: ComponentFixture<ProdutosRelacionadosComponent>;
  let elemento: HTMLElement;
  let resposta: Subject<ProdutoDto[]>;
  const listarRelacionados = vi.fn();

  const responder = async (itens: ProdutoDto[]) => {
    resposta.next(itens);
    resposta.complete();
    await fixture.whenStable();
  };

  beforeEach(async () => {
    resposta = new Subject();
    listarRelacionados.mockReset().mockImplementation(() => resposta);
    TestBed.configureTestingModule({
      providers: [{ provide: ProdutoService, useValue: { listarRelacionados } }],
    });
    fixture = TestBed.createComponent(ProdutosRelacionadosComponent);
    fixture.componentRef.setInput('slug', 'camiseta');
    await fixture.whenStable();
    elemento = fixture.nativeElement;
  });

  it('mostra o título e os cards, que levam à página de cada produto', async () => {
    expect(listarRelacionados).toHaveBeenCalledExactlyOnceWith('camiseta');
    expect(elemento.querySelector('h2')!.textContent).toBe('Você também pode gostar');
    await responder(ITENS);
    const links = Array.from(elemento.querySelectorAll('app-card-produto h3 a'));
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/produto/polo-1',
      '/produto/polo-2',
    ]);
  });

  it('esconde a seção quando não há relacionados', async () => {
    await responder([]);
    expect(elemento.querySelector('section')).toBeNull();
    expect(elemento.classList).toContain('vazia');
  });

  it('se recupera do erro com Tentar novamente', async () => {
    resposta.error(new Error());
    await fixture.whenStable();
    resposta = new Subject();
    elemento.querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
    await fixture.whenStable();
    await responder(ITENS);
    expect(elemento.querySelectorAll('app-card-produto').length).toBe(2);
  });
});
