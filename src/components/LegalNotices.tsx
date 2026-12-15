import { legalUrl } from "../siteUrl";
import { useLanguage, useT } from "../i18n";

/**
 * Os avisos que o DomiOS tem de mostrar onde mostra preços e onde fala de alergias ou de nutrição
 * (DomiOS_Plano_Legal_Publico.md, fase 2, pontos 7 e 8). Ficam junto ao número, não no rodapé: um aviso
 * que vive três ecrãs abaixo não avisa ninguém.
 */
export function PriceNotice() {
  const t = useT();
  return (
    <p className="legal-notice muted" role="note">
      {t.shell.notices.prices}
    </p>
  );
}

/** Alergias e nutrição: auxiliar, nunca conselho médico, e o rótulo manda sempre. */
export function HealthNotice({ allergens = true }: { allergens?: boolean }) {
  const t = useT();
  const lang = useLanguage();
  return (
    <p className="legal-notice muted" role="note">
      {allergens ? t.shell.notices.allergens : t.shell.notices.health}{" "}
      <a href={legalUrl("terms", lang)} target="_blank" rel="noreferrer">
        {t.shell.notices.termsLink}
      </a>
      .
    </p>
  );
}
