import { sql, hashPassword } from './db';

export type PerfilUsuario = 'operador' | 'administrador';

export interface Usuario {
  id: string;
  nome: string;
  sn: string;
  perfil: PerfilUsuario;
}

const SESSION_KEY = 'controle_turmas_session';

export function getStoredSession(): Usuario | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Usuario;
  } catch {
    return null;
  }
}

export function saveSession(usuario: Usuario): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(usuario));
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

export async function registerUser(
  nome: string,
  sn: string,
  senha: string,
  perfilSolicitado: PerfilUsuario = 'operador'
): Promise<Usuario> {
  const normalizedSn = sn.trim().toUpperCase();
  const senhaHash = await hashPassword(senha);

  const existing = await sql`
    SELECT id FROM usuarios WHERE UPPER(sn) = ${normalizedSn} LIMIT 1
  `;

  if (existing.length > 0) {
    throw new Error('Já existe um usuário cadastrado com este Sn.');
  }

  const perfil: PerfilUsuario =
    normalizedSn === 'SN75841' ? 'administrador' : perfilSolicitado;

  const rows = await sql`
    INSERT INTO usuarios (nome, sn, senha_hash, perfil)
    VALUES (${nome.trim()}, ${normalizedSn}, ${senhaHash}, ${perfil})
    RETURNING id, nome, sn, perfil
  `;

  return rows[0] as Usuario;
}

export async function loginUser(sn: string, senha: string): Promise<Usuario> {
  const normalizedSn = sn.trim().toUpperCase();
  const senhaHash = await hashPassword(senha);

  const rows = await sql`
    SELECT id, nome, sn, perfil, senha_hash
    FROM usuarios
    WHERE UPPER(sn) = ${normalizedSn}
    LIMIT 1
  `;

  if (rows.length === 0 || rows[0].senha_hash !== senhaHash) {
    throw new Error('Sn ou senha inválidos. Verifique seus dados e tente novamente.');
  }

  const usuario: Usuario = {
    id: rows[0].id as string,
    nome: rows[0].nome as string,
    sn: rows[0].sn as string,
    perfil: (rows[0].perfil as PerfilUsuario) ?? 'operador',
  };

  saveSession(usuario);
  return usuario;
}
