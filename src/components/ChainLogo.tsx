/**
 * A cadeia mostra-se pelo nome, em texto, na cor da marca. Os logótipos já não se usam (DomiOS_Plano_Imagens.md,
 * decisão de 2026-12-03): só a cor, nunca a forma nem a tipografia de um logótipo. A cor das cadeias acompanhadas
 * está aqui; uma cadeia sem cor conhecida fica no verde da casa. `brandColor` ("#RRGGBB") vem da Api quando o
 * chamador a tem.
 */
const brandColors: Record<string, string> = {
  auchan: "#e2001a",
  continente: "#e31e24",
  lidl: "#0050aa",
  "pingo doce": "#5aa127",
  mercadona: "#00a650",
  intermarché: "#e2001a",
  minipreço: "#e30613",
};

function key(chainName: string): string {
  return chainName.trim().toLowerCase();
}

export function ChainLogo({
  chainName,
  size = "md",
  brandColor,
}: {
  chainName: string;
  size?: "sm" | "md";
  brandColor?: string | null;
}) {
  return (
    <span
      className={`chain-logo chain-logo-${size} is-name`}
      style={{ background: brandColor ?? brandColors[key(chainName)] ?? "#3d5a48" }}
      title={chainName}
    >
      {chainName}
    </span>
  );
}
