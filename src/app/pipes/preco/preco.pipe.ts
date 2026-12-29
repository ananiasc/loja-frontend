import { CurrencyPipe } from '@angular/common';
import { LOCALE_ID, Pipe, PipeTransform, inject } from '@angular/core';
import { MOEDA } from '../../providers/locale/locale.provider';

@Pipe({ name: 'preco' })
export class PrecoPipe implements PipeTransform {
  private readonly moeda = new CurrencyPipe(inject(LOCALE_ID), MOEDA);

  transform(valor: number): string | null {
    return this.moeda.transform(
      valor,
      MOEDA,
      'symbol',
      Number.isInteger(valor) ? '1.0-0' : '1.2-2',
    );
  }
}
