import { Component, input } from '@angular/core';
import { Params, RouterLink } from '@angular/router';
import { IconeComponent } from '../icone/icone.component';

export interface ItemTrilha {
  rotulo: string;
  link?: string;
  parametros?: Params;
}

@Component({
  selector: 'app-trilha',
  imports: [IconeComponent, RouterLink],
  templateUrl: './trilha.component.html',
  styleUrl: './trilha.component.scss',
})
export class TrilhaComponent {
  readonly itens = input.required<ItemTrilha[]>();
}
