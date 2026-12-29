import { OrdemProduto } from './ordem-produto.enum';

export interface FiltroProdutoDto {
  busca: string | null;
  categoria: string[];
  estilo: string[];
  marca: string[];
  promocao: boolean;
  precoMinimo: number | null;
  precoMaximo: number | null;
  cor: string[];
  tamanho: string[];
  ordem: OrdemProduto;
  pagina: number;
}
