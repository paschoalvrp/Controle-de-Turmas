import { sql, hashPassword } from './db';
import { type PerfilUsuario } from './auth';

export const DOCUMENTOS_STEPS = [
  'Conferência e Assinatura',
  'Assinatura CAF',
  'Assinatura Diretor',
  'Arquivo Armário',
  'Arquivo Inativo',
] as const;

export const SGSET_STEPS = [
  'Matricula Provisória',
  'Iniciar Turma',
  'Matricula Definitiva',
  'Impressão Diário',
  'Validação OPP',
  'Assinatura Docente',
  'Finalização',
  'Impressão da RMRF',
  'Validação da Turma',
  'Assinatura CAF',
  'Assinatura Diretor',
  'Arquivo Armário',
  'Arquivo Inativo',
] as const;

export type TipoFluxo = 'documentos' | 'sgset';

export function getStepsForFluxo(tipoFluxo: TipoFluxo): readonly string[] {
  return tipoFluxo === 'documentos' ? DOCUMENTOS_STEPS : SGSET_STEPS;
}

export interface Turma {
  id: string;
  curso: string;
  codigo_turma: string;
  data_inicio: string;
  data_criacao: string;
  responsavel_id: string;
  responsavel_nome: string;
  responsavel_sn: string;
  criado_por_id: string;
  criado_por_nome: string;
  criado_por_sn: string;
  autorizado_para_id: string | null;
  autorizado_para_nome: string | null;
  autorizado_para_sn: string | null;
  observacao: string | null;
  status_documentos: string;
  status_sgset: string;
  created_at: string;
}

export interface UsuarioOption {
  id: string;
  nome: string;
  sn: string;
  perfil: PerfilUsuario;
}

export interface LogOcorrencia {
  id: string;
  usuario_nome: string;
  usuario_sn: string;
  curso: string;
  codigo_turma: string;
  data_hora: string;
  tipo_fluxo: string;
  status_anterior: string | null;
  status_novo: string;
  observacao: string | null;
}

export async function listUsuarios(): Promise<UsuarioOption[]> {
  const rows = await sql`
    SELECT id, nome, sn, perfil FROM usuarios ORDER BY nome ASC
  `;
  return rows as UsuarioOption[];
}

export async function updateUsuarioPerfil(
  usuarioId: string,
  perfil: PerfilUsuario
): Promise<void> {
  await sql`
    UPDATE usuarios SET perfil = ${perfil} WHERE id = ${usuarioId}
  `;
}

export async function resetUsuarioSenha(
  usuarioId: string,
  novaSenha: string
): Promise<void> {
  const senhaHash = await hashPassword(novaSenha);
  await sql`
    UPDATE usuarios SET senha_hash = ${senhaHash} WHERE id = ${usuarioId}
  `;
}

export async function deleteUsuario(usuarioId: string): Promise<void> {
  try {
    await sql`
      DELETE FROM usuarios WHERE id = ${usuarioId}
    `;
  } catch {
    throw new Error(
      'Não é possível excluir este usuário pois existem turmas ou históricos vinculados a ele.'
    );
  }
}

export async function listTurmas(): Promise<Turma[]> {
  const rows = await sql`
    SELECT
      t.id,
      t.curso,
      t.codigo_turma,
      TO_CHAR(t.data_inicio, 'YYYY-MM-DD') AS data_inicio,
      TO_CHAR(t.created_at AT TIME ZONE 'America/Sao_Paulo', 'DD/MM/YYYY') AS data_criacao,
      t.responsavel_id,
      u_resp.nome AS responsavel_nome,
      u_resp.sn AS responsavel_sn,
      t.criado_por_id,
      u_cria.nome AS criado_por_nome,
      u_cria.sn AS criado_por_sn,
      t.autorizado_para_id,
      u_aut.nome AS autorizado_para_nome,
      u_aut.sn AS autorizado_para_sn,
      t.observacao,
      t.status_documentos,
      t.status_sgset,
      t.created_at
    FROM turmas t
    JOIN usuarios u_resp ON u_resp.id = t.responsavel_id
    JOIN usuarios u_cria ON u_cria.id = t.criado_por_id
    LEFT JOIN usuarios u_aut ON u_aut.id = t.autorizado_para_id
    ORDER BY t.created_at DESC
  `;
  return rows as Turma[];
}

export async function createTurma(params: {
  curso: string;
  codigo_turma: string;
  data_inicio: string;
  responsavel_id: string;
  observacao?: string;
}): Promise<Turma> {
  const codigo = params.codigo_turma.trim().toUpperCase();
  const existing = await sql`
    SELECT id FROM turmas WHERE UPPER(codigo_turma) = ${codigo} LIMIT 1
  `;
  if (existing.length > 0) {
    throw new Error('Já existe uma turma cadastrada com este código.');
  }

  const obs = params.observacao?.trim() || null;

  const inserted = await sql`
    INSERT INTO turmas (
      curso,
      codigo_turma,
      data_inicio,
      responsavel_id,
      criado_por_id,
      observacao,
      status_documentos,
      status_sgset
    )
    VALUES (
      ${params.curso.trim()},
      ${codigo},
      ${params.data_inicio},
      ${params.responsavel_id},
      ${params.responsavel_id},
      ${obs},
      'Conferência e Assinatura',
      'Matricula Provisória'
    )
    RETURNING id
  `;

  const turmaId = inserted[0].id as string;

  await sql`
    INSERT INTO historico_status (
      turma_id,
      tipo_fluxo,
      status_anterior,
      status_novo,
      usuario_id,
      curso_snapshot,
      codigo_turma_snapshot,
      observacao_snapshot
    )
    VALUES
      (${turmaId}, 'documentos', NULL, 'Conferência e Assinatura', ${params.responsavel_id}, ${params.curso.trim()}, ${codigo}, ${obs}),
      (${turmaId}, 'sgset', NULL, 'Matricula Provisória', ${params.responsavel_id}, ${params.curso.trim()}, ${codigo}, ${obs})
  `;

  const all = await listTurmas();
  const created = all.find((t) => t.id === turmaId);
  if (!created) {
    throw new Error('Turma criada, mas não foi possível carregá-la.');
  }
  return created;
}

