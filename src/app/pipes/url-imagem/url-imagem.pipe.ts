import { Pipe, PipeTransform } from '@angular/core';
import { environment } from '../../environments/environment';

@Pipe({ name: 'urlImagem' })
export class UrlImagemPipe implements PipeTransform {
  transform(nome: string): string {
    return `${environment.baseUrl}/imagens/${encodeURIComponent(nome)}`;
  }
}
