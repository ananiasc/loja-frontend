import type { ErrorRequestHandler, RequestHandler, Response } from 'express';

const MENSAGENS = {
  400: 'Requisição inválida',
  404: 'Página não encontrada',
  500: 'Algo deu errado',
} as const;

const responder = (res: Response, status: keyof typeof MENSAGENS): void => {
  const mensagem = MENSAGENS[status];
  res
    .status(status)
    .set('Cache-Control', 'no-store')
    .type('html')
    .send(
      `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${mensagem}</title></head>` +
        `<body><h1>${mensagem}</h1><p><a href="/">Voltar para a loja</a></p></body></html>`,
    );
};

export const recusarUrlMalformada: RequestHandler = (req, res, next) => {
  try {
    decodeURIComponent(req.path);
  } catch {
    console.error(`URL malformada: ${req.path}`);
    responder(res, 400);
    return;
  }
  next();
};

export const paginaNaoEncontrada: RequestHandler = (_req, res) => responder(res, 404);

export const paginaErro: ErrorRequestHandler = (erro, _req, res, _next) => {
  console.error(erro);
  if (res.headersSent) {
    res.destroy();
    return;
  }
  responder(res, 500);
};
