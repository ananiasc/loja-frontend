import {
  CSP_NONCE,
  DOCUMENT,
  EnvironmentProviders,
  REQUEST_CONTEXT,
  inject,
  makeEnvironmentProviders,
  provideEnvironmentInitializer,
} from '@angular/core';

export interface ContextoRequisicao {
  nonce: string;
}

const obterNonce = (): string | null =>
  (inject(REQUEST_CONTEXT) as ContextoRequisicao | null)?.nonce ?? null;

export const provideNonceCsp = (): EnvironmentProviders =>
  makeEnvironmentProviders([
    { provide: CSP_NONCE, useFactory: obterNonce },
    provideEnvironmentInitializer(() => {
      const documento = inject(DOCUMENT);
      const nonce = inject(CSP_NONCE);
      documento.querySelectorAll('[nonce]').forEach((elemento) => {
        if (nonce) {
          elemento.setAttribute('nonce', nonce);
        } else {
          elemento.removeAttribute('nonce');
        }
      });
      documento.querySelector('[ngCspNonce]')?.removeAttribute('ngCspNonce');
    }),
  ]);
