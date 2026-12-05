import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { searchAdminUsers, setCatalogViewer, type AdminUserDto } from "../api/admin";
import { Busy } from "../components/Busy";
import { CardsSkeleton } from "../components/CardsSkeleton";
import { Pagination } from "../components/Pagination";
import { useT } from "../i18n";
import { dateTimeFormat } from "../i18n/format";
import { useLoad } from "../useLoad";

const PAGE_SIZE = 25;

/**
 * Gestão da flag de visualizador do catálogo (DomiOS_Plano_Legal_Publico.md, secção 2.2). Procura-se a conta
 * pelo email e dá-se ou retira-se o acesso. A Api audita cada mudança e, ao retirar, revoga as sessões.
 */
export function AdminUsersPage() {
  const t = useT();
  const when = dateTimeFormat({ dateStyle: "medium" });
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get("q") ?? "";
  const page = Number(searchParams.get("page") ?? "1") || 1;

  /** O id da conta a mudar agora, para desligar só o botão dela. */
  const [changing, setChanging] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  const users = useLoad(
    search.trim().length === 0 ? null : [search, page],
    () => searchAdminUsers(search.trim(), page, PAGE_SIZE),
    { delay: 300, keepPrevious: true },
  );

  function setParam(change: (params: URLSearchParams) => void) {
    const next = new URLSearchParams(searchParams);
    change(next);
    setSearchParams(next, { replace: true });
  }

  async function toggle(user: AdminUserDto) {
    setChanging(user.id);
    setFailure(null);
    try {
      const updated = await setCatalogViewer(user.id, !user.isCatalogViewer);
      users.update((data) => ({
        ...data,
        items: data.items.map((row) => (row.id === updated.id ? updated : row)),
      }));
    } catch {
      setFailure(t.admin.changeFailed);
    } finally {
      setChanging(null);
    }
  }

  return (
    <div className="page admin-page">
      <header className="page-head">
        <h1>{t.admin.title}</h1>
        <p className="page-head-sub">{t.admin.subtitle}</p>
      </header>

      <p className="muted">{t.admin.tokenNotice}</p>
      <p className="muted">{t.admin.privateUseWarning}</p>

      <label className="admin-search">
        <span>{t.admin.searchLabel}</span>
        <input
          type="search"
          value={search}
          placeholder={t.admin.searchPlaceholder}
          onChange={(e) =>
            setParam((params) => {
              params.delete("page");
              if (e.target.value) params.set("q", e.target.value);
              else params.delete("q");
            })
          }
        />
      </label>

      {failure && <p className="form-error" role="alert">{failure}</p>}
      {users.error && <p className="form-error" role="alert">{users.error}</p>}

      {search.trim().length === 0 && <p className="empty-state">{t.admin.emptyHint}</p>}
      {users.loading && users.data === null && <CardsSkeleton />}

      {users.data !== null && users.data.items.length === 0 && <p className="empty-state">{t.admin.empty}</p>}

      {users.data !== null && users.data.items.length > 0 && (
        <ul className="admin-users">
          {users.data.items.map((user) => (
            <li key={user.id} className="admin-user">
              <div className="admin-user-who">
                <strong>{user.email}</strong>
                <span className="admin-user-flags">
                  {user.isPlatformAdmin && <em>{t.admin.platformAdmin}</em>}
                  {user.isDisabled && <em>{t.admin.disabled}</em>}
                  {!user.emailVerified && <em>{t.admin.unverified}</em>}
                  <span>{user.isCatalogViewer ? t.admin.viewer : t.admin.notViewer}</span>
                  <span>
                    {user.lastLoginAt === null
                      ? t.admin.neverLoggedIn
                      : t.admin.lastLogin(when.format(new Date(user.lastLoginAt)))}
                  </span>
                </span>
              </div>

              {user.isPlatformAdmin ? (
                <span className="admin-user-note">{t.admin.adminAlways}</span>
              ) : (
                <button type="button" className="button-primary" onClick={() => void toggle(user)} disabled={changing === user.id}>
                  {changing === user.id ? (
                    <Busy>{user.isCatalogViewer ? t.admin.revoking : t.admin.granting}</Busy>
                  ) : user.isCatalogViewer ? (
                    t.admin.revoke
                  ) : (
                    t.admin.grant
                  )}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {users.data !== null && (
        <Pagination
          page={users.data.page}
          pageSize={users.data.pageSize}
          total={users.data.total}
          onPageChange={(next) => setParam((params) => params.set("page", String(next)))}
        />
      )}
    </div>
  );
}
