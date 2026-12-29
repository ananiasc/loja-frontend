import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FalhaImagemDirective } from '../../directives/falha-imagem/falha-imagem.directive';
import { ProdutoDto } from '../../interfaces/produto/produto.dto';
import { PrecoPipe } from '../../pipes/preco/preco.pipe';
import { UrlImagemPipe } from '../../pipes/url-imagem/url-imagem.pipe';
import { EstrelasComponent } from '../estrelas/estrelas.component';

@Component({
  selector: 'app-card-produto',
  imports: [EstrelasComponent, FalhaImagemDirective, PrecoPipe, RouterLink, UrlImagemPipe],
  templateUrl: './card-produto.component.html',
  styleUrl: './card-produto.component.scss',
})
export class CardProdutoComponent {
  readonly produto = input.required<ProdutoDto>();
}
