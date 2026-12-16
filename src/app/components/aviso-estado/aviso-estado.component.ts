import { Component, input, output } from '@angular/core';
import { EstadoCarga } from '../../interfaces/estado/estado-carga.enum';

@Component({
  selector: 'app-aviso-estado',
  templateUrl: './aviso-estado.component.html',
  styleUrl: './aviso-estado.component.scss',
})
export class AvisoEstadoComponent {
  readonly estado = input.required<EstadoCarga>();
  readonly assunto = input.required<string>();
  readonly tentarNovamente = output<void>();

  protected readonly EstadoCarga = EstadoCarga;
}
