// Rotas /admin da Api: administração da plataforma. Todas exigem a política PlatformAdmin, e cada escrita
// deixa uma linha no registo de auditoria. A Api decide pela claim do token; esconder a interface é só
// conveniência (DomiOS_Plano_Legal_Publico.md, secção 2.2).

import { send } from "./http";
import type { PagedResult } from "./types";

export interface AdminUserDto {
  id: string;
  email: string;
  emailVerified: boolean;
  isPlatformAdmin: boolean;
  isDisabled: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  /** Pode passear pelo catálogo e ver as fotos das lojas. */
  isCatalogViewer: boolean;
}

export function searchAdminUsers(search: string, page = 1, pageSize = 25): Promise<PagedResult<AdminUserDto>> {
  return send<PagedResult<AdminUserDto>>("/admin/users", { params: { search, page, pageSize } });
}

/**
 * Dá ou retira a flag de visualizador do catálogo. A claim vive no access token, por isso só faz efeito no
 * próximo token da pessoa; retirar revoga-lhe as sessões, para o corte ser imediato.
 */
export function setCatalogViewer(userId: string, isViewer: boolean): Promise<AdminUserDto> {
  return send<AdminUserDto>(`/admin/users/${userId}/catalog-viewer`, { method: isViewer ? "POST" : "DELETE" });
}
