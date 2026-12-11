# Especificação do Sistema — Controle de Turmas

## 1. Visão Geral
Sistema para controle de localização e rastreabilidade de documentos de turmas, cobrindo dois fluxos independentes:
1. **Documentos (físicos)**
2. **Sistema SGSET**

O objetivo é eliminar a falta de visibilidade sobre onde cada documento se encontra (se está em assinatura, com o CAF, com o Diretor, arquivado no armário, na caixa ou encerrado) e quem é o responsável atual.

---

## 2. Stack Tecnológica
- **Frontend:** React + Vite + TypeScript
- **Estilização:** Tailwind CSS + Shadcn/UI
- **Banco de Dados & Auth:** Neon (PostgreSQL) via MCP

---

## 3. Modelo de Dados (Neon PostgreSQL)

### Tabela `usuarios`
- `id` (uuid, PK, gerado automaticamente)
- `nome` (text, not null)
- `sn` (text, not null, unique — ex.: `SN75841`)
- `senha_hash` (text, not null — senha numérica/alfanumérica de 6 dígitos)
- `created_at` (timestamp, gerado automaticamente)

### Tabela `turmas`
- `id` (uuid, PK, gerado automaticamente)
- `curso` (text, not null)
- `codigo_turma` (text, not null, unique)
- `data_inicio` (date, not null)
- `responsavel_id` (uuid, FK → `usuarios.id`, not null)
- `status_documentos` (text, not null, default `'Em assinatura'`)
- `status_sgset` (text, not null, default `'Em assinatura'`)
- `created_at` (timestamp, gerado automaticamente)
- `updated_at` (timestamp, gerado automaticamente)

### Tabela `historico_status` (rastreabilidade)
- `id` (uuid, PK, gerado automaticamente)
- `turma_id` (uuid, FK → `turmas.id`, on delete cascade)
- `tipo_fluxo` (text, not null — `'documentos'` ou `'sgset'`)
- `status_anterior` (text)
- `status_novo` (text, not null)
- `usuario_id` (uuid, FK → `usuarios.id`, not null)
- `created_at` (timestamp, gerado automaticamente)

---

## 4. Fluxo de Status (Documentos e Sistema SGSET)
Ambos os fluxos possuem as mesmas 6 etapas em ordem linear:

1. `Em assinatura` *(status inicial automático ao cadastrar a turma)*
2. `Assinatura CAF`
3. `Assinatura Diretor`
4. `Arquivo armário`
5. `Arquivo Caixa`
6. `Encerrada`

### Regras de Interface e Avanço
- Ao cadastrar uma turma, tanto `status_documentos` quanto `status_sgset` iniciam automaticamente em **`Em assinatura`**.
- Na tela de **Manutenção da turma**, cada fluxo exibe a barra de etapas com o ícone de avançar (`>>>`).
- **Regra visual:**
  - Etapas concluídas / atual: cor **azul (habilitado)**.
  - Etapas futuras: cor **cinza (desabilitado)**.

---

## 5. Telas e Funcionalidades

### 5.1. Primeiro Acesso (Cadastro)
- Campos: `Nome`, `Sn` (ex.: `SN75841`), `Senha` (6 dígitos) e `Confirmar senha`.
- Salva o usuário na tabela `usuarios` e redireciona para o Menu Principal.

### 5.2. Login
- Campos: `Sn` e `Senha` (6 dígitos).
- Mantém sessão ativa; se já estiver logado, redireciona direto para o Menu Principal.

### 5.3. Menu Principal (Dashboard)
- **Dashboard:** Card/indicador com o **número total de turmas cadastradas**.
- **Atalhos:**
  - Cadastro da turma
  - Manutenção da turma
  - Consulta
  - Relatório *(em elaboração)*

### 5.4. Cadastro da Turma
- Campos: `Curso`, `Código da turma`, `Data início`.
- Define automaticamente o usuário logado como responsável inicial e os status iniciais como `Em assinatura`.

### 5.5. Manutenção da Turma
- Alteração das informações da turma (`Curso`, `Código da turma`, `Data início`).
- Alteração do responsável da turma.
- Alteração de status via ícone avançar (`>>>`) para **Documentos** e **Sistema SGSET**.

### 5.6. Consulta
- Filtros por: `Curso`, `Código da turma`, `Data início` e `Responsável pelo cadastro`.
- Exibe todos os dados da turma e os status atuais (`Documentos` e `Sistema SGSET`).

### 5.7. Relatório
- Seção marcada como **em elaboração** (com botão **Voltar** para o Menu Principal).
