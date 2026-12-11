# Prompt 2 — Autenticação

Vamos criar a autenticação do sistema **Controle de Turmas**. O sistema deve permitir que um colaborador faça o cadastro no primeiro acesso e realize login usando seu `Sn` (ex.: `SN75841`) e uma senha de 6 dígitos.

## Tela de Login
- Campo de `Sn` (ex.: `SN75841`)
- Campo de senha (6 dígitos)
- Botão "Entrar"
- Link "Primeiro acesso? Cadastre-se"

## Tela de Cadastro (Primeiro Acesso)
- Campo de Nome completo
- Campo de `Sn` (ex.: `SN75841`)
- Campo de senha (exatamente 6 dígitos)
- Campo de confirmar senha
- Botão "Criar conta"
- Link "Já tem conta? Faça login"

## Regras importantes
- Após o cadastro, salvar `nome`, `sn` e `senha_hash` na tabela `usuarios` do Neon
- Após o login bem-sucedido, redirecionar para o Menu Principal (Dashboard com o total de turmas cadastradas)
- Se o login falhar, exibir mensagem de erro clara e amigável
- A senha deve ter exatamente 6 dígitos
- Manter a sessão ativa para que o usuário não precise fazer login toda vez que abrir o sistema
- Se já estiver logado e tentar acessar a tela de login, redirecionar direto para o Menu Principal

## Stack
- React + Vite
- TypeScript
- Tailwind CSS
- Shadcn/UI
- Neon (PostgreSQL)

## Design
- Visual limpo, moderno e profissional
- Cores predominantes azul e branco (alinhado ao padrão visual dos status habilitados em azul e desabilitados em cinza)
- Logo com o texto "Controle de Turmas" no topo de ambas as telas
