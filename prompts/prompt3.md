# Prompt 3 — Módulos Operacionais, Segurança, Relatório e Administrador do Sistema

Vamos implementar os módulos completos do sistema **Controle de Turmas** conectados ao banco Neon (`controle_turmas`), seguindo o padrão visual azul e branco com React + Vite + TypeScript + Tailwind CSS.

## 1. Controle de Acesso e Perfis
- **Sem autocadastro na tela de Login:** apenas administradores autenticados podem cadastrar novos usuários.
- **Perfis de usuário (`usuarios.perfil`):**
  - `operador`: acessa todos os módulos operacionais (**Cadastro da Turma**, **Manutenção da Turma**, **Consulta** e **Relatório**), sem acesso ao módulo **Administrador do Sistema**.
  - `administrador` (ex.: `SN75841` — Vanderson Real Paschoal): acesso completo, incluindo **Administrador do Sistema**.

## 2. Menu Principal (Dashboard)
- Exibir card com o **Total de Turmas Cadastradas** no Neon.
- Botões de navegação para:
  - **Cadastro da Turma**
  - **Manutenção da Turma**
  - **Consulta**
  - **Relatório**
  - **Administrador do Sistema** *(visível apenas para administradores)*

## 3. Cadastro da Turma
- Campos: `Curso`, `Código da turma`, `Data início` e `Observação` (opcional).
- **Data da criação** gerada automaticamente (`created_at`).
- Registra `criado_por_id` e `responsavel_id` com o usuário logado.
- Inicia automaticamente **Documentos** e **Sistema SGSET** com status `Em assinatura` e grava os registros iniciais em `historico_status`.

## 4. Manutenção da Turma
- **Bloqueio de segurança:** apenas o criador da turma (`criado_por_id`), o usuário autorizado (`autorizado_para_id`) ou um `administrador` pode editar dados, avançar ou retroceder status.
- Edição de `Curso`, `Código da turma`, `Data início`, `Responsável da turma`, `Alteração de usuário` (autorizar outro usuário a alterar a turma) e `Observação`.
- Dois fluxos independentes (**Documentos** e **Sistema SGSET**) com as 6 etapas:
  `[ Em assinatura ] [ Assinatura CAF ] [ Assinatura Diretor ] [ Arquivo armário ] [ Arquivo Caixa ] [ Encerrada ]`
- Botões **`<<< Retroceder`** e **`Avançar >>>`** em ambos os fluxos:
  - Etapas concluídas / atual em **azul (habilitado)**; etapas futuras em **cinza (desabilitado)**.

## 5. Consulta
- Todos os usuários podem pesquisar todas as turmas.
- Filtros por `Curso`, `Código da Turma`, `Data Início` e `Responsável`.
- Exibição de todos os dados e status atuais (`Documentos` e `Sistema SGSET`).

## 6. Relatório
- Exibir todos os dados da turma:
  - `Data da Criação`
  - `Curso`
  - `Código da Turma`
  - `Data de Início`
  - `Usuário que criou a Turma`
  - Status de `Documentos`, `SGSET` e `Observação`
- Botão **Emitir / Imprimir**.

## 7. Administrador do Sistema
- **Cadastrar Novo Usuário:** `Nome completo`, `Sn`, `Perfil` (`Operador` ou `Administrador`), `Senha (6 dígitos)` e `Confirmar senha`.
- **Resetar Senha ou Excluir Usuário:** ao informar o `Sn`, exibir automaticamente o **Nome completo** e perfil para confirmar o reset de senha (6 dígitos) ou exclusão do usuário.
- **Perfis de Usuários:** alterar perfil de usuários existentes entre `Operador` e `Administrador`.
- **Liberar Turma para Outro Usuário:** definir `autorizado_para_id` em qualquer turma.
- **Manutenção Administrativa:** voltar status (`<<<`), avançar (`>>>`) e **Excluir Turma** (com confirmação), independente do usuário criador.
- **Logs de Ocorrências e Alterações:** tabela exibindo `Nome do usuário`, `Curso`, `Turma`, `Data e horário` e `Observação` (fluxo, transição de status e observação da turma), preservando os logs com snapshots mesmo após exclusão da turma ou remoção da observação (`ON DELETE SET NULL`).
