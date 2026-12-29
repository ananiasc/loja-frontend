import { Component, input, output } from '@angular/core';
import { OpcaoDto } from '../../../interfaces/produto/opcoes-filtro.dto';
import { LIMITE_OPCOES_FILTRO } from '../../../utils/constants';
import { contemTexto } from '../../../utils/lista-texto';
import { IconeComponent } from '../../icone/icone.component';

@Component({
  selector: 'app-lista-opcoes',
  imports: [IconeComponent],
  templateUrl: './lista-opcoes.component.html',
  styleUrl: './lista-opcoes.component.scss',
})
export class ListaOpcoesComponent {
  readonly opcoes = input.required<OpcaoDto[]>();
  readonly marcadas = input.required<string[]>();
  readonly alternar = output<string>();

  protected marcada(slug: string): boolean {
    return contemTexto(this.marcadas(), slug);
  }

  protected bloqueada(slug: string): boolean {
    return this.marcadas().length >= LIMITE_OPCOES_FILTRO && !this.marcada(slug);
  }
}
