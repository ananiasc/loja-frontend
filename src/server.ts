import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join } from 'node:path';
import { cabecalhosSeguranca } from './app/middlewares/cabecalhos-seguranca/cabecalhos-seguranca.middleware';
import {
  paginaErro,
  paginaNaoEncontrada,
  recusarUrlMalformada,
} from './app/middlewares/pagina-erro/pagina-erro.middleware';
import { ContextoRequisicao } from './app/providers/nonce-csp/nonce-csp.provider';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

app.disable('x-powered-by');
app.use(cabecalhosSeguranca);
app.use(recusarUrlMalformada);

app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

app.use(async (req, res, next) => {
  const contexto: ContextoRequisicao = { nonce: res.locals['nonce'] };
  const resposta = await angularApp.handle(req, contexto);
  if (!resposta || resposta.status === 404) {
    next();
    return;
  }
  const completa = resposta.body ? new Response(await resposta.arrayBuffer(), resposta) : resposta;
  res.set('Cache-Control', 'private, no-cache');
  await writeResponseToNodeResponse(completa, res);
});

app.use(paginaNaoEncontrada);
app.use(paginaErro);

if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }

    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);
