import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LinkVazioDirective } from '../../directives/link-vazio/link-vazio.directive';
import { IconeComponent } from '../icone/icone.component';

@Component({
  selector: 'app-cabecalho',
  imports: [IconeComponent, LinkVazioDirective, RouterLink],
  templateUrl: './cabecalho.component.html',
  styleUrl: './cabecalho.component.scss',
  host: { '(keydown.escape)': 'fecharTudo()' },
})
export class CabecalhoComponent {
  protected readonly menuAberto = signal(false);
  protected readonly buscaAberta = signal(false);

  protected alternarMenu(): void {
    this.buscaAberta.set(false);
    this.menuAberto.update((aberto) => !aberto);
  }

  protected alternarBusca(): void {
    this.menuAberto.set(false);
    this.buscaAberta.update((aberta) => !aberta);
  }

  protected fecharTudo(): void {
    this.menuAberto.set(false);
    this.buscaAberta.set(false);
  }
}
