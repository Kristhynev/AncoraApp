# AncoraApp — Âncora

Aplicação de autocuidado em React, com API em Python/FastAPI e dados em PostgreSQL. O frontend e a API são servidos pela mesma origem em produção; a interface também pode ser instalada como PWA.

## Executar localmente

1. Copie `.env.example` para `.env.local` e configure `DATABASE_URL` para um banco PostgreSQL local.
2. Instale as dependências do frontend:

   ```powershell
   npm.cmd install
   ```

3. Crie o ambiente Python e instale as dependências:

   ```powershell
   python -m venv .venv
   .\.venv\Scripts\python.exe -m pip install -r requirements.txt
   ```

4. Inicie a API e o frontend em terminais separados:

   ```powershell
   .\.venv\Scripts\python.exe -m uvicorn backend.main:app --reload --port 8000
   npm.cmd run dev
   ```

   Abra a URL exibida pelo Vite. Durante o desenvolvimento, as chamadas `/api` são encaminhadas para a API na porta 8000.

Para validar ou compilar o frontend, use `npm.cmd run typecheck`, `npm.cmd run lint` e `npm.cmd run build`. Para servir o build de produção localmente, compile com `npm.cmd run build` e inicie a API com `.\.venv\Scripts\python.exe -m uvicorn backend.main:app --host 0.0.0.0 --port 8000`.

## Login do Google

Configure `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` e `GOOGLE_REDIRECT_URI` como variáveis de ambiente. O endereço de callback deve ser `/api/auth/google/callback` no mesmo domínio do app. Não coloque credenciais no código nem no repositório.

## Render

`render.yaml` descreve o serviço web, o health check e o banco PostgreSQL. Configure `PUBLIC_BASE_URL` com a URL HTTPS do serviço e os segredos do Google no painel do Render. A implantação cria recursos no provedor e o banco escolhido tem custo e retenção próprios; revise os valores e a política de backup antes de provisionar.

## Privacidade e dados

Os registros de check-in, diário, âncoras, contatos de emergência e chat são associados à conta. Não envie `.env.local`, credenciais, cópias de banco ou dados pessoais ao GitHub.
