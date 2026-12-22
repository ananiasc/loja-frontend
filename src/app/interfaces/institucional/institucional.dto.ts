import { EstatisticaDto } from './estatistica.dto';
import { MarcaDto } from '../marca/marca.dto';

export interface InstitucionalDto {
  estatisticas: EstatisticaDto[];
  marcas: MarcaDto[];
}
