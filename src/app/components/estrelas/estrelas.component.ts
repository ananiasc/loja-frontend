import { DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-estrelas',
  imports: [DecimalPipe],
  templateUrl: './estrelas.component.html',
  styleUrl: './estrelas.component.scss',
})
export class EstrelasComponent {
  readonly nota = input.required<number>();
  readonly mostrarValor = input(false);

  protected readonly estrelas = computed(() => {
    const metades = Math.round(Math.min(5, Math.max(0, this.nota())) * 2);
    const cheias = Array<boolean>(Math.floor(metades / 2)).fill(false);
    return metades % 2 ? [...cheias, true] : cheias;
  });
}
