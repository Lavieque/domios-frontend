import { Navigate, Outlet } from "react-router-dom";
import { useSession } from "./useSession";

/**
 * Rota-pai do catálogo navegável: a lista de artigos e o detalhe de artigo
 * (DomiOS_Plano_Legal_Publico.md, secção 2.2). Sem a flag de visualizador a Api responde 403, por isso o
 * cliente nem tenta e manda a pessoa para a página inicial.
 *
 * Só esconde a interface. Quem decide é a Api, pela claim do token: tirar a flag a alguém que tenha o
 * endereço na mão não depende deste componente.
 *
 * Fica dentro de `RequireAuth`, que já tratou de quem não tem sessão.
 */
export function RequireCatalogViewer() {
  const session = useSession();

  return session?.isCatalogViewer === true ? <Outlet /> : <Navigate to="/" replace />;
}
