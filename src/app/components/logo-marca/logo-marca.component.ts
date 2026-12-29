import { Component, input } from '@angular/core';
import { FalhaImagemDirective } from '../../directives/falha-imagem/falha-imagem.directive';
import { MarcaDto } from '../../interfaces/marca/marca.dto';
import { UrlImagemPipe } from '../../pipes/url-imagem/url-imagem.pipe';

@Component({
  selector: 'app-logo-marca',
  imports: [FalhaImagemDirective, UrlImagemPipe],
  templateUrl: './logo-marca.component.html',
  styleUrl: './logo-marca.component.scss',
})
export class LogoMarcaComponent {
  readonly marca = input.required<MarcaDto>();
}
