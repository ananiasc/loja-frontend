import { OfertaDto } from './oferta.dto';

export interface VariacaoDto extends OfertaDto {
  id: number;
  cor: string;
  corHex: string;
  tamanho: string;
}
