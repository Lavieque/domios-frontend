// Listas de compras da casa (DomiOS_API_Fase1.md secção 3 e adendas
// 2026-10-08/2026-10-22), lista do plano (DomiOS_API_Fase6.md secção 2) e
// comparação entre lojas (DomiOS_API_Fase5.md). Enums como números.

import { authedRequest } from "../auth/sessionStore";
import type { IsoDate } from "../plan/dates";
import type { PantryLocation, QuantityDto } from "./pantry";
import type { MeasurementUnit, PagedResult } from "./types";
import { localized } from "../i18n";

export const ShoppingListStatus = {
  Open: 0,
  Completed: 1,
  Cancelled: 2,
} as const;
export type ShoppingListStatus = (typeof ShoppingListStatus)[keyof typeof ShoppingListStatus];

export const shoppingListStatusLabels: Record<ShoppingListStatus, string> = localized((t) => t.enums.shoppingListStatus);

const statusNames: Record<ShoppingListStatus, string> = {
  [ShoppingListStatus.Open]: "Open",
  [ShoppingListStatus.Completed]: "Completed",
  [ShoppingListStatus.Cancelled]: "Cancelled",
};

export interface ShoppingListSummaryDto {
  shoppingListId: string;
  name: string;
  status: ShoppingListStatus;
  itemCount: number;
  purchasedItemCount: number;
}

export interface ShoppingListItemDto {
  shoppingListItemId: string;
  label: string;
  productId: string | null;
  ingredientId: string | null;
  sourceRecipeId: string | null;
  /** Todas as receitas que puseram quantidade na linha (adenda 2026-11-29). */
  sourceRecipes?: { recipeId: string; title: string }[] | null;
  quantity: QuantityDto;
  isPurchased: boolean;
  purchasedAt: string | null;
  /** Quando foi para a despensa; null se ainda não foi. */
  storedInPantryAt: string | null;
  /** Exceção da linha; null segue a loja da lista (adenda 2026-11-09). */
  chainId?: string | null;
  physicalStoreId?: string | null;
  /** A da linha, senão a da lista. */
  effectiveChainId?: string | null;
  effectivePhysicalStoreId?: string | null;
  /** Total da linha; só nas compradas. */
  paidPrice?: MoneyDto | null;
  paidPriceSource?: PaidPriceSource | null;
  /** Nome da loja física efetiva (adenda 2026-11-12). */
  physicalStoreName?: string | null;
  /** O plano da linha, fixo desde a escolha; null sem plano. */
  plannedChainId?: string | null;
  plannedPhysicalStoreId?: string | null;
  plannedPhysicalStoreName?: string | null;
  plannedPrice?: MoneyDto | null;
  /** Comprada na cadeia planeada; null por comprar ou sem plano. */
  followedPlan?: boolean | null;
  /** Pago menos planeado. */
  priceDifference?: MoneyDto | null;
}

export interface MoneyDto {
  amount: number;
  currency: string;
}

/** Escrito pelo membro, ou o preço da prateleira na data da compra. */
export const PaidPriceSource = {
  Typed: "Typed",
  Offer: "Offer",
} as const;
export type PaidPriceSource = (typeof PaidPriceSource)[keyof typeof PaidPriceSource];

export interface ShoppingListDto {
  shoppingListId: string;
  householdId: string;
  name: string;
  status: ShoppingListStatus;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  /** Por ordem de criação. */
  items: ShoppingListItemDto[];
  /** Onde se compra a lista (adenda 2026-11-09). */
  chainId?: string | null;
  physicalStoreId?: string | null;
  physicalStoreName?: string | null;
  /** O plano e como correu (adenda 2026-11-12); null sem plano. */
  plan?: ShoppingPlanDto | null;
}

/** Os totais somam só as compradas com plano e os dois preços. */
export interface ShoppingPlanDto {
  plannedAt: string;
  chainId: string;
  chainName: string | null;
  physicalStoreId: string | null;
  physicalStoreName: string | null;
  travelCost: MoneyDto | null;
  plannedTotal: number;
  paidTotal: number;
  boughtAsPlanned: number;
  boughtElsewhere: number;
  notBought: number;
  outsidePlan: number;
}

export interface SetShoppingPlanRequest {
  list: { chainId: string; physicalStoreId: string | null };
  /** Só as linhas por comprar noutra loja que não a da lista. */
  items: { itemId: string; chainId: string; physicalStoreId: string | null }[];
  travelCost: number | null;
}

export interface AddItemRequest {
  label: string;
  quantity: QuantityDto;
  productId?: string | null;
  ingredientId?: string | null;
}

