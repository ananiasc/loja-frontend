import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { BarraAvisoComponent } from '../barra-aviso/barra-aviso.component';
import { CabecalhoComponent } from '../cabecalho/cabecalho.component';
import { NewsletterComponent } from '../newsletter/newsletter.component';
import { RodapeComponent } from '../rodape/rodape.component';

@Component({
  selector: 'app-layout',
  imports: [
    BarraAvisoComponent,
    CabecalhoComponent,
    NewsletterComponent,
    RodapeComponent,
    RouterOutlet,
  ],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss',
})
export class LayoutComponent {}
