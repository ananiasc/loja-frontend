import { Component, input } from '@angular/core';
import { EstadoCarga } from '../../interfaces/estado/estado-carga.enum';
import { AvisoEstadoComponent } from '../aviso-estado/aviso-estado.component';

@Component({
  selector: 'app-reserva-secao',
  imports: [AvisoEstadoComponent],
  templateUrl: './reserva-secao.component.html',
  styleUrl: './reserva-secao.component.scss',
})
export class ReservaSecaoComponent {
  readonly titulo = input.required<string>();

  protected readonly EstadoCarga = EstadoCarga;
}
