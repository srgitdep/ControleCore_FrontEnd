// ──â”€ Roles (espelho do enum do Backend prisma/schema.prisma) ────────────────â”€
export type Role = 'SUPER_ADMIN' | 'ADMIN' | 'MANAGER' | 'CASHIER' | 'STOCK_KEEPER' | 'USER';

// Mapeamento de roles para exibição em Português (pt-MZ)
export const ROLE_LABELS: Record<Role, string> = {
  SUPER_ADMIN: 'Super Administrador',
  ADMIN: 'Administrador',
  MANAGER: 'Gestor / Supervisor',
  CASHIER: 'Operador de Caixa',
  STOCK_KEEPER: 'Armazenista',
  USER: 'Funcionário',
};

// ──â”€ Payloads de Request ──────────────────────────────────────────────────────

// POST /auth/login — campo "code", NÃO email
export interface LoginPayload {
  code: string;
  password: string;
}

// POST /auth/forgot-password
export interface ForgotPasswordPayload {
  email: string;
}

// POST /auth/reset-password
export interface ResetPasswordPayload {
  token: string;
  newPassword: string;
}

// ──â”€ Respostas do Backend ────────────────────────────────────────────────────â”€

export interface AuthUser {
  id: string;
  name: string;
  code: string;
  email: string;
  role: Role;
  permissions?: string[];
  /** Já resolvida no servidor: a escolha da pessoa ou a língua da empresa. */
  idioma?: string;
  /**
   * Ainda não mudou a senha provisória que recebeu por e-mail (`User.firstLogin` vazio no
   * servidor). Enquanto for verdade, o `ProtectedRoute` leva-a a `/primeiro-acesso` e a API
   * só responde a «mudar a senha».
   */
  mudarSenha?: boolean;
}

export interface AlterarSenhaPayload {
  senhaActual: string;
  novaSenha: string;
}

// Resposta completa do POST /auth/login
// Tokens removidos do body — chegam como HttpOnly cookies geridos pelo browser
export interface LoginResponse {
  user: AuthUser;
}

// POST /auth/entrar — o ecrã de entrada único. `identificador` é o código ou e-mail de
// QUALQUER um dos dois tipos de conta; o backend descobre qual é (ver
// `ResolverEntradaUseCase`) e devolve `tipo` para o frontend saber para onde reencaminhar.
export interface EntrarPayload {
  identificador: string;
  password: string;
}

/**
 * A senha foi aceite mas falta o código (o Super Admin, sempre; outros, se o ligaram).
 * `CONFIGURAR`: ainda não há aplicação ligada — mostra-se o QR. `PEDIR_CODIGO`: já há.
 * O `desafio` vale 5 minutos e não é uma sessão: não sai cookie nenhum até ao código.
 */
export interface DesafioMfa {
  etapa: 'CONFIGURAR' | 'PEDIR_CODIGO';
  desafio: string;
}

// POST /auth/mfa/configurar
export interface ConfiguracaoMfa {
  otpauthUrl: string;
  /** PNG em `data:` — pronto para um `<img>`. */
  qrCode: string;
  /** O mesmo segredo em texto, para quem não consegue ler o QR. */
  segredo: string;
}

export type RespostaEntrar =
  | { tipo: 'COMPRADOR'; user: AuthUser }
  | { tipo: 'COMPRADOR'; mfa: DesafioMfa }
  // O código `E####` de um estafeta (plano da entrega §4.5): a aplicação dele vive em `/estafeta`.
  | {
      tipo: 'ESTAFETA';
      utilizador: { estafetaId: string; nome: string; codigo: string; idioma: string | null; mudarSenha?: boolean };
    }
  | {
      tipo: 'FORNECEDOR';
      utilizador: {
        id: string;
        nome: string;
        email: string;
        codigo?: string;
        cargo?: string | null;
        principal: boolean;
        organizacaoId: string;
        mudarSenha?: boolean;
      };
    };

// POST /auth/refresh não retorna tokens no body — os cookies são rotacionados pelo backend
export interface RefreshResponse {
  message: string;
}

// ──â”€ Estado do AuthContext ────────────────────────────────────────────────────
export interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (roles: Role[]) => boolean;
}
