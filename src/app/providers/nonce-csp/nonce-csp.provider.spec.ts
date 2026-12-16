import { CSP_NONCE, DOCUMENT, REQUEST_CONTEXT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ContextoRequisicao, provideNonceCsp } from './nonce-csp.provider';

describe('provideNonceCsp', () => {
  let documento: Document;

  const iniciar = (contexto: ContextoRequisicao | null) => {
    TestBed.configureTestingModule({
      providers: [
        { provide: DOCUMENT, useValue: documento },
        { provide: REQUEST_CONTEXT, useValue: contexto },
        provideNonceCsp(),
      ],
    });
    return TestBed.inject(CSP_NONCE);
  };

  beforeEach(() => {
    documento = new DOMParser().parseFromString(
      `<script nonce="marcador" type="text/plain"></script>
       <app-root ngCspNonce="marcador"></app-root>
       <script nonce="marcador" src="main.js"></script>`,
      'text/html',
    );
  });

  it('troca o marcador do modelo pelo nonce da resposta', () => {
    expect(iniciar({ nonce: 'abc123' })).toBe('abc123');
    const scripts = Array.from(documento.querySelectorAll('script'));
    expect(scripts.map((script) => script.getAttribute('nonce'))).toEqual(['abc123', 'abc123']);
    expect(documento.documentElement.outerHTML).not.toContain('marcador');
  });

  it('sem requisição, não deixa nonce previsível na página', () => {
    expect(iniciar(null)).toBeNull();
    expect(documento.querySelector('[nonce], [ngCspNonce]')).toBeNull();
  });
});
