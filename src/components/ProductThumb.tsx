import { useState } from "react";

/**
 * A foto da embalagem numa linha: inteira (sem cortar), num campo de papel. Sem foto (ou com a foto partida)
 * fica um espaço com a inicial do produto, para a linha não mudar de altura de uma para a outra.
 */
export function ProductThumb({ src, name }: { src: string | null; name: string }) {
  const [state, setState] = useState<"loading" | "loaded" | "failed">("loading");
  if (!src || state === "failed") {
    return (
      <span className="product-thumb is-placeholder" aria-hidden="true">
        {name.trim().charAt(0).toUpperCase()}
      </span>
    );
  }
  return (
    <span className="product-thumb" data-state={state}>
      <img src={src} alt="" loading="lazy" onLoad={() => setState("loaded")} onError={() => setState("failed")} />
    </span>
  );
}
