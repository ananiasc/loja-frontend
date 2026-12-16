# loja-frontend

Site da loja para os clientes. Hoje tem só a página inicial, renderizada no servidor (SSR) e hidratada no navegador.

## Projetos da loja

A loja é formada por três repositórios que usam o mesmo banco PostgreSQL e o mesmo bucket de imagens (RustFS):

| projeto | o que é | porta local |
|---|---|---|
| [loja-backoffice](https://github.com/ananiasc/loja-backoffice) | painel administrativo (JSF/PrimeFaces): cadastra produtos, categorias, seções, estilos e bloqueia clientes; dono de todas as migrações do banco | 8080 |
| [loja-backend](https://github.com/ananiasc/loja-backend) | API REST usada pelo site: lê o catálogo, cadastra e autentica clientes e serve as imagens | 8081 |
| [loja-frontend](https://github.com/ananiasc/loja-frontend) (este repositório) | site da loja para os clientes (Angular com SSR) | 4200 |

Como se relacionam:

- O **backoffice** cria e altera a estrutura do banco (Flyway) e grava os dados do catálogo e as imagens no bucket.
- O **backend** não tem migrações: valida a estrutura criada pelo backoffice, lê o catálogo, grava só os clientes do
  site e entrega tudo ao site pela API.
- O **frontend** não acessa banco nem bucket: tudo passa pela API do backend, inclusive as imagens.

Para subir tudo localmente: banco e RustFS no ar, depois o backoffice (aplica as migrações), o backend e o site.

## Tecnologias

- Angular 22.3 (`@angular/ssr`, saída `server`, todas as rotas em `RenderMode.Server`)
- Express 5, no servidor do SSR
- TypeScript 6.0
- Vitest 5, com jsdom, nos testes
- Node `^22.22.3`, `^24.15.0` ou `>=26.0.0` (o mínimo exigido pelo Angular 22.3)

Textos em português, com locale `pt-BR` e preços em reais (`BRL`).

## Dependências

O site consome a API do `loja-backend`. O endereço fica em `src/app/environments` (`environment.ts` no build de
produção, `environment.dev.ts` no `npm start`), hoje `http://localhost:8081` nos dois.

- O backend precisa estar no ar antes de abrir o site. Sem ele, cada seção mostra o aviso de erro com
  "tentar novamente".
- A origem do site precisa estar em `LOJA_CORS_ORIGENS` do backend, variável obrigatória e sem valor padrão
  (ex.: `http://localhost:4200`; com o SSR na 4000, acrescente `http://localhost:4000`).
- As imagens vêm só pelo nome, de `/imagens/{nome}` do backend (pipe `urlImagem`). Imagem que falha some sem quebrar
  o layout (diretiva `appFalhaImagem`).

## Executar

```bash
npm install
npm start
```

Acesse http://localhost:4200. O `npm start` (`ng serve`) já renderiza no servidor e recarrega a cada alteração.

Build de produção e SSR:

```bash
npm run build
PORT=4000 npm run serve:ssr:loja-frontend
```

O build sai em `dist/loja-frontend` (`browser/` e `server/`). O servidor escuta na porta de `PORT`, 4000 se ela
não for informada.

## Estrutura

Pastas de `src/app`:

- `components`: componentes de tela, um por pasta (layout, cabeçalho, rodapé, página inicial e suas seções).
- `services`: chamadas à API, todas pelo `BaseService` (GET com tempo limite de 10 s).
- `interfaces`: DTOs da API e enums (`EstadoCarga`, `TipoSecao`).
- `pipes`: `urlImagem`, que monta o endereço da imagem no backend a partir do nome.
- `directives`: `appFalhaImagem` (esconde imagem que não carregou) e `appLinkVazio` (link sem destino).
- `providers`: locale `pt-BR`/`BRL` e o nonce da CSP repassado ao Angular no SSR.
- `middlewares`: middlewares Express do SSR (cabeçalhos de segurança e páginas de erro).
- `utils`: constantes (tempo limite, limite de produtos por seção, nome da imagem do topo).
- `environments`: endereço da API.

Seções da página inicial e o endpoint de cada uma:

| seção | componente | endpoint |
|---|---|---|
| topo (estatísticas e imagem) | `topo` | `GET /api/institucional` e `/imagens/topo.avif` |
| faixa de marcas | `faixa-marcas` | `GET /api/institucional` (mesma chamada do topo) |
| lista e ordem das seções | `homepage` | `GET /api/secoes` |
| seção de produtos | `secao-produtos` | `GET /api/secoes/{slug}/produtos?limite=4` |
| seção de estilos | `secao-estilos` | `GET /api/estilos` |
| seção de avaliações | `secao-avaliacoes` | `GET /api/avaliacoes` |

As seções abaixo do topo vêm na ordem devolvida por `/api/secoes` e só carregam ao entrar na tela (`@defer`).
Barra de aviso, cabeçalho, newsletter e rodapé são fixos e não chamam a API.

## Segurança

No SSR (`src/server.ts` e `middlewares/cabecalhos-seguranca`), toda resposta leva:

- `Content-Security-Policy` com nonce novo por requisição para os scripts; imagens e chamadas só do próprio site e
  da origem da API;
- `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` e
  `Strict-Transport-Security`;
- sem `X-Powered-By`.

URL malformada, página inexistente e erro no servidor devolvem páginas genéricas (400, 404 e 500), sem detalhe
interno (`middlewares/pagina-erro`).

## Testar

```bash
npm test -- --watch=false
```

Roda os testes de unidade no Vitest (`ng test`). Há testes de cada componente, serviço (endereço e parâmetros das
chamadas), pipe, diretiva, provider do nonce e middleware (cabeçalhos e páginas de erro).
