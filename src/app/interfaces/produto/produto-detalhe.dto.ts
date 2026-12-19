import { CategoriaDto } from './categoria.dto';
import { OfertaDto } from './oferta.dto';
import { TipoProduto } from './tipo-produto.enum';
import { VariacaoDto } from './variacao.dto';

export interface ProdutoDetalheDto extends OfertaDto {
  id: number;
  slug: string;
  nome: string;
  descricao: string | null;
  detalhes: string | null;
  tipo: TipoProduto;
  nota: number;
  totalAvaliacoes: number;
  categoria: CategoriaDto;
  variacoes: VariacaoDto[];
}
