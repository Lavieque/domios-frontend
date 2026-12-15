import { Link } from "react-router-dom";
import { PageHead } from "../components/PageHead";
import { useSite } from "../context";
import { LEGAL_KEYS, type LegalKey } from "../i18n";
import { PHOTO } from "../photos";

/**
 * Uma página legal: termos, privacidade, cookies, remoção de conteúdo e a página "Sobre"
 * (DomiOS_Plano_Legal_Publico.md, fase 2). O texto vive nos dicionários, por isso as duas línguas
 * têm as mesmas secções e as mesmas âncoras.
 *
 * Enquanto o texto tiver um marcador `{{...}}` por preencher, a página abre com um aviso de
 * rascunho. É o que impede publicar sem entidade e sem NIF por distração.
 */
export function LegalPage({ legalKey }: { legalKey: LegalKey }) {
  const { t, to } = useSite();
  const l = t.legal;
  const page = l.pages[legalKey];
  const draft = hasPlaceholders(page);

  return (
    <>
      <PageHead title={page.title} lede={page.lede} photo={PHOTO.request}>
        <p className="page-head-eyebrow">{l.navTitle}</p>
      </PageHead>

      <div className="page-body legal-layout">
        <nav className="legal-toc" aria-label={l.onThisPage}>
          <p className="legal-toc-title">{l.onThisPage}</p>
          <ol>
            {page.sections.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`}>{section.heading}</a>
              </li>
            ))}
          </ol>
          <p className="legal-toc-title">{l.navTitle}</p>
          <ul className="legal-toc-pages">
            {LEGAL_KEYS.filter((key) => key !== legalKey).map((key) => (
              <li key={key}>
                <Link to={to({ kind: "legal", key })}>{l.pages[key].navLabel}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <article className="legal-body">
          {draft && (
            <aside className="legal-draft" role="note">
              <strong>{l.draftTitle}</strong>
              <p>{l.draftText}</p>
            </aside>
          )}
          <p className="legal-updated">{l.updated}</p>

          {page.sections.map((section) => (
            <section key={section.id} id={section.id} aria-labelledby={`${section.id}-title`}>
              <h2 id={`${section.id}-title`}>{section.heading}</h2>
              {section.paragraphs?.map((text) => (
                <p key={text} className="measure">
                  {text}
                </p>
              ))}
              {section.bullets && (
                <ul className="legal-list">
                  {section.bullets.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </article>
      </div>
    </>
  );
}

/** Um campo por preencher, escrito `{{ASSIM}}`, em qualquer parte do texto da página. */
function hasPlaceholders(page: { title: string; lede: string; sections: { heading: string; paragraphs?: string[]; bullets?: string[] }[] }): boolean {
  const texts = [
    page.title,
    page.lede,
    ...page.sections.flatMap((section) => [section.heading, ...(section.paragraphs ?? []), ...(section.bullets ?? [])]),
  ];
  return texts.some((text) => text.includes("{{"));
}
