# Prompt 1 — Base do projeto + Neon completo

Você vai criar o banco de dados para o sistema **Controle de Turmas** (controle de localização e andamento de documentos físicos e Sistema SGSET). Você tem acesso ao Neon via MCP e o projeto já foi criado com o nome de `"controle_turmas"`. Então pode e deve criar toda a estrutura diretamente via MCP, sem necessidade de copiar SQL manualmente.

Crie as seguintes tabelas com todos os campos abaixo:

## Tabela `usuarios`
- `id` (uuid, primary key, gerado automaticamente)
- `nome` (text, not null)
- `sn` (text, not null, unique — identificador do colaborador, ex.: `SN75841`)
- `senha_hash` (text, not null — senha de 6 dígitos)
- `created_at` (timestamp, gerado automaticamente)

## Tabela `turmas`
- `id` (uuid, primary key, gerado automaticamente)
- `curso` (text, not null)
- `codigo_turma` (text, not null, unique)
- `data_inicio` (date, not null)
- `responsavel_id` (uuid, foreign key → `usuarios.id`, not null)
- `status_documentos` (text, not null, default `'Em assinatura'`)
- `status_sgset` (text, not null, default `'Em assinatura'`)
- `created_at` (timestamp, gerado automaticamente)
- `updated_at` (timestamp, gerado automaticamente)

## Tabela `historico_status`
- `id` (uuid, primary key, gerado automaticamente)
- `turma_id` (uuid, foreign key → `turmas.id`, on delete cascade, not null)
- `tipo_fluxo` (text, not null — `'documentos'` ou `'sgset'`)
- `status_anterior` (text)
- `status_novo` (text, not null)
- `usuario_id` (uuid, foreign key → `usuarios.id`, not null)
- `created_at` (timestamp, gerado automaticamente)

Após criar todas as tabelas e relacionamentos, ative o Row Level Security (RLS) em todas as tabelas e configure as policies necessárias para que apenas usuários autenticados acessem e atualizem os registros.

Por fim, confirme que tudo foi criado corretamente listando as tabelas e seus campos.
