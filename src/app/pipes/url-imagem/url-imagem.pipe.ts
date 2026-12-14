import { Pipe, PipeTransform } from '@angular/core';
import { environment } from '../../environments/environment';

@Pipe({ name: 'urlImagem' })
export class UrlImagemPipe implements PipeTransform {
  transform(caminho: string): string {
    return `${environment.baseUrl}${caminho}`;
  }
}
