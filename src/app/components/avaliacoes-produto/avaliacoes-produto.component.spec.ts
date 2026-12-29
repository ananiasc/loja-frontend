import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { AvaliacaoProdutoDto } from '../../interfaces/avaliacao/avaliacao-produto.dto';
import { OrdemAvaliacao } from '../../interfaces/avaliacao/ordem-avaliacao.enum';
import { PaginaDto } from '../../interfaces/pagina/pagina.dto';
import { ProdutoService } from '../../services/produto/produto.service';
import { AvaliacoesProdutoComponent } from './avaliacoes-produto.component';

const avaliacao = (id: number): AvaliacaoProdutoDto => ({
  id,
  autor: `Cliente ${id}`,
  nota: 4.5,
  verificado: id === 1,
  texto: `Texto ${id}`,
  data: '2026-12-17',
});

const pagina = (
  ids: number[],
  numero: number,
  totalPaginas: number,
  total = 8,
): PaginaDto<AvaliacaoProdutoDto> => ({
  content: ids.map(avaliacao),
  page: { size: 6, number: numero, totalElements: total, totalPages: totalPaginas },
});

describe('AvaliacoesProdutoComponent', () => {
  let fixture: ComponentFixture<AvaliacoesProdutoComponent>;
  let elemento: HTMLElement;
  let resposta: Subject<PaginaDto<AvaliacaoProdutoDto>>;
  const listarAvaliacoes = vi.fn();

  const responder = async (corpo: PaginaDto<AvaliacaoProdutoDto>) => {
    resposta.next(corpo);
    resposta.complete();
    await fixture.whenStable();
  };
  const falhar = async () => {
    resposta.error(new Error());
    await fixture.whenStable();
  };
  const novaResposta = () => {
    resposta = new Subject();
  };
  const autores = () =>
    Array.from(elemento.querySelectorAll('li h3')).map((h3) => h3.textContent!.trim());
  const botaoMais = () => elemento.querySelector<HTMLButtonElement>('.mais');

  beforeEach(async () => {
    novaResposta();
    listarAvaliacoes.mockReset().mockImplementation(() => resposta);
    TestBed.configureTestingModule({
      providers: [{ provide: ProdutoService, useValue: { listarAvaliacoes } }],
    });
    fixture = TestBed.createComponent(AvaliacoesProdutoComponent);
    fixture.componentRef.setInput('slug', 'camiseta');
    await fixture.whenStable();
    elemento = fixture.nativeElement;
  });

  it('busca a primeira página das mais recentes e mostra o total', async () => {
    expect(listarAvaliacoes).toHaveBeenCalledExactlyOnceWith('camiseta', 'RECENTES', 0);
    expect(elemento.querySelector('[role="status"]')).not.toBeNull();
    await responder(pagina([1, 2, 3, 4, 5, 6], 0, 2));
    expect(elemento.querySelector('h2')!.textContent!.replace(/\s+/g, ' ').trim()).toBe(
      'Todas as avaliações (8)',
    );
    expect(autores().length).toBe(6);
  });

  it('mostra estrelas, autor, verificado, texto entre aspas e data por extenso', async () => {
    await responder(pagina([1, 2], 0, 1, 2));
    const [primeiro, segundo] = Array.from(elemento.querySelectorAll('li'));
    expect(primeiro.querySelector('[role="img"]')!.getAttribute('aria-label')).toBe(
      'Nota 4,5 de 5',
    );
    expect(primeiro.querySelector('[aria-label="Cliente verificado"]')).not.toBeNull();
    expect(segundo.querySelector('[aria-label="Cliente verificado"]')).toBeNull();
    expect(primeiro.textContent).toContain('“Texto 1”');
    expect(primeiro.querySelector('.data')!.textContent).toBe(
      'Publicada em 17 de dezembro de 2026',
    );
  });

  it('carregar mais acrescenta a próxima página e some na última', async () => {
    await responder(pagina([1, 2, 3, 4, 5, 6], 0, 2));
    novaResposta();
    botaoMais()!.click();
    await fixture.whenStable();
    expect(listarAvaliacoes).toHaveBeenLastCalledWith('camiseta', 'RECENTES', 1);
    expect(botaoMais()!.disabled).toBe(true);
    await responder(pagina([7, 8], 1, 2));
    expect(autores()).toEqual([1, 2, 3, 4, 5, 6, 7, 8].map((id) => `Cliente ${id}`));
    expect(botaoMais()).toBeNull();
  });

  it('mantém o que já carregou quando o carregar mais falha', async () => {
    await responder(pagina([1, 2, 3, 4, 5, 6], 0, 2));
    novaResposta();
    botaoMais()!.click();
    await falhar();
    expect(autores().length).toBe(6);
    expect(elemento.querySelector('.erro-mais')!.textContent).toContain(
      'Não foi possível carregar mais avaliações.',
    );
    expect(botaoMais()!.disabled).toBe(false);
  });

  it('trocar a ordem recomeça da primeira página', async () => {
    await responder(pagina([1, 2, 3, 4, 5, 6], 0, 2));
    novaResposta();
    botaoMais()!.click();
    await responder(pagina([7, 8], 1, 2));
    const seletor = elemento.querySelector('select')!;
    expect(Array.from(seletor.options).map((opcao) => opcao.textContent!.trim())).toEqual([
      'Mais recentes',
      'Maior nota',
      'Menor nota',
    ]);

    novaResposta();
    seletor.value = OrdemAvaliacao.MENOR_NOTA;
    seletor.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(listarAvaliacoes).toHaveBeenLastCalledWith('camiseta', 'MENOR_NOTA', 0);
    await responder(pagina([8, 3], 0, 1, 2));
    expect(autores()).toEqual(['Cliente 8', 'Cliente 3']);
    expect(elemento.querySelector<HTMLSelectElement>('select')!.value).toBe('MENOR_NOTA');
    expect(botaoMais()).toBeNull();
  });

  it('sem avaliação mostra uma frase simples', async () => {
    await responder(pagina([], 0, 0, 0));
    expect(elemento.querySelector('.vazio')!.textContent).toBe(
      'Este produto ainda não tem avaliações.',
    );
    expect(elemento.querySelector('select, ul, .mais')).toBeNull();
  });

  it('se recupera do erro com Tentar novamente', async () => {
    await falhar();
    novaResposta();
    elemento.querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
    await fixture.whenStable();
    await responder(pagina([1], 0, 1, 1));
    expect(autores()).toEqual(['Cliente 1']);
  });
});
