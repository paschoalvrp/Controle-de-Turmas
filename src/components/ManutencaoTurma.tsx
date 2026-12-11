import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Save,
  ChevronsRight,
  ChevronsLeft,
  CheckCircle2,
  AlertCircle,
  FileText,
  Monitor,
  Lock,
} from 'lucide-react';
import { type Usuario } from '../lib/auth';
import {
  getStepsForFluxo,
  type TipoFluxo,
  type Turma,
  type UsuarioOption,
  listTurmas,
  listUsuarios,
  updateTurma,
  changeTurmaStatus,
} from '../lib/turmas';

interface ManutencaoTurmaProps {
  usuario: Usuario;
  onBack: () => void;
}

export function ManutencaoTurma({ usuario, onBack }: ManutencaoTurmaProps) {
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [usuarios, setUsuarios] = useState<UsuarioOption[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingStatus, setChangingStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form fields
  const [curso, setCurso] = useState('');
  const [codigoTurma, setCodigoTurma] = useState('');
  const [dataInicio, setDataInicio] = useState('');
  const [responsavelId, setResponsavelId] = useState('');
  const [autorizadoParaId, setAutorizadoParaId] = useState('');
  const [observacao, setObservacao] = useState('');

  useEffect(() => {
    Promise.all([listTurmas(), listUsuarios()])
      .then(([turmasData, usuariosData]) => {
        setTurmas(turmasData);
        setUsuarios(usuariosData);
        if (turmasData.length > 0) {
          selectTurma(turmasData[0]);
        }
      })
      .catch(() => setError('Erro ao carregar turmas e responsáveis.'))
      .finally(() => setLoading(false));
  }, []);

  function selectTurma(turma: Turma) {
    setSelectedId(turma.id);
    setCurso(turma.curso);
    setCodigoTurma(turma.codigo_turma);
    setDataInicio(turma.data_inicio);
    setResponsavelId(turma.responsavel_id);
    setAutorizadoParaId(turma.autorizado_para_id ?? '');
    setObservacao(turma.observacao ?? '');
    setError(null);
    setSuccess(null);
  }

  const selectedTurma = turmas.find((t) => t.id === selectedId) ?? null;

  const canEdit = selectedTurma
    ? selectedTurma.criado_por_id === usuario.id ||
      selectedTurma.autorizado_para_id === usuario.id ||
      usuario.perfil === 'administrador'
    : false;

  const canDelegate = selectedTurma
    ? selectedTurma.criado_por_id === usuario.id ||
      usuario.perfil === 'administrador'
    : false;

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!selectedTurma || !canEdit) return;
    setError(null);
    setSuccess(null);

    if (!curso.trim() || !codigoTurma.trim() || !dataInicio || !responsavelId) {
      setError('Preencha todos os campos obrigatórios da turma.');
      return;
    }

    setSaving(true);
    try {
      await updateTurma(selectedTurma.id, {
        curso,
        codigo_turma: codigoTurma,
        data_inicio: dataInicio,
        responsavel_id: responsavelId,
        autorizado_para_id: autorizadoParaId || null,
        observacao,
      });
      const updated = await listTurmas();
      setTurmas(updated);
      setSuccess('Informações da turma atualizadas com sucesso.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar turma.');
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(
    tipoFluxo: TipoFluxo,
    direction: 'advance' | 'retreat'
  ) {
    if (!selectedTurma || !canEdit) return;
    setError(null);
    setSuccess(null);

    const currentStatus =
      tipoFluxo === 'documentos'
        ? selectedTurma.status_documentos
        : selectedTurma.status_sgset;

    const actionKey = `${tipoFluxo}-${direction}`;
    setChangingStatus(actionKey);
    try {
      const nextStatus = await changeTurmaStatus(
        selectedTurma.id,
        tipoFluxo,
        currentStatus,
        direction,
        usuario.id
      );
      setTurmas((prev) =>
        prev.map((t) =>
          t.id === selectedTurma.id
            ? {
                ...t,
                status_documentos:
                  tipoFluxo === 'documentos' ? nextStatus : t.status_documentos,
                status_sgset: tipoFluxo === 'sgset' ? nextStatus : t.status_sgset,
              }
            : t
        )
      );
      setSuccess(
        `Status de ${tipoFluxo === 'documentos' ? 'Documentos' : 'Sistema SGSET'} atualizado para "${nextStatus}".`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao alterar status.');
    } finally {
      setChangingStatus(null);
    }
  }

  function renderStatusPipeline(
    title: string,
    tipoFluxo: TipoFluxo,
    currentStatus: string,
    icon: React.ReactNode
  ) {
    const steps = getStepsForFluxo(tipoFluxo);
    const currentIndex = steps.indexOf(currentStatus);
    const isFirst = currentIndex <= 0;
    const isFinished = currentIndex >= steps.length - 1;

    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              {icon}
            </div>
            <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!canEdit || isFirst || changingStatus !== null}
              onClick={() => handleStatusChange(tipoFluxo, 'retreat')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
            >
              <ChevronsLeft className="h-4 w-4" />
              Retroceder
            </button>

            <button
              type="button"
              disabled={!canEdit || isFinished || changingStatus !== null}
              onClick={() => handleStatusChange(tipoFluxo, 'advance')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
            >
              {isFinished ? (
                'Concluído'
              ) : (
                <>
                  Avançar
                  <ChevronsRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {steps.map((step, index) => {
            const isEnabled = index <= currentIndex;
            return (
              <div
                key={step}
                className={`flex items-center justify-center rounded-lg border px-2.5 py-2 text-center text-xs font-semibold transition ${
                  isEnabled
                    ? 'border-blue-600 bg-blue-600 text-white shadow-sm'
                    : 'border-slate-200 bg-slate-100 text-slate-400'
                }`}
              >
                {step}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Manutenção da Turma</h2>
          <p className="text-sm text-slate-500">
            Altere dados, responsável, observação e avance ou retroceda os status.
          </p>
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

      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Carregando turmas...
        </div>
      ) : turmas.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Nenhuma turma cadastrada ainda. Cadastre uma turma primeiro.
        </div>
      ) : (
        <>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Selecione a turma
            </label>
            <select
              value={selectedId}
              onChange={(e) => {
                const found = turmas.find((t) => t.id === e.target.value);
                if (found) selectTurma(found);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              {turmas.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.codigo_turma} — {t.curso}
                </option>
              ))}
            </select>
            {selectedTurma && (
              <p className="mt-2 text-xs text-slate-500">
                Criada em <strong>{selectedTurma.data_criacao}</strong> por{' '}
                <strong>
                  {selectedTurma.criado_por_nome} ({selectedTurma.criado_por_sn})
                </strong>
                {selectedTurma.autorizado_para_nome && (
                  <>
                    {' '}
                    · Alteração autorizada para{' '}
                    <strong className="text-blue-600">
                      {selectedTurma.autorizado_para_nome} ({selectedTurma.autorizado_para_sn})
                    </strong>
                  </>
                )}
              </p>
            )}
          </div>

          {selectedTurma && !canEdit && (
            <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-800">
              <Lock className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <strong>Bloqueio de segurança:</strong> apenas o criador da turma (
                {selectedTurma.criado_por_nome}) ou um usuário autorizado pode
                alterar dados ou avançar/retroceder status.
              </span>
            </div>
          )}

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

          {selectedTurma && (
            <>
              <form
                onSubmit={handleSave}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <h3 className="mb-4 text-base font-semibold text-slate-900">
                  Dados, Responsável e Observação
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Curso
                    </label>
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={curso}
                      onChange={(e) => setCurso(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Código da turma
                    </label>
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={codigoTurma}
                      onChange={(e) => setCodigoTurma(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 uppercase disabled:bg-slate-100 disabled:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Data início
                    </label>
                    <input
                      type="date"
                      disabled={!canEdit}
                      value={dataInicio}
                      onChange={(e) => setDataInicio(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Responsável da turma
                    </label>
                    <select
                      disabled={!canEdit}
                      value={responsavelId}
                      onChange={(e) => setResponsavelId(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    >
                      {usuarios.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.nome} ({u.sn})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Alteração de usuário (autorizar outro usuário)
                    </label>
                    <select
                      disabled={!canDelegate}
                      value={autorizadoParaId}
                      onChange={(e) => setAutorizadoParaId(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                      Observação
                    </label>
                    <textarea
                      rows={3}
                      disabled={!canEdit}
                      value={observacao}
                      onChange={(e) => setObservacao(e.target.value)}
                      placeholder="Informações adicionais sobre a turma"
                      className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-500 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                    />
                  </div>

                  <div className="sm:col-span-2 pt-2">
                    <button
                      type="submit"
                      disabled={!canEdit || saving}
                      className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                    >
                      <Save className="h-4 w-4" />
                      {saving ? 'Salvando...' : 'Salvar Alterações'}
                    </button>
                  </div>
                </div>
              </form>

              {renderStatusPipeline(
                'Documentos',
                'documentos',
                selectedTurma.status_documentos,
                <FileText className="h-4 w-4" />
              )}

              {renderStatusPipeline(
                'Sistema SGSET',
                'sgset',
                selectedTurma.status_sgset,
                <Monitor className="h-4 w-4" />
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
