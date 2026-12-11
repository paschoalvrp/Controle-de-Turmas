import { useEffect, useState, type FormEvent } from 'react';
import {
  FolderCheck,
  LogOut,
  LogIn,
  Layers,
  AlertCircle,
  PlusCircle,
  Wrench,
  Search,
  BarChart3,
  ShieldCheck,
} from 'lucide-react';
import {
  type Usuario,
  getStoredSession,
  clearSession,
  loginUser,
} from './lib/auth';
import { sql } from './lib/db';
import { CadastroTurma } from './components/CadastroTurma';
import { ManutencaoTurma } from './components/ManutencaoTurma';
import { ConsultaTurmas } from './components/ConsultaTurmas';
import { RelatorioTurmas } from './components/RelatorioTurmas';
import { AdminSistema } from './components/AdminSistema';

type ActiveScreen =
  | 'menu'
  | 'cadastro'
  | 'manutencao'
  | 'consulta'
  | 'relatorio'
  | 'admin';

export function App() {
  const [usuario, setUsuario] = useState<Usuario | null>(() => getStoredSession());

  // Form states
  const [sn, setSn] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Dashboard state
  const [totalTurmas, setTotalTurmas] = useState<number | null>(null);
  const [screen, setScreen] = useState<ActiveScreen>('menu');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!usuario) return;
    let active = true;
    sql`SELECT COUNT(*)::int AS total FROM turmas`
      .then((rows) => {
        if (active && rows.length > 0) {
          setTotalTurmas(rows[0].total as number);
        }
      })
      .catch(() => {
        if (active) setTotalTurmas(0);
      });
    return () => {
      active = false;
    };
  }, [usuario, refreshKey]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setError(null);

    if (!sn.trim()) {
      setError('Informe seu Sn (ex.: SN75841).');
      return;
    }
    if (senha.length !== 6) {
      setError('A senha deve ter exatamente 6 dígitos.');
      return;
    }

    setLoading(true);
    try {
      const logged = await loginUser(sn, senha);
      setUsuario(logged);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao realizar login.');
    } finally {
      setLoading(false);
    }
  }

  function handleLogout() {
    clearSession();
    setUsuario(null);
    setSn('');
    setSenha('');
    setError(null);
  }

  if (usuario) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white shadow-sm">
                <FolderCheck className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-slate-900">Controle de Turmas</h1>
                <p className="text-xs text-slate-500">Menu Principal</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-slate-900">{usuario.nome}</p>
                <p className="text-xs font-semibold text-blue-600">
                  {usuario.sn} ·{' '}
                  {usuario.perfil === 'administrador' ? 'Administrador' : 'Operador'}
                </p>
              </div>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
              >
                <LogOut className="h-4 w-4" />
                Sair
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {screen === 'menu' && (
            <>
              <div className="mb-8 rounded-xl border border-blue-100 bg-white p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-500">
                      Total de Turmas Cadastradas
                    </p>
                    <p className="mt-1 text-3xl font-bold text-blue-600">
                      {totalTurmas === null ? '...' : totalTurmas}
                    </p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                    <Layers className="h-6 w-6" />
                  </div>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setScreen('cadastro')}
                  className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-blue-300 hover:bg-blue-50/40"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
                    <PlusCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Cadastro da Turma
                    </h2>
                    <p className="text-xs text-slate-500">
                      Registrar curso, código e data de início
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setScreen('manutencao')}
                  className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-blue-300 hover:bg-blue-50/40"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
                    <Wrench className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">
                      Manutenção da Turma
                    </h2>
                    <p className="text-xs text-slate-500">
                      Alterar dados, responsável e avançar status (&gt;&gt;&gt;)
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setScreen('consulta')}
                  className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-blue-300 hover:bg-blue-50/40"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
                    <Search className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">Consulta</h2>
                    <p className="text-xs text-slate-500">
                      Filtrar por curso, código, data e responsável
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setScreen('relatorio')}
                  className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-blue-300 hover:bg-blue-50/40"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white">
                    <BarChart3 className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-slate-900">Relatório</h2>
                    <p className="text-xs text-slate-500">
                      Emitir relatório completo das turmas
                    </p>
                  </div>
                </button>

                {usuario.perfil === 'administrador' && (
                  <button
                    type="button"
                    onClick={() => setScreen('admin')}
                    className="flex items-center gap-4 rounded-xl border border-blue-200 bg-blue-50/50 p-5 text-left shadow-sm transition hover:border-blue-400 hover:bg-blue-50 sm:col-span-2"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-slate-900">
                        Administrador do Sistema
                      </h2>
                      <p className="text-xs text-slate-600">
                        Liberar perfis (Operador / Administrador) e autorizar turmas
                      </p>
                    </div>
                  </button>
                )}
              </div>
            </>
          )}

          {screen === 'cadastro' && (
            <CadastroTurma
              usuarioId={usuario.id}
              onBack={() => setScreen('menu')}
              onCreated={() => setRefreshKey((k) => k + 1)}
            />
          )}

          {screen === 'manutencao' && (
            <ManutencaoTurma
              usuario={usuario}
              onBack={() => {
                setRefreshKey((k) => k + 1);
                setScreen('menu');
              }}
            />
          )}

          {screen === 'consulta' && (
            <ConsultaTurmas onBack={() => setScreen('menu')} />
          )}

          {screen === 'relatorio' && (
            <RelatorioTurmas onBack={() => setScreen('menu')} />
          )}

          {screen === 'admin' && usuario.perfil === 'administrador' && (
            <AdminSistema
              usuarioId={usuario.id}
              onBack={() => {
                setRefreshKey((k) => k + 1);
                setScreen('menu');
              }}
            />
          )}
        </main>

        <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-500 px-4">
          Desenvolvido por <strong className="text-slate-700">Vanderson Real Paschoal</strong> ·{' '}
          <a
            href="https://github.com/paschoalvrp/Controle-de-Turmas"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-blue-600 hover:underline"
          >
            GitHub (@paschoalvrp)
          </a>
        </footer>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-slate-100 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white shadow-md">
            <FolderCheck className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Controle de Turmas
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Rastreabilidade de Documentos e Sistema SGSET
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 className="mb-6 text-lg font-semibold text-slate-900">
            Entrar no sistema
          </h2>

          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Identificação (Sn)
              </label>
              <input
                type="text"
                value={sn}
                onChange={(e) => setSn(e.target.value)}
                placeholder="Ex.: SN75841"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 uppercase placeholder:normal-case focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                autoComplete="username"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Senha (6 dígitos)
              </label>
              <input
                type="password"
                maxLength={6}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="••••••"
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                autoComplete="current-password"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {loading ? 'Entrando...' : 'Entrar'}
            </button>
          </form>
        </div>

        <footer className="mt-8 text-center text-xs text-slate-500">
          Desenvolvido por <strong className="text-slate-700">Vanderson Real Paschoal</strong> ·{' '}
          <a
            href="https://github.com/paschoalvrp/Controle-de-Turmas"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-blue-600 hover:underline"
          >
            GitHub (@paschoalvrp)
          </a>
        </footer>
      </div>
    </div>
  );
}

export default App;
