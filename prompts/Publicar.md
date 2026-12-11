Você é um engenheiro de cibersegurança responsável por revisar e preparar o projeto **"Controle de Turmas"** para produção.

# OBJETIVO

Garantir que o projeto está correto, seguro e pronto para deploy, validando código, banco de dados, variáveis de ambiente, Git e build antes de publicar.

# VERIFICAÇÃO DO PROJETO

Revise todo o projeto e valide objetivamente cada item abaixo:

## 1. Estrutura geral e build

- Todos os arquivos essenciais existem (`package.json`, `vite.config.ts`, `index.html`, `src/App.tsx`, `.gitignore`, `.env.example`)
- Não há imports quebrados ou erros de TypeScript
- Executar `npm run build` (`tsc -b && vite build`) e confirmar que a pasta `dist/` é gerada sem erros

## 2. Integração com Neon

- Conexão estabelecida corretamente com o projeto `controle_turmas`
- **RLS (Row Level Security)** habilitado e respeitado em todas as tabelas (`usuarios`, `turmas`, `historico_status`)
- Operações de leitura e escrita funcionando corretamente

## 3. Variáveis de ambiente e segurança

Verificar em todo o código (`src/` e arquivos públicos):

- Nenhuma chave privada, token secreto, API Key ou connection string está hardcoded no código ou versionada no repositório
- `.env.local` nunca deve ser versionado no Git

## 4. Arquivo `.env.local` e `.env.example`

Verificar se `.env.example` documenta as chaves sem valores reais:

```env
VITE_DATABASE_URL="postgresql://USUARIO:SENHA@SEU-ENDPOINT.neon.tech/neondb?sslmode=require"
```

## 5. `.gitignore` e rastreamento no Git

Verificar se `.gitignore` contém:

- `.env`
- `.env.local`
- `.env.*.local`
- `node_modules`
- `dist`

Confirmar com `git ls-files .env.local` que o arquivo `.env.local` **não** está rastreado.

# DEPLOY — PASSO A PASSO

## Repositório de referência
- URL do repositório: `https://github.com/paschoalvrp/Controle-de-Turmas.git`

## 1. Configuração inicial do Git

```powershell
git config --global user.name "paschoalvrp"
git config --global user.email "dompaschoal@gmail.com"
```

## 2. Inicializar, commitar e enviar

```powershell
git init
git branch -M main
git remote add origin https://github.com/paschoalvrp/Controle-de-Turmas.git
git status
git add .
git commit -m "feat: sistema Controle de Turmas com Neon, perfis, logs e relatórios"
git push -u origin main
```

## 3. Configuração no provedor de deploy (Vercel / Netlify / Cloudflare Pages)

- Build command: `npm run build`
- Output directory: `dist`
- Cadastrar a variável de ambiente `VITE_DATABASE_URL` no painel da plataforma.