const base = (householdId: string) => `/households/${householdId}/shopping-lists`;
const listPath = (householdId: string, listId: string) => `${base(householdId)}/${listId}`;

export function listShoppingLists(
  householdId: string,
  status?: ShoppingListStatus,
  page = 1,
  pageSize = 50,
): Promise<PagedResult<ShoppingListSummaryDto>> {
  return authedRequest<PagedResult<ShoppingListSummaryDto>>(base(householdId), {
    params: { status: status === undefined ? undefined : statusNames[status], page, pageSize },
  });
}

/** Sem nome, a Api gera um. */
export function createShoppingList(householdId: string, name: string | null): Promise<ShoppingListDto> {
  return authedRequest<ShoppingListDto>(base(householdId), { method: "POST", body: { name } });
}

export function getShoppingList(householdId: string, listId: string): Promise<ShoppingListDto> {
  return authedRequest<ShoppingListDto>(listPath(householdId, listId));
}

export function renameShoppingList(householdId: string, listId: string, name: string): Promise<ShoppingListDto> {
  return authedRequest<ShoppingListDto>(listPath(householdId, listId), { method: "PATCH", body: { name } });
}

export function addShoppingListItem(householdId: string, listId: string, request: AddItemRequest): Promise<ShoppingListDto> {
  return authedRequest<ShoppingListDto>(`${listPath(householdId, listId)}/items`, { method: "POST", body: request });
}

/** Liga uma linha escrita à mão a um produto (marca escolhida) ou a um ingrediente (qualquer marca). */
export function linkShoppingListItem(
  householdId: string,
  listId: string,
  itemId: string,
  link: { productId?: string; ingredientId?: string },
): Promise<ShoppingListDto> {
  return authedRequest<ShoppingListDto>(`${listPath(householdId, listId)}/items/${itemId}`, { method: "PATCH", body: link });
}

/** `onlyMissing`: só o que a despensa não cobre. */
export function addItemsFromRecipe(
  householdId: string,
  listId: string,
  recipeId: string,
  onlyMissing: boolean,
  servings?: number,
): Promise<ShoppingListDto> {
  return authedRequest<ShoppingListDto>(`${listPath(householdId, listId)}/items/from-recipe`, {
    method: "POST",
    body: { recipeId, servings: servings ?? null, onlyMissing },
  });
}

export function deleteShoppingListItem(householdId: string, listId: string, itemId: string): Promise<void> {
  return authedRequest<void>(`${listPath(householdId, listId)}/items/${itemId}`, { method: "DELETE" });
}

/** `boughtAt`: "comprei noutro sítio" — a compra da linha vai para essa cadeia; o plano fica. */
export function setItemPurchased(
  householdId: string,
  listId: string,
  itemId: string,
  purchased: boolean,
  boughtAt?: { chainId: string; physicalStoreId: string | null },
): Promise<void> {
  return authedRequest<void>(`${listPath(householdId, listId)}/items/${itemId}/${purchased ? "purchase" : "unpurchase"}`, {
    method: "POST",
    ...(purchased && boughtAt ? { body: boughtAt } : {}),
  });
}

export function completeShoppingList(householdId: string, listId: string): Promise<void> {
  return authedRequest<void>(`${listPath(householdId, listId)}/complete`, { method: "POST" });
}

export function cancelShoppingList(householdId: string, listId: string): Promise<void> {
  return authedRequest<void>(`${listPath(householdId, listId)}/cancel`, { method: "POST" });
}

/** Ordem à mão: todos os itens da lista, pela ordem nova. */
export function reorderShoppingListItems(householdId: string, listId: string, itemIds: string[]): Promise<void> {
  return authedRequest<void>(`${listPath(householdId, listId)}/items/order`, { method: "PUT", body: { itemIds } });
}

// --- Loja e preço da compra (DomiOS_API_Fase1.md, adenda 2026-11-09) ---

/** `chainId: null` limpa. Recalcula os preços da prateleira das linhas compradas. A loja física tem de ser da cadeia. */
export function setShoppingListStore(householdId: string, listId: string, chainId: string | null, physicalStoreId: string | null = null): Promise<ShoppingListDto> {
  return authedRequest<ShoppingListDto>(`${listPath(householdId, listId)}/store`, {
    method: "PUT",
    body: { chainId, physicalStoreId },
  });
}

/** Grava o plano escolhido na comparação; a Api calcula o preço planeado de cada linha (adenda 2026-11-12). */
export function setShoppingPlan(householdId: string, listId: string, plan: SetShoppingPlanRequest): Promise<ShoppingListDto> {
  return authedRequest<ShoppingListDto>(`${listPath(householdId, listId)}/plan`, { method: "PUT", body: plan });
}

