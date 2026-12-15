/**
 * O site público (domios.pt) é outro deploy do mesmo repo. É lá que se pede
 * acesso; a app só aponta para lá. Gravado no bundle em build-time, como a Api.
 */
const SITE_URL = ((import.meta.env.VITE_SITE_URL as string | undefined) || "https://domios.pt").replace(/\/+$/, "");

export const REQUEST_ACCESS_URL = `${SITE_URL}/pedir-acesso`;

/**
 * As páginas legais vivem no site público, porque têm de estar à vista de quem ainda não tem conta
 * (DomiOS_Plano_Legal_Publico.md, fase 2). Os slugs são os de `site/i18n/legal.pt.ts` e `legal.en.ts`:
 * mudar um ali obriga a mudá-lo aqui.
 */
const LEGAL_SLUGS = {
  pt: { terms: "termos", privacy: "privacidade", cookies: "cookies", removal: "remocao-de-conteudo", about: "sobre" },
  en: { terms: "terms", privacy: "privacy", cookies: "cookies", removal: "content-removal", about: "about" },
} as const;

export type LegalPage = keyof (typeof LEGAL_SLUGS)["pt"];

/** O endereço da página legal na língua da app; o inglês vive sob /en. */
export function legalUrl(page: LegalPage, lang: string): string {
  const en = lang.startsWith("en");
  return `${SITE_URL}${en ? "/en" : ""}/${LEGAL_SLUGS[en ? "en" : "pt"][page]}`;
}

/** A secção da política de privacidade sobre alergias e preferências alimentares. */
export function healthDataPrivacyUrl(lang: string): string {
  return `${legalUrl("privacy", lang)}#saude`;
}
