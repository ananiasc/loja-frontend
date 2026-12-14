import { CategoriaDto } from './categoria.dto';

export interface ProdutoDto {
  id: number;
  nome: string;
  descricao: string | null;
  preco: number;
  precoOriginal: number | null;
  percentualDesconto: number | null;
  nota: number;
  disponivel: boolean;
  imagemUrl: string | null;
  categoria: CategoriaDto;
}
