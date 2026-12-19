import { Component, computed, input, linkedSignal } from '@angular/core';
import { FalhaImagemDirective } from '../../directives/falha-imagem/falha-imagem.directive';
import { UrlImagemPipe } from '../../pipes/url-imagem/url-imagem.pipe';

@Component({
  selector: 'app-galeria-produto',
  imports: [FalhaImagemDirective, UrlImagemPipe],
  templateUrl: './galeria-produto.component.html',
  styleUrl: './galeria-produto.component.scss',
})
export class GaleriaProdutoComponent {
  readonly imagens = input.required<string[]>();
  readonly nome = input.required<string>();

  protected readonly escolhida = linkedSignal({
    source: this.imagens,
    computation: () => 0,
  });

  protected readonly principal = computed(() => this.imagens()[this.escolhida()] ?? null);
}
