import { Navigate, useNavigate } from 'react-router-dom';
import { alterarSenhaApi } from '../api/auth.api';
import { useAuthStore } from '../store/useAuthStore';
import { MudarSenhaObrigatoria } from '../components/MudarSenhaObrigatoria';

/**
 * O primeiro acesso do funcionário: quem entrou com a senha provisória que recebeu por e-mail tem de
 * definir uma sua antes de usar o sistema. O formulário é partilhado com o estafeta e o fornecedor
 * (`MudarSenhaObrigatoria`).
 *
 * Não está dentro do `ProtectedRoute` de propósito — é ele que manda para aqui quem tem
 * `mudarSenha`, e a página dentro do próprio guarda ficava num ciclo. Verifica ela mesma que há
 * sessão. O servidor é quem impede o resto (`auth.guard.mudar_senha`): isto é só o ecrã.
 */
export function PrimeiroAcessoPage() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const concluirPrimeiroAcesso = useAuthStore((s) => s.concluirPrimeiroAcesso);
  const logout = useAuthStore((s) => s.logout);

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  // `/` e não `/dashboard`: a raiz encaminha cada cargo para o ecrã que lhe serve. O
  // painel só aceita SUPER_ADMIN, ADMIN e MANAGER, e um Caixa que acabasse de mudar a
  // senha via o aviso «Sem permissão para aceder a esta página» antes de chegar ao POS.
  if (!user?.mudarSenha) return <Navigate to="/" replace />;

  return (
    <MudarSenhaObrigatoria
      nome={user.name}
      alterar={alterarSenhaApi}
      onConcluido={() => {
        concluirPrimeiroAcesso();
        navigate('/', { replace: true });
      }}
      onSair={() => void logout().then(() => navigate('/login', { replace: true }))}
    />
  );
}
