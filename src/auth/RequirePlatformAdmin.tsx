import { Navigate, Outlet } from "react-router-dom";
import { useSession } from "./useSession";

/**
 * Rota-pai da área de administração da plataforma. Sem a claim a Api responde 403, por isso o cliente nem
 * tenta e manda a pessoa para a página inicial.
 *
 * Só esconde a interface. Quem decide é a Api, pela política PlatformAdmin.
 *
 * Fica dentro de `RequireAuth`, que já tratou de quem não tem sessão.
 */
export function RequirePlatformAdmin() {
  const session = useSession();

  return session?.isPlatformAdmin === true ? <Outlet /> : <Navigate to="/" replace />;
}
