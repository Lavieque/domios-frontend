import type { ShoppingListItemDto } from "../api/shopping";
import type { CategoryDto, ProductDto } from "../api/types";
import { localeOf } from "../i18n/format";

export const OTHERS_GROUP = "Outros";

export interface ItemGroup {
  name: string;
  items: ShoppingListItemDto[];
}

/**
 * Itens agrupados pela categoria de topo do produto, por nome. Numa linha sem
 * produto conta o de `productIdOf` (o da embalagem que se vai
 * comprar); sem nenhum, ou com produto desconhecido, fica em "Outros", no fim. Dentro de cada grupo mantém-se a ordem da lista.
 * Adenda 2026-10-29 de DomiOS_DataModel_Fase1.md, opção B.
 */
export function groupByTopCategory(
  items: ShoppingListItemDto[],
  products: Map<string, ProductDto>,
  categories: Map<string, CategoryDto>,
  productIdOf: (item: ShoppingListItemDto) => string | null | undefined = (item) => item.productId,
): ItemGroup[] {
  const groups = new Map<string, ShoppingListItemDto[]>();
  const others: ShoppingListItemDto[] = [];
  for (const item of items) {
    const name = topCategoryName(productIdOf(item), products, categories);
    if (!name) {
      others.push(item);
      continue;
    }
    const group = groups.get(name);
    if (group) group.push(item);
    else groups.set(name, [item]);
  }
  const named = [...groups.entries()]
    .sort(([a], [b]) => a.localeCompare(b, localeOf()))
    .map(([name, groupItems]) => ({ name, items: groupItems }));
  return others.length > 0 ? [...named, { name: OTHERS_GROUP, items: others }] : named;
}

function topCategoryName(
  productId: string | null | undefined,
  products: Map<string, ProductDto>,
  categories: Map<string, CategoryDto>,
): string | null {
  const category = productId ? products.get(productId)?.category : undefined;
  if (!category) return null;
  if (!category.parentCategoryId) return category.name;
  return categories.get(category.parentCategoryId)?.name ?? null;
}
