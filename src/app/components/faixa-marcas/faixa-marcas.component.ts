import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EstadoCarga } from '../../interfaces/estado/estado-carga.enum';
import { MarcaDto } from '../../interfaces/marca/marca.dto';
import { AvisoEstadoComponent } from '../aviso-estado/aviso-estado.component';
import { LogoMarcaComponent } from '../logo-marca/logo-marca.component';

@Component({
  selector: 'app-faixa-marcas',
  imports: [AvisoEstadoComponent, LogoMarcaComponent, RouterLink],
  templateUrl: './faixa-marcas.component.html',
  styleUrl: './faixa-marcas.component.scss',
})
export class FaixaMarcasComponent {
  readonly marcas = input.required<MarcaDto[]>();
  readonly estado = input.required<EstadoCarga>();
  readonly tentarNovamente = output<void>();

  protected readonly EstadoCarga = EstadoCarga;
}
