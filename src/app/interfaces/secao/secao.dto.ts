import { TipoSecao } from './tipo-secao.enum';

export interface SecaoDto {
  slug: string;
  titulo: string;
  tipo: TipoSecao;
}
