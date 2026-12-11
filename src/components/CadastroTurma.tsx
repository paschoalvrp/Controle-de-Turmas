import { useState, type FormEvent } from 'react';
import { ArrowLeft, PlusCircle, CheckCircle2, AlertCircle } from 'lucide-react';
import { createTurma } from '../lib/turmas';

interface CadastroTurmaProps {
  usuarioId: string;
  onBack: () => void;
  onCreated: () => void;
}

export function CadastroTurma({ usuarioId, onBack, onCreated }: CadastroTurmaProps) {
  const [curso, setCurso] = useState('');
  const [codigoTurma, setCodigoTurma] = useState('');
  const [dataInicio, setDataInicio] = useState('');
  const [observacao, setObservacao] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!curso.trim() || !codigoTurma.trim() || !dataInicio) {
      setError('Preencha todos os campos obrigatórios.');
      return;
    }

    setLoading(true);
    try {
      const created = await createTurma({
        curso,
        codigo_turma: codigoTurma,
        data_inicio: dataInicio,
        responsavel_id: usuarioId,
        observacao,
      });
      setSuccess(
        `Turma "${created.codigo_turma}" cadastrada em ${created.data_criacao}! Documentos: Conferência e Assinatura | SGSET: Matricula Provisória.`
      );
      setCurso('');
      setCodigoTurma('');
      setDataInicio('');
      setObservacao('');
      onCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao cadastrar turma.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Cadastro da Turma</h2>
          <p className="text-sm text-slate-500">
            Ao cadastrar, Documentos inicia em{' '}
            <span className="font-medium text-blue-600">Conferência e Assinatura</span>{' '}
            e Sistema SGSET em{' '}
            <span className="font-medium text-blue-600">Matricula Provisória</span>.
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

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        {error && (
          <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
            <span>{success}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Curso
            </label>
            <input
              type="text"
              value={curso}
              onChange={(e) => setCurso(e.target.value)}
              placeholder="Ex.: Técnico em Desenvolvimento de Sistemas"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Código da turma
            </label>
            <input
              type="text"
              value={codigoTurma}
              onChange={(e) => setCodigoTurma(e.target.value)}
              placeholder="Ex.: TDS-2026-01"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 uppercase placeholder:normal-case focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Data início
            </label>
            <input
              type="date"
              value={dataInicio}
              onChange={(e) => setDataInicio(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Observação
            </label>
            <textarea
              rows={3}
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              placeholder="Informações adicionais sobre a turma (opcional)"
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="sm:col-span-2 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
            >
              <PlusCircle className="h-4 w-4" />
              {loading ? 'Salvando...' : 'Cadastrar Turma'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
