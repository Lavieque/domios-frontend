// @vitest-environment happy-dom
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Session } from "./session";

const useSession = vi.fn();
vi.mock("./useSession", () => ({ useSession: () => useSession() }));

const { RequireCatalogViewer } = await import("./RequireCatalogViewer");

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
});

function sessionWith(isCatalogViewer: boolean): Session {
  return {
    userId: "u-1",
    email: "alguem@example.com",
    accessToken: "token",
    accessTokenExpiresAt: new Date(Date.now() + 60_000).toISOString(),
    refreshToken: "refresh",
    refreshTokenExpiresAt: new Date(Date.now() + 600_000).toISOString(),
    emailVerified: true,
    isCatalogViewer,
  };
}

function renderAt(path: string) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/" element={<p>Hoje</p>} />
        <Route element={<RequireCatalogViewer />}>
          <Route path="/produtos" element={<p>Catálogo</p>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("RequireCatalogViewer", () => {
  it("deixa entrar no catálogo quem tem a flag", () => {
    useSession.mockReturnValue(sessionWith(true));

    renderAt("/produtos");

    expect(screen.getByText("Catálogo")).toBeTruthy();
  });

  it("manda para a página inicial quem não tem a flag", () => {
    useSession.mockReturnValue(sessionWith(false));

    renderAt("/produtos");

    expect(screen.queryByText("Catálogo")).toBeNull();
    expect(screen.getByText("Hoje")).toBeTruthy();
  });

  it("manda para a página inicial sem sessão, sem rebentar", () => {
    useSession.mockReturnValue(null);

    renderAt("/produtos");

    expect(screen.getByText("Hoje")).toBeTruthy();
  });
});
