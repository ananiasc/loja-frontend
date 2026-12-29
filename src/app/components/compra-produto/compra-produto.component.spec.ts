import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProdutoDetalheDto } from '../../interfaces/produto/produto-detalhe.dto';
import { TipoProduto } from '../../interfaces/produto/tipo-produto.enum';
import { VariacaoDto } from '../../interfaces/produto/variacao.dto';
import { CompraProdutoComponent } from './compra-produto.component';

const variacao = (
  id: number,
  cor: string,
  tamanho: string,
  dados: Partial<VariacaoDto> = {},
): VariacaoDto => ({
  id,
  cor,
  corHex: cor === 'Verde' ? '#4F4631' : '#31344F',
  tamanho,
  preco: 260,
  precoOriginal: 300,
  percentualDesconto: 13,
  disponivel: true,
  imagens: [`${cor}.avif`],
  ...dados,
});

const VARIACOES = [
  variacao(1, 'Verde', 'P'),
  variacao(2, 'Verde', 'M', { disponivel: false }),
  variacao(3, 'Verde', 'G', { preco: 280, precoOriginal: null, percentualDesconto: null }),
  variacao(4, 'Azul', 'P', { disponivel: false }),
  variacao(5, 'Azul', 'M', { preco: 199.9 }),
];

const PRODUTO: ProdutoDetalheDto = {
  id: 9,
  slug: 'camiseta',
  nome: 'Camiseta estampada',
  descricao: 'Algodão macio.',
  detalhes: null,
  tipo: TipoProduto.VARIACAO,
  nota: 4.5,
  totalAvaliacoes: 6,
  categoria: { id: 1, nome: 'Camisetas', slug: 'camisetas' },
  preco: 260,
  precoOriginal: 300,
  percentualDesconto: 13,
  disponivel: true,
  imagens: ['Verde.avif'],
  variacoes: VARIACOES,
};

describe('CompraProdutoComponent', () => {
  let fixture: ComponentFixture<CompraProdutoComponent>;
  let elemento: HTMLElement;

  const renderizar = async (produto: ProdutoDetalheDto, escolhida: VariacaoDto | null) => {
    fixture = TestBed.createComponent(CompraProdutoComponent);
    fixture.componentRef.setInput('produto', produto);
    fixture.componentRef.setInput('variacao', escolhida);
    await fixture.whenStable();
    elemento = fixture.nativeElement;
  };
  const botoes = (grupo: string) =>
    Array.from(elemento.querySelectorAll<HTMLButtonElement>(`.${grupo} button`));
  const clicar = async (botao: HTMLButtonElement) => {
    botao.click();
    await fixture.whenStable();
  };
  const escolhida = () => fixture.componentInstance.variacao();
  const texto = (seletor: string) => elemento.querySelector(seletor)?.textContent?.trim();

  describe('produto com variação', () => {
    beforeEach(() => renderizar(PRODUTO, VARIACOES[0]));

    it('mostra nome, nota, preços, desconto e descrição da variação inicial', () => {
      expect(texto('h1')).toBe('Camiseta estampada');
      expect(texto('.valor')).toBe('4,5/5');
      expect(texto('.precos span')).toBe('R$ 260');
      expect(texto('s')).toBe('R$ 300');
      expect(texto('.desconto')).toBe('-13%');
      expect(texto('.descricao')).toBe('Algodão macio.');
    });

    it('lista cada cor uma vez e marca a escolhida', () => {
      const cores = botoes('cores');
      expect(cores.map((botao) => botao.getAttribute('aria-label'))).toEqual(['Verde', 'Azul']);
      expect(cores[0].style.backgroundColor).toBe('rgb(79, 70, 49)');
      expect(cores.map((botao) => botao.getAttribute('aria-pressed'))).toEqual(['true', 'false']);
      expect(cores[0].querySelector('app-icone')).not.toBeNull();
      expect(cores[1].querySelector('app-icone')).toBeNull();
    });

    it('mostra os tamanhos da cor e desabilita o que não tem estoque', () => {
      const tamanhos = botoes('tamanhos');
      expect(tamanhos.map((botao) => botao.textContent!.trim())).toEqual(['P', 'M', 'G']);
      expect(tamanhos.map((botao) => botao.disabled)).toEqual([false, true, false]);
      expect(tamanhos[1].getAttribute('aria-label')).toBe('M, sem estoque');
      expect(tamanhos[0].classList).toContain('escolhido');
    });

    it('trocar o tamanho atualiza preço e desconto', async () => {
      await clicar(botoes('tamanhos')[2]);
      expect(escolhida()).toBe(VARIACOES[2]);
      expect(texto('.precos span')).toBe('R$ 280');
      expect(elemento.querySelector('s, .desconto')).toBeNull();
    });

    it('não escolhe tamanho indisponível', async () => {
      await clicar(botoes('tamanhos')[1]);
      expect(escolhida()).toBe(VARIACOES[0]);
    });

    it('trocar a cor escolhe o primeiro tamanho disponível dela', async () => {
      await clicar(botoes('cores')[1]);
      expect(escolhida()).toBe(VARIACOES[4]);
      expect(botoes('tamanhos').map((botao) => botao.textContent!.trim())).toEqual(['P', 'M']);
      expect(texto('.precos span')).toBe('R$ 199,90');
    });

    it('cor sem nenhum tamanho disponível fica escolhida e mostra Indisponível', async () => {
      await renderizar(
        { ...PRODUTO, variacoes: [VARIACOES[0], variacao(6, 'Azul', 'P', { disponivel: false })] },
        VARIACOES[0],
      );
      await clicar(botoes('cores')[1]);
      expect(escolhida()!.id).toBe(6);
      expect(texto('.adicionar')).toBe('Indisponível');
    });

    it('deixa o carrinho desabilitado', () => {
      const adicionar = elemento.querySelector<HTMLButtonElement>('.adicionar')!;
      expect(adicionar.textContent!.trim()).toBe('Adicionar ao carrinho');
      expect(adicionar.disabled).toBe(true);
    });

    it('a quantidade começa em 1 e não fica abaixo disso', async () => {
      const [menos, mais] = botoes('quantidade');
      expect(texto('output')).toBe('1');
      expect(menos.disabled).toBe(true);
      await clicar(mais);
      await clicar(mais);
      expect(texto('output')).toBe('3');
      await clicar(menos);
      expect(texto('output')).toBe('2');
      await clicar(menos);
      expect(texto('output')).toBe('1');
      expect(menos.disabled).toBe(true);
    });
  });

  describe('produto único', () => {
    const UNICO: ProdutoDetalheDto = {
      ...PRODUTO,
      tipo: TipoProduto.UNICO,
      preco: 79.9,
      precoOriginal: null,
      percentualDesconto: null,
      variacoes: [],
    };

    it('não tem cor nem tamanho e usa o preço do produto', async () => {
      await renderizar(UNICO, null);
      expect(elemento.querySelector('.cores, .tamanhos')).toBeNull();
      expect(texto('.precos')).toBe('R$ 79,90');
      expect(texto('.adicionar')).toBe('Adicionar ao carrinho');
    });

    it('mostra Indisponível sem estoque', async () => {
      await renderizar({ ...UNICO, disponivel: false }, null);
      expect(texto('.adicionar')).toBe('Indisponível');
    });
  });
});
