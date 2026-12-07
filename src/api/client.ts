import {
  dishTypeNames,
  mainProteinNames,
  recipeDifficultyNames,
  type RecipeDifficulty,
  type CategoryDto,
  type ChainDto,
  type CurrentPromotionDto,
  type DishType,
  type DomainEventLogEntryDto,
  type MainProtein,
  type MeasurementUnit,
  type PagedResult,
  type ProductDto,
  type PriceObservationDto,
  type ProductStoreOfferDto,
  type PromotionDto,
  type RecipeCostDto,
  type RecipeDto,
  type RecipeSummaryDto,
} from "./types";
import type { QueryParams } from "./http";

// Com o token: desde DomiOS_Plano_Legal_Publico.md (secção 2.2) a Api responde 401
// `catalog-sign-in-required` a uma leitura do catálogo sem sessão. A sessão só se importa no
// pedido, porque lê o localStorage ao carregar e este módulo também é importado fora do browser.
async function get<T>(path: string, params: QueryParams = {}): Promise<T> {
  const { authedRequest } = await import("../auth/sessionStore");
  return authedRequest<T>(path, { params });
}

/** `groceryOnly` tira os produtos de categorias que não são de supermercado. */
export function searchProducts(
  search: string,
  page = 1,
  pageSize = 20,
  categoryId?: string,
  groceryOnly = false,
): Promise<PagedResult<ProductDto>> {
  return get<PagedResult<ProductDto>>("/products", { search, categoryId, groceryOnly, page, pageSize });
}

export interface IngredientDto {
  ingredientId: string;
  name: string;
  defaultUnit: MeasurementUnit;
  displayName: string | null;
  canonicalIngredientId: string | null;
}

/** Só os canónicos: as variantes ("Cebola roxa") contam como o canónico na despensa. */
export function searchIngredients(search: string, pageSize = 8): Promise<PagedResult<IngredientDto>> {
  return get<PagedResult<IngredientDto>>("/ingredients", { search, canonical: true, pageSize });
}

export function getCategories(hasProducts?: boolean): Promise<CategoryDto[]> {
  return get<CategoryDto[]>("/categories", { hasProducts });
}

export function getProduct(productId: string): Promise<ProductDto> {
  return get<ProductDto>(`/products/${productId}`);
}

/** No máximo `MAX_BATCH_PRODUCT_IDS` ids por pedido; os desconhecidos ficam de fora da resposta. */
export const MAX_BATCH_PRODUCT_IDS = 100;

/** Vários produtos num só pedido (`GET /products/batch?ids=`), pela ordem pedida. */
export function getProductsBatch(productIds: string[]): Promise<ProductDto[]> {
  return get<ProductDto[]>("/products/batch", { ids: productIds.join(",") });
}

export function getProductStoreOffers(productId: string): Promise<ProductStoreOfferDto[]> {
  return get<ProductStoreOfferDto[]>(`/products/${productId}/store-offers`);
}

/**
 * Todas as observações de preço de uma oferta numa loja, da mais antiga à mais recente
 * (`GET /stores/{storeId}/offers/{offerId}/price-history`, anónima). `from` e `to` limitam o período.
 */
export function getPriceHistory(storeId: string, storeOfferId: string, from?: string, to?: string): Promise<PriceObservationDto[]> {
  return get<PriceObservationDto[]>(`/stores/${storeId}/offers/${storeOfferId}/price-history`, { from, to });
}

/**
 * As ofertas de vários produtos num pedido (`GET /products/batch/store-offers?ids=`):
 * uma chave por produto pedido, `[]` para os que não têm ofertas. No máximo
 * `MAX_BATCH_PRODUCT_IDS` ids.
 */
export function getStoreOffersBatch(productIds: string[]): Promise<Record<string, ProductStoreOfferDto[]>> {
  return get<Record<string, ProductStoreOfferDto[]>>("/products/batch/store-offers", { ids: productIds.join(",") });
}

export function searchActivePromotions(page = 1, pageSize = 20): Promise<PagedResult<PromotionDto>> {
  return get<PagedResult<PromotionDto>>("/promotions", { activeNow: true, page, pageSize });
}

export interface RecipeFilters {
  dishType?: DishType;
  mainProtein?: MainProtein;
  difficulty?: RecipeDifficulty;
  /** Só receitas com tempo (preparação + cozedura) até este. */
  maxMinutes?: number;
  /** Só receitas com preço fiável por dose até este, em EUR. */
  maxCostPerServing?: number;
  sort?: RecipeSort;
}

export type RecipeSort = "cost" | "time";

const recipeSortNames: Record<RecipeSort, string> = { cost: "Cost", time: "Time" };

export function searchRecipes(
  search: string,
  page = 1,
  pageSize = 20,
  filters: RecipeFilters = {},
): Promise<PagedResult<RecipeSummaryDto>> {
  return get<PagedResult<RecipeSummaryDto>>("/recipes", {
    search,
    page,
    pageSize,
    dishType: filters.dishType === undefined ? undefined : dishTypeNames[filters.dishType],
    mainProtein: filters.mainProtein === undefined ? undefined : mainProteinNames[filters.mainProtein],
    difficulty: filters.difficulty === undefined ? undefined : recipeDifficultyNames[filters.difficulty],
    maxMinutes: filters.maxMinutes,
    maxCostPerServing: filters.maxCostPerServing,
    sort: filters.sort === undefined ? undefined : recipeSortNames[filters.sort],
  });
}

/** O preço esperado calculado na hora, ingrediente a ingrediente (`GET /recipes/{id}/cost`). */
export function getRecipeCost(recipeId: string): Promise<RecipeCostDto> {
  return get<RecipeCostDto>(`/recipes/${recipeId}/cost`);
}

export function getRecipe(recipeId: string): Promise<RecipeDto> {
  return get<RecipeDto>(`/recipes/${recipeId}`);
}

export function getEvents(aggregateType: string, aggregateId: string): Promise<DomainEventLogEntryDto[]> {
  return get<DomainEventLogEntryDto[]>("/events", { aggregateType, aggregateId });
}

/**
 * Uma entrada por oferta em promoção, mais recente primeiro; `chainId` filtra
 * por cadeia, `categoryId` por categoria (com as subcategorias) e
 * `groceryOnly` tira o que não é de supermercado.
 */
export function searchCurrentPromotions(
  chainId?: string,
  page = 1,
  pageSize = 20,
  categoryId?: string,
  groceryOnly = false,
  requiresCard?: boolean,
  minDiscountPercent?: number,
): Promise<PagedResult<CurrentPromotionDto>> {
  return get<PagedResult<CurrentPromotionDto>>("/promotions/current", {
    chainId,
    categoryId,
    groceryOnly,
    requiresCard,
    minDiscountPercent,
    page,
    pageSize,
  });
}

/** Todas as cadeias, incluindo as fechadas. */
export function getChains(): Promise<ChainDto[]> {
  return get<ChainDto[]>("/chains");
}

export function getPromotion(promotionId: string): Promise<PromotionDto> {
  return get<PromotionDto>(`/promotions/${promotionId}`);
}