/** Apaga o plano das linhas por comprar; a compra fica como está. */
export function clearShoppingPlan(householdId: string, listId: string): Promise<ShoppingListDto> {
  return authedRequest<ShoppingListDto>(`${listPath(householdId, listId)}/plan`, { method: "DELETE" });
}

/** Exceção de uma linha; `null` volta à loja da lista. */
export function setShoppingListItemStore(
  householdId: string,
  listId: string,
  itemId: string,
  chainId: string | null,
  physicalStoreId: string | null = null,
): Promise<ShoppingListDto> {
  return authedRequest<ShoppingListDto>(`${listPath(householdId, listId)}/items/${itemId}/store`, {
    method: "PUT",
    body: { chainId, physicalStoreId },
  });
}

/** Total pago pela linha, em EUR; `null` apaga o escrito e volta ao preço da prateleira. */
export function setShoppingListItemPaidPrice(householdId: string, listId: string, itemId: string, amount: number | null): Promise<ShoppingListDto> {
  return authedRequest<ShoppingListDto>(`${listPath(householdId, listId)}/items/${itemId}/paid-price`, {
    method: "PUT",
    body: { amount },
  });
}

export function reopenShoppingList(householdId: string, listId: string): Promise<void> {
  return authedRequest<void>(`${listPath(householdId, listId)}/reopen`, { method: "POST" });
}

// --- Embalagens ---

/** O que uma linha dá em embalagens inteiras: 50 ml de azeite são 1 × 1 L. */
export interface ShoppingItemPackagingDto {
  shoppingListItemId: string;
  productId: string;
  productName: string;
  packageQuantity: number;
  packageUnit: MeasurementUnit;
  packageCount: number;
  /** Sem dados para converter unidades em peso ou volume: é uma embalagem, por estimativa. */
  isEstimate?: boolean;
}

export function getShoppingListPackaging(householdId: string, listId: string): Promise<{ items: ShoppingItemPackagingDto[] }> {
  return authedRequest<{ items: ShoppingItemPackagingDto[] }>(`${listPath(householdId, listId)}/packaging`);
}

// --- Comprado → despensa ---

export interface StoreInPantryResultDto {
  shoppingList: ShoppingListDto;
  storedCount: number;
  /** Itens escritos à mão, sem produto nem ingrediente: não têm onde entrar na despensa. */
  skipped: { shoppingListItemId: string; label: string }[];
}

/** Sem `itemIds`, passa para a despensa tudo o que está comprado e ainda lá não entrou. */
export function storeShoppingListInPantry(
  householdId: string,
  listId: string,
  location: PantryLocation,
  itemIds?: string[],
): Promise<StoreInPantryResultDto> {
  return authedRequest<StoreInPantryResultDto>(`${listPath(householdId, listId)}/store-in-pantry`, {
    method: "POST",
    body: { itemIds: itemIds ?? null, location, overrides: null },
  });
}

// --- Lista do plano (Fase 6, secção 2) ---

export interface PlanShoppingListResultDto {
  shoppingList: ShoppingListDto;
  plannedMealCount: number;
  addedItemCount: number;
  skippedPlannedMealIds: string[];
  /** Linhas que o plano pede e que a lista já cobria: não se acrescentou nada por elas. */
  coveredByListCount: number;
}

export function addPlanToShoppingList(
  householdId: string,
  listId: string,
  from: IsoDate,
  to: IsoDate,
): Promise<PlanShoppingListResultDto> {
  return authedRequest<PlanShoppingListResultDto>(`/households/${householdId}/planned-meals/shopping-list`, {
    method: "POST",
    body: { from, to, shoppingListId: listId, onlyMissing: true, includeOptional: false },
  });
}

// --- Comparação entre lojas (Fase 5) ---

export const UnpricedItemReason = {
  NoProduct: 0,
  NotSoldAnywhere: 1,
} as const;
export type UnpricedItemReason = (typeof UnpricedItemReason)[keyof typeof UnpricedItemReason];

