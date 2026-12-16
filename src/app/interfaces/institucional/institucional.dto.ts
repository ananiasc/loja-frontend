import { EstatisticaDto } from './estatistica.dto';
import { MarcaDto } from './marca.dto';

export interface InstitucionalDto {
  estatisticas: EstatisticaDto[];
  marcas: MarcaDto[];
}
