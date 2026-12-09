# AncoraApp — Âncora

Aplicação de autocuidado em React, com API em Python/FastAPI e dados em PostgreSQL. O frontend e a API são servidos pela mesma origem em produção; a interface também pode ser instalada como PWA.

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

## Publicar na Vercel com Neon

O `vercel.json` configura o frontend Vite e a API FastAPI como serviços separados, encaminhando `/api/*` para o backend. Importe este repositório na Vercel e crie um projeto PostgreSQL novo no Neon; use a connection string do banco Neon como `DATABASE_URL` nas variáveis do serviço backend. Não use a URL do banco local nem copie dados locais sem revisar e autorizar a migração.

Configure também `COOKIE_SECURE=true` e `PUBLIC_BASE_URL` com o domínio HTTPS da aplicação. O login Google é opcional; para ativá-lo, configure `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` e `GOOGLE_REDIRECT_URI` como segredos no provedor. O callback deve ser `https://<domínio>/api/auth/google/callback`.

O plano gratuito do Neon tem limites de uso e armazenamento; consulte os termos atuais antes de criar o banco. A Vercel e o Neon exigem contas separadas. Não coloque connection strings nem credenciais no código ou no repositório.

## Privacidade e dados

Os registros de check-in, diário, âncoras, contatos de emergência e chat são associados à conta. Não envie `.env.local`, credenciais, cópias de banco ou dados pessoais ao GitHub.
