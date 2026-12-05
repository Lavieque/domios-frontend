// @vitest-environment happy-dom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AdminUserDto } from "../api/admin";

const searchAdminUsers = vi.fn();
const setCatalogViewer = vi.fn();
vi.mock("../api/admin", () => ({
  searchAdminUsers: (search: string, page: number, pageSize: number) => searchAdminUsers(search, page, pageSize),
  setCatalogViewer: (userId: string, isViewer: boolean) => setCatalogViewer(userId, isViewer),
}));

const { AdminUsersPage } = await import("./AdminUsersPage");
const { pt } = await import("../i18n/pt");

const flush = () => act(async () => undefined);

/** O useLoad desta página espera 300 ms antes de pedir (procura enquanto se escreve). */
const settle = () => act(async () => { await new Promise((resolve) => setTimeout(resolve, 400)); });

function user(overrides: Partial<AdminUserDto> = {}): AdminUserDto {
  return {
    id: "u-1",
    email: "alguem@example.com",
    emailVerified: true,
    isPlatformAdmin: false,
    isDisabled: false,
    createdAt: "2026-01-01T00:00:00Z",
    lastLoginAt: null,
    isCatalogViewer: false,
    ...overrides,
  };
}

function renderPage(query = "?q=alguem") {
  render(
    <MemoryRouter initialEntries={[`/administracao${query}`]}>
      <AdminUsersPage />
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

describe("AdminUsersPage", () => {
  it("não procura nada sem termo de pesquisa", async () => {
    renderPage("");
    await flush();

    expect(searchAdminUsers).not.toHaveBeenCalled();
    expect(screen.getByText(pt.admin.emptyHint)).toBeTruthy();
  });

  it("dá acesso ao catálogo e mostra o estado novo", async () => {
    searchAdminUsers.mockResolvedValue({ items: [user()], total: 1, page: 1, pageSize: 25 });
    setCatalogViewer.mockResolvedValue(user({ isCatalogViewer: true }));
    renderPage();
    await settle();

    expect(screen.getByText(pt.admin.notViewer)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: pt.admin.grant }));
    await flush();

    expect(setCatalogViewer).toHaveBeenCalledWith("u-1", true);
    expect(screen.getByText(pt.admin.viewer)).toBeTruthy();
  });

  it("não deixa mexer num administrador, que vê sempre o catálogo", async () => {
    searchAdminUsers.mockResolvedValue({
      items: [user({ isPlatformAdmin: true, isCatalogViewer: true })],
      total: 1,
      page: 1,
      pageSize: 25,
    });
    renderPage();
    await settle();

    expect(screen.getByText(pt.admin.adminAlways)).toBeTruthy();
    expect(screen.queryByRole("button", { name: pt.admin.revoke })).toBeNull();
  });
});
