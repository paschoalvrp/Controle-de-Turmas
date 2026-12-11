import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import { type Turma, listTurmas } from '../lib/turmas';

interface ConsultaTurmasProps {
  onBack: () => void;
}

export function ConsultaTurmas({ onBack }: ConsultaTurmasProps) {
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroCurso, setFiltroCurso] = useState('');
  const [filtroCodigo, setFiltroCodigo] = useState('');
  const [filtroData, setFiltroData] = useState('');
  const [filtroResponsavel, setFiltroResponsavel] = useState('');

  useEffect(() => {
    listTurmas()
      .then(setTurmas)
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    return turmas.filter((t) => {
      if (
        filtroCurso.trim() &&
        !t.curso.toLowerCase().includes(filtroCurso.trim().toLowerCase())
      ) {
        return false;
      }
      if (
        filtroCodigo.trim() &&
        !t.codigo_turma.toLowerCase().includes(filtroCodigo.trim().toLowerCase())
      ) {
        return false;
      }
      if (filtroData && t.data_inicio !== filtroData) {
        return false;
      }
      if (
        filtroResponsavel.trim() &&
        !`${t.responsavel_nome} ${t.responsavel_sn}`
          .toLowerCase()
          .includes(filtroResponsavel.trim().toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [turmas, filtroCurso, filtroCodigo, filtroData, filtroResponsavel]);

  function clearFilters() {
    setFiltroCurso('');
    setFiltroCodigo('');
    setFiltroData('');
    setFiltroResponsavel('');
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Consulta de Turmas</h2>
          <p className="text-sm text-slate-500">
            Pesquise por curso, código da turma, data início ou responsável.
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

      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
            <Search className="h-4 w-4 text-blue-600" />
            Filtros
          </span>
          {(filtroCurso || filtroCodigo || filtroData || filtroResponsavel) && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
              Limpar filtros
            </button>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <input
            type="text"
            value={filtroCurso}
            onChange={(e) => setFiltroCurso(e.target.value)}
            placeholder="Curso"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          <input
            type="text"
            value={filtroCodigo}
            onChange={(e) => setFiltroCodigo(e.target.value)}
            placeholder="Código da turma"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 uppercase placeholder:normal-case focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          <input
            type="date"
            value={filtroData}
            onChange={(e) => setFiltroData(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
          <input
            type="text"
            value={filtroResponsavel}
            onChange={(e) => setFiltroResponsavel(e.target.value)}
            placeholder="Responsável (nome ou Sn)"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Carregando turmas...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Nenhuma turma encontrada com os filtros informados.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Código</th>
                  <th className="px-4 py-3">Curso</th>
                  <th className="px-4 py-3">Data Início</th>
                  <th className="px-4 py-3">Responsável</th>
                  <th className="px-4 py-3">Documentos</th>
                  <th className="px-4 py-3">Sistema SGSET</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {t.codigo_turma}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{t.curso}</td>
                    <td className="px-4 py-3 text-slate-600">{t.data_inicio}</td>
                    <td className="px-4 py-3 text-slate-700">
                      {t.responsavel_nome}{' '}
                      <span className="text-xs font-medium text-blue-600">
                        ({t.responsavel_sn})
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                        {t.status_documentos}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                        {t.status_sgset}
                      </span>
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
