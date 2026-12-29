import { ParamMap } from '@angular/router';
import { FiltroProdutoDto } from '../interfaces/produto/filtro-produto.dto';
import { OrdemProduto } from '../interfaces/produto/ordem-produto.enum';
import { LIMITE_OPCOES_FILTRO, LIMITE_TEXTO_FILTRO } from './constants';

export type ParametrosFiltro = Record<string, string | number | boolean | string[]>;

const limparTexto = (valor: string | null): string | null =>
  valor
    ?.replace(/\p{Cc}/gu, '')
    .trim()
    .slice(0, LIMITE_TEXTO_FILTRO) || null;

const lerLista = (valores: string[]): string[] => {
  const limpos = valores.map(limparTexto).filter((valor) => valor !== null);
  return [...new Set(limpos)].slice(0, LIMITE_OPCOES_FILTRO);
};

const lerPreco = (valor: string | null): number | null =>
  valor && /^\d{1,8}(\.\d{1,2})?$/.test(valor) ? Number(valor) : null;

const lerPagina = (valor: string | null): number =>
  valor && /^\d{1,6}$/.test(valor) ? Number(valor) : 0;

export const lerFiltro = (parametros: ParamMap): FiltroProdutoDto => {
  const precoMinimo = lerPreco(parametros.get('precoMinimo'));
  const precoMaximo = lerPreco(parametros.get('precoMaximo'));
  const invertido = precoMinimo !== null && precoMaximo !== null && precoMinimo > precoMaximo;
  return {
    busca: limparTexto(parametros.get('busca')),
    categoria: lerLista(parametros.getAll('categoria')),
    estilo: lerLista(parametros.getAll('estilo')),
    marca: lerLista(parametros.getAll('marca')),
    promocao: parametros.get('promocao') === 'true',
    precoMinimo: invertido ? null : precoMinimo,
    precoMaximo: invertido ? null : precoMaximo,
    cor: lerLista(parametros.getAll('cor')),
    tamanho: lerLista(parametros.getAll('tamanho')),
    ordem:
      Object.values(OrdemProduto).find((ordem) => ordem === parametros.get('ordem')) ??
      OrdemProduto.MAIS_POPULARES,
    pagina: lerPagina(parametros.get('pagina')),
  };
};

export const montarParametros = (filtro: FiltroProdutoDto): ParametrosFiltro => {
  const parametros: ParametrosFiltro = {};
  for (const [nome, valor] of Object.entries(filtro)) {
    const vazio = valor === null || valor === false || (Array.isArray(valor) && !valor.length);
    if (!vazio) parametros[nome] = valor;
  }
  return parametros;
};

export const montarUrl = (filtro: FiltroProdutoDto): ParametrosFiltro => {
  const parametros = montarParametros(filtro);
  if (filtro.pagina === 0) delete parametros['pagina'];
  if (filtro.ordem === OrdemProduto.MAIS_POPULARES) delete parametros['ordem'];
  return parametros;
};
