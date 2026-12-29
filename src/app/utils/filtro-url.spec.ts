import { convertToParamMap } from '@angular/router';
import { OrdemProduto } from '../interfaces/produto/ordem-produto.enum';
import { lerFiltro, montarParametros, montarUrl } from './filtro-url';

const VAZIO = {
  busca: null,
  categoria: [],
  estilo: [],
  marca: [],
  promocao: false,
  precoMinimo: null,
  precoMaximo: null,
  cor: [],
  tamanho: [],
  ordem: OrdemProduto.MAIS_POPULARES,
  pagina: 0,
};

const ler = (parametros: Record<string, string | string[]>) =>
  lerFiltro(convertToParamMap(parametros));

describe('filtro-url', () => {
  it('sem parâmetros usa mais populares e a primeira página', () => {
    expect(ler({})).toEqual(VAZIO);
    expect(montarUrl(VAZIO)).toEqual({});
  });

  it('vai e volta da URL com todos os filtros', () => {
    const url = {
      busca: 'polo',
      categoria: ['bermudas', 'camisas'],
      estilo: ['casual', 'festa'],
      marca: ['zara', 'gucci'],
      promocao: 'true',
      precoMinimo: '80',
      precoMaximo: '199.9',
      cor: ['Preto', 'Branco'],
      tamanho: ['M'],
      ordem: 'MENOR_PRECO',
      pagina: '2',
    };
    const filtro = ler(url);
    expect(filtro).toEqual({
      ...url,
      promocao: true,
      precoMinimo: 80,
      precoMaximo: 199.9,
      pagina: 2,
    });
    expect(montarUrl(filtro)).toEqual(filtro);
  });

  it('para a API manda sempre a ordem e a página', () => {
    expect(montarParametros(VAZIO)).toEqual({ ordem: 'MAIS_POPULARES', pagina: 0 });
  });

  it.each<Record<string, string | string[]>>([
    { precoMinimo: 'abc' },
    { precoMinimo: '-1' },
    { precoMinimo: '300', precoMaximo: '100' },
    { ordem: 'QUALQUER' },
    { pagina: '-1' },
    { pagina: '1.5' },
    { promocao: 'sim' },
    { categoria: '   ' },
    { estilo: ['', ' '] },
    { marca: '' },
    { cor: ['', ' '] },
  ])('ignora o valor inválido %o', (parametros) => {
    expect(ler(parametros)).toEqual(VAZIO);
  });

  it.each(['categoria', 'estilo', 'marca', 'cor', 'tamanho'] as const)(
    '%s aceita um valor só, tira repetidos e corta em 10',
    (campo) => {
      const valores = Array.from({ length: 12 }, (_, indice) => `valor-${indice}`);
      expect(ler({ [campo]: 'valor-0' })[campo]).toEqual(['valor-0']);
      expect(ler({ [campo]: ['valor-0', ...valores] })[campo]).toEqual(valores.slice(0, 10));
    },
  );

  it('respeita os limites do contrato', () => {
    const cores = Array.from({ length: 12 }, (_, indice) => `Cor ${indice}`);
    const filtro = ler({ busca: 'a\u0000' + 'b'.repeat(200), cor: [...cores, 'Cor 0'] });
    expect(filtro.busca).toBe('a' + 'b'.repeat(99));
    expect(filtro.cor).toEqual(cores.slice(0, 10));
  });
});
