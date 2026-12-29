import { NgOptimizedImage } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FalhaImagemDirective } from '../../directives/falha-imagem/falha-imagem.directive';
import { EstadoCarga } from '../../interfaces/estado/estado-carga.enum';
import { EstatisticaDto } from '../../interfaces/institucional/estatistica.dto';
import { UrlImagemPipe } from '../../pipes/url-imagem/url-imagem.pipe';
import { IMAGEM_TOPO } from '../../utils/constants';
import { AvisoEstadoComponent } from '../aviso-estado/aviso-estado.component';

@Component({
  selector: 'app-topo',
  imports: [
    AvisoEstadoComponent,
    FalhaImagemDirective,
    NgOptimizedImage,
    RouterLink,
    UrlImagemPipe,
  ],
  templateUrl: './topo.component.html',
  styleUrl: './topo.component.scss',
})
export class TopoComponent {
  readonly estatisticas = input.required<EstatisticaDto[]>();
  readonly estado = input.required<EstadoCarga>();
  readonly tentarNovamente = output<void>();

  protected readonly EstadoCarga = EstadoCarga;
  protected readonly imagemTopo = IMAGEM_TOPO;
}
