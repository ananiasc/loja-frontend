import type { Request, Response } from 'express';
import { paginaErro, paginaNaoEncontrada, recusarUrlMalformada } from './pagina-erro.middleware';

describe('páginas de erro', () => {
  const next = vi.fn();
  const res = {
    headersSent: false,
    status: vi.fn(),
    set: vi.fn(),
    type: vi.fn(),
    send: vi.fn(),
    destroy: vi.fn(),
  };
  const resposta = res as unknown as Response;
  const requisicao = (path: string) => ({ path }) as Request;
  const corpo = (): string => res.send.mock.calls[0][0];

  beforeEach(() => {
    vi.resetAllMocks();
    res.headersSent = false;
    [res.status, res.set, res.type].forEach((metodo) => metodo.mockReturnValue(res));
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => vi.restoreAllMocks());

  it('recusa URL malformada com 400', () => {
    recusarUrlMalformada(requisicao('/%E0%A4%A'), resposta, next);
    expect(res.status).toHaveBeenCalledExactlyOnceWith(400);
    expect(corpo()).toContain('Requisição inválida');
    expect(next).not.toHaveBeenCalled();
  });

  it('deixa passar URL válida', () => {
    recusarUrlMalformada(requisicao('/cal%C3%A7as'), resposta, next);
    expect(next).toHaveBeenCalledExactlyOnceWith();
    expect(res.send).not.toHaveBeenCalled();
  });

  it('responde 404 sem repetir o endereço pedido', () => {
    paginaNaoEncontrada(requisicao('/nao-existe'), resposta, next);
    expect(res.status).toHaveBeenCalledExactlyOnceWith(404);
    expect(corpo()).toContain('Página não encontrada');
    expect(corpo()).not.toContain('nao-existe');
  });

  it('responde 500 genérico e manda o detalhe só para o log', () => {
    const erro = new Error('segredo em /srv/loja/server.mjs');
    paginaErro(erro, requisicao('/'), resposta, next);
    expect(res.status).toHaveBeenCalledExactlyOnceWith(500);
    expect(res.set).toHaveBeenCalledWith('Cache-Control', 'no-store');
    expect(corpo()).toContain('Algo deu errado');
    expect(corpo()).not.toMatch(/segredo|\/srv|at /);
    expect(console.error).toHaveBeenCalledExactlyOnceWith(erro);
  });

  it('encerra a conexão quando a resposta já tinha começado', () => {
    res.headersSent = true;
    paginaErro(new Error(), requisicao('/'), resposta, next);
    expect(res.destroy).toHaveBeenCalledTimes(1);
    expect(res.send).not.toHaveBeenCalled();
  });
});
