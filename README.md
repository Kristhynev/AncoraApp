# AncoraApp — Âncora

Aplicação de autocuidado em React, com API em Python/FastAPI e dados em PostgreSQL. O frontend pode ser publicado como site estático no GitHub Pages; a interface também pode ser instalada como PWA.

## Executar localmente

1. Copie `.env.example` para `.env.local` e configure `DATABASE_URL` para um banco PostgreSQL local.
2. Instale as dependências do frontend:

   ```powershell
   npm.cmd --prefix frontend install
   ```

3. Crie o ambiente Python e instale as dependências:

   ```powershell
   python -m venv .venv
   .\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
   ```

4. Inicie a API e o frontend em terminais separados:

   ```powershell
   .\.venv\Scripts\python.exe -m uvicorn backend.main:app --reload --port 8000
   npm.cmd --prefix frontend run dev
   ```

   Abra a URL exibida pelo Vite. Durante o desenvolvimento, as chamadas `/api` são encaminhadas para a API na porta 8000.

Para validar ou compilar o frontend, use `npm.cmd --prefix frontend run typecheck`, `npm.cmd --prefix frontend run lint` e `npm.cmd --prefix frontend run build`. Para servir o build de produção localmente, compile com `npm.cmd --prefix frontend run build` e inicie a API com `.\.venv\Scripts\python.exe -m uvicorn backend.main:app --host 0.0.0.0 --port 8000`.

## Login do Google

Configure `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` e `GOOGLE_REDIRECT_URI` como variáveis de ambiente. O endereço de callback deve ser `/api/auth/google/callback` no mesmo domínio do app. Não coloque credenciais no código nem no repositório.

## Publicar no GitHub Pages, Render e Neon

O GitHub Pages hospeda somente o frontend estático; a API FastAPI e o PostgreSQL precisam de serviços separados. O arquivo `render.yaml` prepara a API para o Render. Crie um banco PostgreSQL no Neon e configure a connection string como `DATABASE_URL` no serviço Render. Não use a URL do banco local nem copie dados locais sem revisar e autorizar a migração.

No GitHub, habilite Pages com a origem **GitHub Actions**. Adicione a variável de repositório `VITE_API_BASE_URL` com a URL HTTPS pública do serviço Render (sem `/` no final); o workflow `.github/workflows/deploy-pages.yml` publica o build a cada push em `main`. No Render, configure `PUBLIC_BASE_URL` com a URL pública da API e mantenha `COOKIE_SECURE=true`. O `FRONTEND_URL` e `FRONTEND_ORIGINS` no `render.yaml` correspondem ao endereço Pages deste repositório.

O login Google é opcional. Para ativá-lo, configure `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` e `GOOGLE_REDIRECT_URI` no Render; o callback deve ser `<URL pública da API>/api/auth/google/callback`. O app Pages e a API Render ficam em domínios diferentes: a API usa CORS com credenciais e cookies `SameSite=None`, mas navegadores que bloqueiam cookies de terceiros podem impedir login e persistência de sessão. Um domínio próprio compartilhado entre frontend e API é necessário para evitar essa limitação de forma confiável.

GitHub Pages, Render e Neon exigem contas separadas e seus planos gratuitos têm limites; consulte os termos atuais antes de criar os serviços. Não coloque connection strings nem credenciais no código ou no repositório.

## Privacidade e dados

Os registros de check-in, diário, âncoras, contatos de emergência e chat são associados à conta. Não envie `.env.local`, credenciais, cópias de banco ou dados pessoais ao GitHub.
