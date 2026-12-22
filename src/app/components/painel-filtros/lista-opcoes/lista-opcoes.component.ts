import { Component, input, output } from '@angular/core';
import { OpcaoDto } from '../../../interfaces/produto/opcoes-filtro.dto';
import { IconeComponent } from '../../icone/icone.component';

@Component({
  selector: 'app-lista-opcoes',
  imports: [IconeComponent],
  templateUrl: './lista-opcoes.component.html',
  styleUrl: './lista-opcoes.component.scss',
})
export class ListaOpcoesComponent {
  readonly opcoes = input.required<OpcaoDto[]>();
  readonly escolhida = input.required<string | null>();
  readonly escolher = output<string>();
}
