import type { ErrorRequestHandler, RequestHandler, Response } from 'express';

const MENSAGENS = {
  400: 'Bad request',
  404: 'Page not found',
  500: 'Something went wrong',
} as const;

const responder = (res: Response, status: keyof typeof MENSAGENS): void => {
  const mensagem = MENSAGENS[status];
  res
    .status(status)
    .set('Cache-Control', 'no-store')
    .type('html')
    .send(
      `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>${mensagem}</title></head>` +
        `<body><h1>${mensagem}</h1><p><a href="/">Back to the store</a></p></body></html>`,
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