/** Um grupo de itens iguais (mesmo produto, ou mesmo ingrediente, na mesma dimensão), contado junto. */
export interface StoreComparisonItemDto {
  /** Primeiro de `itemIds`. */
  itemId: string;
  itemIds: string[];
  label: string;
  /** Soma do grupo, na unidade base (g, ml, un). */
  requiredAmount: number;
  requiredUnit: MeasurementUnit;
  productId: string;
  productName: string;
  /** Embalagem do produto escolhido; 0 quando a loja não a diz. */
  packageQuantity: number;
  packageUnit: MeasurementUnit;
  packageCount: number;
  quantityComparable: boolean;
  /** As embalagens saíram do peso por unidade ou da densidade do ingrediente: quantidade aproximada (Api, adenda 2026-11-06). */
  quantityConverted?: boolean;
  /** O valor que falta para converter, que o utilizador pode escrever (Api, adenda 2026-11-06 (c)). */
  missingConversion?: MissingConversionDto | null;
  packagePrice: number;
  lineTotal: number;
  cardProductId: string;
  cardLineTotal: number;
  observedAt: string;
}

export interface StoreComparisonStoreDto {
  storeId: string;
  storeName: string;
  chainId: string;
  chainName: string;
  coveredItemCount: number;
  total: number;
  cardTotal: number;
  missingItemIds: string[];
  items: StoreComparisonItemDto[];
  /** Só com a deslocação pedida (adenda 2026-11-09, E.4); `null` sem loja física da cadeia no raio. */
  nearestStore?: NearestStoreDto | null;
  /** Ida e volta, em EUR; os totais sem deslocação continuam em `total`/`cardTotal`. */
  travelCost?: number | null;
  totalWithTravel?: number | null;
  cardTotalWithTravel?: number | null;
}

export interface NearestStoreDto {
  physicalStoreId: string;
  name: string;
  address: string | null;
  roadKm: number;
  roundTripKm: number;
  openingHours: string | null;
}

/** A divisão escolhida com a deslocação contada: pode ter menos lojas do que `split`. */
export interface SplitWithTravelDto {
  coveredItemCount: number;
  storeCount: number;
  total: number;
  cardTotal: number;
  bestStoreId: string | null;
  savingVsBestStore: number;
  cardSavingVsBestStore: number;
  items: { itemId: string; itemIds: string[]; storeId: string; productId: string; lineTotal: number }[];
  /** Lojas físicas pela ordem do percurso. */
  route: string[];
  routeKm: number;
  travelCost: number;
  totalWithTravel: number;
  cardTotalWithTravel: number;
}

export interface TravelInfoDto {
  status: "Included" | "NoStoresInRange";
  origin: { latitude: number; longitude: number };
  costPerKm: number;
  roadFactor: number;
  radiusKm: number;
}

export interface StoreComparisonDto {
  shoppingListId: string;
  currency: string;
  /** Só itens por comprar. */
  itemCount: number;
  unpricedItems: { itemId: string; label: string; reason: UnpricedItemReason }[];
  /** Por cobertura, depois total. */
  stores: StoreComparisonStoreDto[];
  split: {
    coveredItemCount: number;
    storeCount: number;
    total: number;
    cardTotal: number;
    bestStoreId: string | null;
    savingVsBestStore: number;
    cardSavingVsBestStore: number;
    items: { itemId: string; itemIds: string[]; storeId: string; productId: string; lineTotal: number }[];
  };
  /** Só com a deslocação pedida; `null` sem nenhuma loja no raio com artigos. */
  splitWithTravel?: SplitWithTravelDto | null;
  travel?: TravelInfoDto;
}

export interface MissingConversionDto {
  /** O canónico, onde o valor fica gravado. */
  ingredientId: string;
  field: "UnitWeight" | "Density";
}

export interface FillIngredientConversionResultDto {
  ingredientId: string;
  unitWeightGrams: number | null;
  densityGramsPerMilliliter: number | null;
  /** false: alguém já o tinha preenchido; nada mudou. */
  applied: boolean;
}

/** Fica no catálogo, para todas as casas, e só quando ainda não havia valor. */
export function fillIngredientConversion(
  householdId: string,
  ingredientId: string,
  value: { unitWeightGrams: number } | { densityGramsPerMilliliter: number },
): Promise<FillIngredientConversionResultDto> {
  return authedRequest<FillIngredientConversionResultDto>(`/households/${householdId}/ingredients/${ingredientId}/conversion`, {
    method: "PUT",
    body: value,
  });
}

/** Com `origin` (posição do dispositivo, não guardada), conta a ida às lojas físicas mais perto. */
export function getStoreComparison(
  householdId: string,
  listId: string,
  origin?: { latitude: number; longitude: number },
): Promise<StoreComparisonDto> {
  return authedRequest<StoreComparisonDto>(`${listPath(householdId, listId)}/store-comparison`, {
    params: origin ? { lat: origin.latitude, lng: origin.longitude, includeTravel: true } : {},
  });
}
