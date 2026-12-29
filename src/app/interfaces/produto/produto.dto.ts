import { CategoriaDto } from './categoria.dto';

export interface ProdutoDto {
  id: number;
  slug: string;
  nome: string;
  descricao: string | null;
  preco: number;
  precoOriginal: number | null;
  percentualDesconto: number | null;
  nota: number;
  disponivel: boolean;
  imagem: string | null;
  categoria: CategoriaDto;
}