export async function updateTurma(
  id: string,
  params: {
    curso: string;
    codigo_turma: string;
    data_inicio: string;
    responsavel_id: string;
    autorizado_para_id?: string | null;
    observacao?: string;
  }
): Promise<void> {
  const codigo = params.codigo_turma.trim().toUpperCase();
  const obs = params.observacao?.trim() || null;
  const autId = params.autorizado_para_id || null;

  await sql`
    UPDATE turmas
    SET
      curso = ${params.curso.trim()},
      codigo_turma = ${codigo},
      data_inicio = ${params.data_inicio},
      responsavel_id = ${params.responsavel_id},
      autorizado_para_id = ${autId},
      observacao = ${obs},
      updated_at = now()
    WHERE id = ${id}
  `;
}

export async function updateTurmaAutorizacao(
  turmaId: string,
  autorizadoParaId: string | null
): Promise<void> {
  await sql`
    UPDATE turmas
    SET autorizado_para_id = ${autorizadoParaId}, updated_at = now()
    WHERE id = ${turmaId}
  `;
}

export async function deleteTurma(
  turmaId: string,
  usuarioId: string
): Promise<void> {
  const rows = await sql`
    SELECT curso, codigo_turma, observacao FROM turmas WHERE id = ${turmaId} LIMIT 1
  `;
  if (rows.length > 0) {
    const t = rows[0];
    await sql`
      INSERT INTO historico_status (
        turma_id,
        tipo_fluxo,
        status_anterior,
        status_novo,
        usuario_id,
        curso_snapshot,
        codigo_turma_snapshot,
        observacao_snapshot
      )
      VALUES (
        ${turmaId},
        'documentos',
        NULL,
        'Turma excluída',
        ${usuarioId},
        ${t.curso as string},
        ${t.codigo_turma as string},
        ${(t.observacao as string | null) ?? null}
      )
    `;
  }
  await sql`
    DELETE FROM turmas WHERE id = ${turmaId}
  `;
}

export async function listLogsOcorrencias(): Promise<LogOcorrencia[]> {
  const rows = await sql`
    SELECT
      h.id,
      u.nome AS usuario_nome,
      u.sn AS usuario_sn,
      COALESCE(h.curso_snapshot, t.curso, '-') AS curso,
      COALESCE(h.codigo_turma_snapshot, t.codigo_turma, '-') AS codigo_turma,
      TO_CHAR(h.created_at AT TIME ZONE 'America/Sao_Paulo', 'DD/MM/YYYY HH24:MI') AS data_hora,
      h.tipo_fluxo,
      h.status_anterior,
      h.status_novo,
      COALESCE(h.observacao_snapshot, t.observacao) AS observacao
    FROM historico_status h
    JOIN usuarios u ON u.id = h.usuario_id
    LEFT JOIN turmas t ON t.id = h.turma_id
    ORDER BY h.created_at DESC
    LIMIT 100
  `;
  return rows as LogOcorrencia[];
}

export async function changeTurmaStatus(
  turmaId: string,
  tipoFluxo: TipoFluxo,
  currentStatus: string,
  direction: 'advance' | 'retreat',
  usuarioId: string
): Promise<string> {
  const steps = getStepsForFluxo(tipoFluxo);
  const currentIndex = steps.indexOf(currentStatus);
  if (currentIndex === -1) return currentStatus;

  const nextIndex = direction === 'advance' ? currentIndex + 1 : currentIndex - 1;
  if (nextIndex < 0 || nextIndex >= steps.length) {
    return currentStatus;
  }

  const nextStatus = steps[nextIndex];

  if (tipoFluxo === 'documentos') {
    await sql`
      UPDATE turmas
      SET status_documentos = ${nextStatus}, updated_at = now()
      WHERE id = ${turmaId}
    `;
  } else {
    await sql`
      UPDATE turmas
      SET status_sgset = ${nextStatus}, updated_at = now()
      WHERE id = ${turmaId}
    `;
  }

  const turmaRows = await sql`
    SELECT curso, codigo_turma, observacao FROM turmas WHERE id = ${turmaId} LIMIT 1
  `;
  const turmaInfo = turmaRows[0];

  await sql`
    INSERT INTO historico_status (
      turma_id,
      tipo_fluxo,
      status_anterior,
      status_novo,
      usuario_id,
      curso_snapshot,
      codigo_turma_snapshot,
      observacao_snapshot
    )
    VALUES (
      ${turmaId},
      ${tipoFluxo},
      ${currentStatus},
      ${nextStatus},
      ${usuarioId},
      ${(turmaInfo?.curso as string) ?? null},
      ${(turmaInfo?.codigo_turma as string) ?? null},
      ${(turmaInfo?.observacao as string | null) ?? null}
    )
  `;

  return nextStatus;
}
