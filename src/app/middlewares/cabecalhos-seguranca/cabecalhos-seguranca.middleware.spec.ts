import type { Request, Response } from 'express';
import { environment } from '../../environments/environment';
import { cabecalhosSeguranca } from './cabecalhos-seguranca.middleware';

describe('cabecalhosSeguranca', () => {
  const executar = () => {
    const cabecalhos: Record<string, string> = {};
    const locals: Record<string, string> = {};
    const next = vi.fn();
    const res = { locals, set: (valores: object) => Object.assign(cabecalhos, valores) };
    cabecalhosSeguranca({} as Request, res as unknown as Response, next);
    expect(next).toHaveBeenCalledExactlyOnceWith();
    const politica = new Map(
      cabecalhos['Content-Security-Policy'].split('; ').map((diretiva) => {
        const [nome, ...valores] = diretiva.split(' ');
        return [nome, valores.join(' ')];
      }),
    );
    return { cabecalhos, politica, nonce: locals['nonce'] };
  };

  it('define a política de conteúdo com a origem da API do ambiente', () => {
    const { politica, nonce } = executar();
    const origemApi = new URL(environment.baseUrl).origin;
    expect(Object.fromEntries(politica)).toEqual({
      'default-src': "'self'",
      'script-src': `'self' 'nonce-${nonce}'`,
      'style-src': "'self' 'unsafe-inline'",
      'img-src': `'self' data: ${origemApi}`,
      'connect-src': `'self' ${origemApi}`,
      'font-src': "'self'",
      'object-src': "'none'",
      'base-uri': "'self'",
      'form-action': "'self'",
      'frame-ancestors': "'none'",
    });
  });

  it('gera um nonce aleatório de 128 bits por resposta', () => {
    const nonces = Array.from({ length: 50 }, () => executar().nonce);
    expect(new Set(nonces).size).toBe(50);
    nonces.forEach((nonce) => expect(nonce).toMatch(/^[A-Za-z0-9+/]{22}==$/));
  });

  it('define os demais cabeçalhos', () => {
    expect(executar().cabecalhos).toMatchObject({
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
      'Strict-Transport-Security': 'max-age=31536000',
    });
  });
});
