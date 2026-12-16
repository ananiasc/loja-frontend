import { Component, input, output } from '@angular/core';
import { FalhaImagemDirective } from '../../directives/falha-imagem/falha-imagem.directive';
import { EstadoCarga } from '../../interfaces/estado/estado-carga.enum';
import { MarcaDto } from '../../interfaces/institucional/marca.dto';
import { UrlImagemPipe } from '../../pipes/url-imagem/url-imagem.pipe';
import { AvisoEstadoComponent } from '../aviso-estado/aviso-estado.component';

@Component({
  selector: 'app-faixa-marcas',
  imports: [AvisoEstadoComponent, FalhaImagemDirective, UrlImagemPipe],
  templateUrl: './faixa-marcas.component.html',
  styleUrl: './faixa-marcas.component.scss',
})
export class FaixaMarcasComponent {
  readonly marcas = input.required<MarcaDto[]>();
  readonly estado = input.required<EstadoCarga>();
  readonly tentarNovamente = output<void>();

  protected readonly EstadoCarga = EstadoCarga;
}
