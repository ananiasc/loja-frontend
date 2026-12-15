import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';
import {
  DEFAULT_CURRENCY_CODE,
  EnvironmentProviders,
  LOCALE_ID,
  makeEnvironmentProviders,
} from '@angular/core';

export const LOCALE = 'pt-BR';
export const MOEDA = 'BRL';

export const provideLocalePtBr = (): EnvironmentProviders => {
  registerLocaleData(localePt, LOCALE);
  return makeEnvironmentProviders([
    { provide: LOCALE_ID, useValue: LOCALE },
    { provide: DEFAULT_CURRENCY_CODE, useValue: MOEDA },
  ]);
};
