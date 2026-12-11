import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ShieldCheck,
  UserCog,
  UserPlus,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Trash2,
  ChevronsLeft,
  ChevronsRight,
  History,
  Wrench,
} from 'lucide-react';
import { type PerfilUsuario, registerUser } from '../lib/auth';
import {
  getStepsForFluxo,
  type TipoFluxo,
  type Turma,
  type UsuarioOption,
  type LogOcorrencia,
  listTurmas,
  listUsuarios,
  listLogsOcorrencias,
  updateUsuarioPerfil,
  resetUsuarioSenha,
  deleteUsuario,
  updateTurmaAutorizacao,
  changeTurmaStatus,
  deleteTurma,
} from '../lib/turmas';

interface AdminSistemaProps {
  usuarioId: string;
  onBack: () => void;
}

export function AdminSistema({ usuarioId, onBack }: AdminSistemaProps) {
  const [usuarios, setUsuarios] = useState<UsuarioOption[]>([]);
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [logs, setLogs] = useState<LogOcorrencia[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTurmaId, setSelectedTurmaId] = useState('');
  const [selectedUserId, setSelectedUserId] = useState('');
  const [savingAuth, setSavingAuth] = useState(false);
  const [changingStatus, setChangingStatus] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Novo usuário
  const [novoNome, setNovoNome] = useState('');
  const [novoSn, setNovoSn] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [novoPerfil, setNovoPerfil] = useState<PerfilUsuario>('operador');
  const [criandoUsuario, setCriandoUsuario] = useState(false);

  // Resetar senha / Excluir usuário por Sn
  const [buscaSn, setBuscaSn] = useState('');
  const [novaSenhaReset, setNovaSenhaReset] = useState('');
  const [processandoUsuario, setProcessandoUsuario] = useState(false);

  useEffect(() => {
    Promise.all([listUsuarios(), listTurmas(), listLogsOcorrencias()])
      .then(([uData, tData, lData]) => {
        setUsuarios(uData);
        setTurmas(tData);
        setLogs(lData);
        if (tData.length > 0) {
          setSelectedTurmaId(tData[0].id);
          setSelectedUserId(tData[0].autorizado_para_id ?? '');
        }
      })
      .catch(() => setError('Erro ao carregar dados administrativos.'))
      .finally(() => setLoading(false));
  }, []);

  async function handlePerfilChange(usuarioId: string, perfil: PerfilUsuario) {
    setError(null);
    setSuccess(null);
    try {
      await updateUsuarioPerfil(usuarioId, perfil);
      setUsuarios((prev) =>
        prev.map((u) => (u.id === usuarioId ? { ...u, perfil } : u))
      );
      setSuccess('Perfil do usuário atualizado com sucesso.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar perfil.');
    }
  }

  async function handleCriarUsuario(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!novoNome.trim() || !novoSn.trim()) {
      setError('Informe o nome completo e o Sn do novo usuário.');
      return;
    }
    if (novaSenha.length !== 6) {
      setError('A senha deve ter exatamente 6 dígitos.');
      return;
    }
    if (novaSenha !== confirmarSenha) {
      setError('As senhas não coincidem.');
      return;
    }

    setCriandoUsuario(true);
    try {
      const created = await registerUser(novoNome, novoSn, novaSenha, novoPerfil);
      const updatedUsers = await listUsuarios();
      setUsuarios(updatedUsers);
      setNovoNome('');
      setNovoSn('');
      setNovaSenha('');
      setConfirmarSenha('');
      setNovoPerfil('operador');
      setSuccess(
        `Usuário "${created.nome}" (${created.sn}) cadastrado como ${
          created.perfil === 'administrador' ? 'Administrador' : 'Operador'
        }.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao cadastrar usuário.');
    } finally {
      setCriandoUsuario(false);
    }
  }

  async function handleLiberarTurma() {
    if (!selectedTurmaId) return;
    setError(null);
    setSuccess(null);
    setSavingAuth(true);
    try {
      await updateTurmaAutorizacao(selectedTurmaId, selectedUserId || null);
      const updated = await listTurmas();
      setTurmas(updated);
      setSuccess('Permissão de alteração da turma atualizada com sucesso.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao liberar turma.');
    } finally {
      setSavingAuth(false);
    }
  }

  async function handleAdminStatusChange(
    turma: Turma,
    tipoFluxo: TipoFluxo,
    direction: 'advance' | 'retreat'
  ) {
    setError(null);
    setSuccess(null);
    const currentStatus =
      tipoFluxo === 'documentos' ? turma.status_documentos : turma.status_sgset;

    setChangingStatus(`${tipoFluxo}-${direction}`);
    try {
      const nextStatus = await changeTurmaStatus(
        turma.id,
        tipoFluxo,
        currentStatus,
        direction,
        usuarioId
      );
      setTurmas((prev) =>
        prev.map((t) =>
          t.id === turma.id
            ? {
                ...t,
                status_documentos:
                  tipoFluxo === 'documentos' ? nextStatus : t.status_documentos,
                status_sgset: tipoFluxo === 'sgset' ? nextStatus : t.status_sgset,
              }
            : t
        )
      );
      const updatedLogs = await listLogsOcorrencias();
      setLogs(updatedLogs);
      setSuccess(
        `Status de ${tipoFluxo === 'documentos' ? 'Documentos' : 'Sistema SGSET'} da turma "${turma.codigo_turma}" alterado para "${nextStatus}".`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao alterar status.');
    } finally {
      setChangingStatus(null);
    }
  }

  async function handleDeleteTurma(turma: Turma) {
    if (
      !window.confirm(
        `Tem certeza que deseja excluir a turma "${turma.codigo_turma} — ${turma.curso}"? Esta ação não pode ser desfeita.`
      )
    ) {
      return;
    }

    setError(null);
    setSuccess(null);
    setDeletingId(turma.id);
    try {
      await deleteTurma(turma.id, usuarioId);
      const remaining = turmas.filter((t) => t.id !== turma.id);
      setTurmas(remaining);
      if (remaining.length > 0) {
        setSelectedTurmaId(remaining[0].id);
        setSelectedUserId(remaining[0].autorizado_para_id ?? '');
      } else {
        setSelectedTurmaId('');
        setSelectedUserId('');
      }
      const updatedLogs = await listLogsOcorrencias();
      setLogs(updatedLogs);
      setSuccess(`Turma "${turma.codigo_turma}" excluída com sucesso.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir turma.');
    } finally {
      setDeletingId(null);
    }
  }

  const selectedTurma = turmas.find((t) => t.id === selectedTurmaId) ?? null;
  const usuarioEncontrado =
    buscaSn.trim().length > 0
      ? usuarios.find(
          (u) => u.sn.toUpperCase() === buscaSn.trim().toUpperCase()
        ) ?? null
      : null;

  async function handleResetSenha() {
    if (!usuarioEncontrado) return;
    setError(null);
    setSuccess(null);

    if (novaSenhaReset.length !== 6) {
      setError('A nova senha deve ter exatamente 6 dígitos.');
      return;
    }

    if (
      !window.confirm(
        `Confirma o reset de senha para "${usuarioEncontrado.nome}" (${usuarioEncontrado.sn})?`
      )
    ) {
      return;
    }

    setProcessandoUsuario(true);
    try {
      await resetUsuarioSenha(usuarioEncontrado.id, novaSenhaReset);
      setNovaSenhaReset('');
      setSuccess(
        `Senha de "${usuarioEncontrado.nome}" (${usuarioEncontrado.sn}) alterada com sucesso.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao resetar senha.');
    } finally {
      setProcessandoUsuario(false);
    }
  }

  async function handleExcluirUsuario() {
    if (!usuarioEncontrado) return;
    setError(null);
    setSuccess(null);

    if (usuarioEncontrado.id === usuarioId) {
      setError('Você não pode excluir o seu próprio usuário enquanto está logado.');
      return;
    }

    if (
      !window.confirm(
        `Confirma a EXCLUSÃO do usuário "${usuarioEncontrado.nome}" (${usuarioEncontrado.sn})? Esta ação não pode ser desfeita.`
      )
    ) {
      return;
    }

    setProcessandoUsuario(true);
    try {
      await deleteUsuario(usuarioEncontrado.id);
      setUsuarios((prev) => prev.filter((u) => u.id !== usuarioEncontrado.id));
      setBuscaSn('');
      setNovaSenhaReset('');
      setSuccess(
        `Usuário "${usuarioEncontrado.nome}" (${usuarioEncontrado.sn}) excluído com sucesso.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir usuário.');
    } finally {
      setProcessandoUsuario(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Administrador do Sistema
            </h2>
            <p className="text-sm text-slate-500">
              Gerencie perfis de usuários e libere turmas para alteração.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2.5 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <span>{success}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Carregando...
        </div>
      ) : (
        <>
          <form
            onSubmit={handleCriarUsuario}
            className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="mb-4 flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-blue-600" />
              <h3 className="text-base font-semibold text-slate-900">
                Cadastrar Novo Usuário
              </h3>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Nome completo
                </label>
                <input
                  type="text"
                  value={novoNome}
                  onChange={(e) => setNovoNome(e.target.value)}
                  placeholder="Nome do colaborador"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Sn
                </label>
                <input
                  type="text"
                  value={novoSn}
                  onChange={(e) => setNovoSn(e.target.value)}
                  placeholder="Ex.: SN12345"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 uppercase placeholder:normal-case focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Perfil
                </label>
                <select
                  value={novoPerfil}
                  onChange={(e) => setNovoPerfil(e.target.value as PerfilUsuario)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="operador">Operador</option>
                  <option value="administrador">Administrador</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Senha (6 dígitos)
                </label>
                <input
                  type="password"
                  maxLength={6}
                  value={novaSenha}
                  onChange={(e) => setNovaSenha(e.target.value)}
                  placeholder="••••••"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Confirmar senha
                </label>
                <input
                  type="password"
                  maxLength={6}
                  value={confirmarSenha}
                  onChange={(e) => setConfirmarSenha(e.target.value)}
                  placeholder="••••••"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="sm:col-span-2 pt-1">
                <button
                  type="submit"
                  disabled={criandoUsuario}
                  className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
                >
                  <UserPlus className="h-4 w-4" />
                  {criandoUsuario ? 'Cadastrando...' : 'Cadastrar Usuário'}
                </button>
              </div>
            </div>
          </form>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-blue-600" />
              <h3 className="text-base font-semibold text-slate-900">
                Resetar Senha ou Excluir Usuário
              </h3>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Informe o Sn do usuário
                </label>
                <input
                  type="text"
                  value={buscaSn}
                  onChange={(e) => setBuscaSn(e.target.value)}
                  placeholder="Ex.: SN12345"
                  className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 uppercase placeholder:normal-case focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              {buscaSn.trim().length > 0 && !usuarioEncontrado && (
                <p className="text-sm text-amber-700">
                  Nenhum usuário encontrado com o Sn &quot;{buscaSn.trim().toUpperCase()}&quot;.
                </p>
              )}

              {usuarioEncontrado && (
                <div className="rounded-lg border border-blue-200 bg-blue-50/60 p-4 space-y-4">
                  <div>
                    <p className="text-xs font-medium text-slate-500">
                      Usuário localizado para confirmação
                    </p>
                    <p className="text-base font-bold text-slate-900">
                      {usuarioEncontrado.nome}
                    </p>
                    <p className="text-xs font-semibold text-blue-700">
                      {usuarioEncontrado.sn} ·{' '}
                      {usuarioEncontrado.perfil === 'administrador'
                        ? 'Administrador'
                        : 'Operador'}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 sm:items-end">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Nova senha (6 dígitos)
                      </label>
                      <input
                        type="password"
                        maxLength={6}
                        value={novaSenhaReset}
                        onChange={(e) => setNovaSenhaReset(e.target.value)}
                        placeholder="••••••"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={processandoUsuario}
                        onClick={handleResetSenha}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
                      >
                        <KeyRound className="h-4 w-4" />
                        Resetar Senha
                      </button>

                      <button
                        type="button"
                        disabled={processandoUsuario}
                        onClick={handleExcluirUsuario}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
                      >
                        <Trash2 className="h-4 w-4" />
                        Excluir Usuário
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <UserCog className="h-5 w-5 text-blue-600" />
              <h3 className="text-base font-semibold text-slate-900">
                Perfis de Usuários (Operador / Administrador)
              </h3>
            </div>

            <div className="divide-y divide-slate-100">
              {usuarios.map((u) => (
                <div
                  key={u.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{u.nome}</p>
                    <p className="text-xs font-medium text-blue-600">{u.sn}</p>
                  </div>

                  <select
                    value={u.perfil}
                    onChange={(e) =>
                      handlePerfilChange(u.id, e.target.value as PerfilUsuario)
                    }
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="operador">Operador</option>
                    <option value="administrador">Administrador</option>
                  </select>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-blue-600" />
              <h3 className="text-base font-semibold text-slate-900">
                Liberar Turma para Outro Usuário
              </h3>
            </div>

            {turmas.length === 0 ? (
              <p className="text-sm text-slate-500">Nenhuma turma cadastrada.</p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Turma
                  </label>
                  <select
                    value={selectedTurmaId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setSelectedTurmaId(id);
                      const found = turmas.find((t) => t.id === id);
                      setSelectedUserId(found?.autorizado_para_id ?? '');
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    {turmas.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.codigo_turma} — {t.curso} (Criador: {t.criado_por_sn})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Usuário autorizado a alterar
                  </label>
                  <select
                    value={selectedUserId}
                    onChange={(e) => setSelectedUserId(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="">Somente o criador</option>
                    {usuarios.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.nome} ({u.sn})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <button
                    type="button"
                    disabled={savingAuth}
                    onClick={handleLiberarTurma}
                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
                  >
                    {savingAuth ? 'Salvando...' : 'Salvar Liberação'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {selectedTurma && (
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Wrench className="h-5 w-5 text-blue-600" />
                  <h3 className="text-base font-semibold text-slate-900">
                    Manutenção Administrativa ({selectedTurma.codigo_turma})
                  </h3>
                </div>

                <button
                  type="button"
                  disabled={deletingId === selectedTurma.id}
                  onClick={() => handleDeleteTurma(selectedTurma)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-60"
                >
                  <Trash2 className="h-4 w-4" />
                  {deletingId === selectedTurma.id ? 'Excluindo...' : 'Excluir Turma'}
                </button>
              </div>

              <div className="space-y-4">
                {(
                  [
                    {
                      label: 'Documentos',
                      fluxo: 'documentos' as TipoFluxo,
                      status: selectedTurma.status_documentos,
                    },
                    {
                      label: 'Sistema SGSET',
                      fluxo: 'sgset' as TipoFluxo,
                      status: selectedTurma.status_sgset,
                    },
                  ] as const
                ).map((item) => {
                  const steps = getStepsForFluxo(item.fluxo);
                  const idx = steps.indexOf(item.status);
                  return (
                    <div
                      key={item.fluxo}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3.5"
                    >
                      <div>
                        <p className="text-xs font-medium text-slate-500">
                          {item.label}
                        </p>
                        <p className="text-sm font-semibold text-blue-700">
                          {item.status}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={idx <= 0 || changingStatus !== null}
                          onClick={() =>
                            handleAdminStatusChange(
                              selectedTurma,
                              item.fluxo,
                              'retreat'
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          <ChevronsLeft className="h-3.5 w-3.5" />
                          Voltar status
                        </button>
                        <button
                          type="button"
                          disabled={
                            idx >= steps.length - 1 || changingStatus !== null
                          }
                          onClick={() =>
                            handleAdminStatusChange(
                              selectedTurma,
                              item.fluxo,
                              'advance'
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Avançar
                          <ChevronsRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center gap-2">
              <History className="h-5 w-5 text-blue-600" />
              <h3 className="text-base font-semibold text-slate-900">
                Logs de Ocorrências e Alterações
              </h3>
            </div>

            {logs.length === 0 ? (
              <p className="text-sm text-slate-500">
                Nenhuma ocorrência registrada até o momento.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                    <tr>
                      <th className="px-3 py-2.5">Nome do usuário</th>
                      <th className="px-3 py-2.5">Curso</th>
                      <th className="px-3 py-2.5">Turma</th>
                      <th className="px-3 py-2.5">Data e horário</th>
                      <th className="px-3 py-2.5">Observação</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {logs.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50/70">
                        <td className="px-3 py-2.5 text-slate-800">
                          {log.usuario_nome}{' '}
                          <span className="text-xs font-medium text-blue-600">
                            ({log.usuario_sn})
                          </span>
                        </td>
                        <td className="px-3 py-2.5 text-slate-700">{log.curso}</td>
                        <td className="px-3 py-2.5 font-semibold text-slate-900">
                          {log.codigo_turma}
                        </td>
                        <td className="px-3 py-2.5 text-slate-600">
                          {log.data_hora}
                        </td>
                        <td className="px-3 py-2.5 text-xs text-slate-700">
                          <span className="font-semibold text-blue-700">
                            [{log.tipo_fluxo === 'documentos' ? 'Documentos' : 'SGSET'}]{' '}
                            {log.status_anterior
                              ? `${log.status_anterior} → ${log.status_novo}`
                              : log.status_novo}
                          </span>
                          {log.observacao ? ` · ${log.observacao}` : ''}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
