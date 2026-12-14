import { Component, signal } from '@angular/core';
import { LinkVazioDirective } from '../../directives/link-vazio/link-vazio.directive';
import { IconeComponent } from '../icone/icone.component';

@Component({
  selector: 'app-barra-aviso',
  imports: [IconeComponent, LinkVazioDirective],
  templateUrl: './barra-aviso.component.html',
  styleUrl: './barra-aviso.component.scss',
})
export class BarraAvisoComponent {
  protected readonly visivel = signal(true);
}
