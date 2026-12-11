import { useEffect, useState } from 'react';
import { ArrowLeft, Printer } from 'lucide-react';
import { type Turma, listTurmas } from '../lib/turmas';

interface RelatorioTurmasProps {
  onBack: () => void;
}

export function RelatorioTurmas({ onBack }: RelatorioTurmasProps) {
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listTurmas()
      .then(setTurmas)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Relatório de Turmas</h2>
          <p className="text-sm text-slate-500">
            Visão completa com data de criação, curso, código, início e criador.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Printer className="h-4 w-4" />
            Emitir / Imprimir
          </button>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Gerando relatório...
          </div>
        ) : turmas.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Nenhuma turma cadastrada para emitir relatório.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Data da criação</th>
                  <th className="px-4 py-3">Curso</th>
                  <th className="px-4 py-3">Código da turma</th>
                  <th className="px-4 py-3">Data de início</th>
                  <th className="px-4 py-3">Usuário que criou</th>
                  <th className="px-4 py-3">Documentos</th>
                  <th className="px-4 py-3">SGSET</th>
                  <th className="px-4 py-3">Observação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {turmas.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 text-slate-600">{t.data_criacao}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{t.curso}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {t.codigo_turma}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{t.data_inicio}</td>
                    <td className="px-4 py-3 text-slate-700">
                      {t.criado_por_nome}{' '}
                      <span className="text-xs font-medium text-blue-600">
                        ({t.criado_por_sn})
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-blue-700">
                      {t.status_documentos}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-blue-700">
                      {t.status_sgset}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {t.observacao || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
