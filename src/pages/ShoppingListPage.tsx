import { Busy } from "../components/Busy";
import { PriceNotice } from "../components/LegalNotices";
import { useEffect, useState, type CSSProperties, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import type { CallerHouseholdDto } from "../api/households";
import {
  addShoppingListItem,
  cancelShoppingList,
  completeShoppingList,
  deleteShoppingListItem,
  getShoppingList,
  getShoppingListPackaging,
  getStoreComparison,
  fillIngredientConversion,
  linkShoppingListItem,
  renameShoppingList,
  reopenShoppingList,
  reorderShoppingListItems,
  setItemPurchased,
  setShoppingListItemPaidPrice,
  setShoppingListItemStore,
  setShoppingListStore,
  setShoppingPlan,
  PaidPriceSource,
  ShoppingListStatus,
  storeShoppingListInPantry,
  shoppingListStatusLabels,
  UnpricedItemReason,
  type ShoppingListDto,
  type ShoppingPlanDto,
  type ShoppingItemPackagingDto,
  type ShoppingListItemDto,
  type StoreComparisonDto,
  type StoreComparisonStoreDto,
  type MissingConversionDto,
  type StoreInPantryResultDto,
} from "../api/shopping";
import { PantryLocation, pantryLocationLabels, pantryLocations } from "../api/pantry";
import { useExpectedPrices } from "../shopping/expectedPrice";
import { MeasurementUnit, measurementUnitLabels, type ChainDto } from "../api/types";
import { describeError } from "../auth/errors";
import { aisleClass, aisleOf } from "../catalog/aisles";
import { useCategories } from "../catalog/useCategories";
import { useActiveChains } from "../catalog/useChains";
import { getDevicePosition, PositionError } from "../catalog/devicePosition";
import { ChainLogo } from "../components/ChainLogo";
import { HouseholdGate } from "../household/HouseholdGate";
import { useProducts } from "../pantry/useProducts";
import { groupByTopCategory, OTHERS_GROUP, type ItemGroup } from "../shopping/groups";
import { moveItem, withPendingOrder } from "../shopping/order";
import { rankStores } from "../shopping/storeRanking";
import { planForStore, planFromSplit, toPlanRequest, type StorePlan } from "../shopping/storePlan";
import { LinkPicker, SuggestionList, type CatalogPick } from "../shopping/CatalogSuggestions";
import { useCatalogSuggestions } from "../shopping/useCatalogSuggestions";
import { numberFormat } from "../i18n/format";
import { tr } from "../i18n";

const quantityFormat = numberFormat({ maximumFractionDigits: 2 });
const money = numberFormat({ style: "currency", currency: "EUR" });
const kmFormat = numberFormat({ maximumFractionDigits: 1 });
const units = Object.values(MeasurementUnit) as MeasurementUnit[];

export function ShoppingListPage() {
  const { id } = useParams();
  if (!id) return null;
  return <HouseholdGate>{(household) => <ShoppingList household={household} listId={id} />}</HouseholdGate>;
}

function ShoppingList({ household, listId }: { household: CallerHouseholdDto; listId: string }) {
  const householdId = household.householdId;
  const [list, setList] = useState<ShoppingListDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [version, setVersion] = useState(0);
  const [comparison, setComparison] = useState<StoreComparisonDto | null>(null);
  const [comparing, setComparing] = useState(false);
  // "Contar deslocação": pede a posição do dispositivo e soma a ida às lojas físicas mais perto.
  const [withTravel, setWithTravel] = useState(false);
  // Aviso antes de comparar: linhas escritas à mão que ainda não estão ligadas a um produto.
  const [checkingLinks, setCheckingLinks] = useState(false);
  const [packaging, setPackaging] = useState<Map<string, ShoppingItemPackagingDto>>(new Map());
  // Modo "Ordenar": ids dos itens por comprar pela ordem que se está a montar; null fora do modo.
  const [draftOrder, setDraftOrder] = useState<string[] | null>(null);
  // Produtos das linhas (agrupar e miniaturas) e os das embalagens a comprar (miniatura das linhas só com ingrediente).
  const products = useProducts([
    ...(list?.items.flatMap((item) => (item.productId ? [item.productId] : [])) ?? []),
    ...[...packaging.values()].map((p) => p.productId),
  ]);
  const categories = useCategories();
  const chains = useActiveChains();
  // O preço esperado de cada linha por comprar: média das lojas vezes as embalagens.
  const expected = useExpectedPrices(list?.items.filter((item) => !item.isPurchased) ?? [], products, packaging);

  useEffect(() => {
    let cancelled = false;
    getShoppingList(householdId, listId)
      .then((result) => !cancelled && setList(result))
      .catch((err: unknown) => !cancelled && setError(describeError(err, { "not-found": tr().shoppingList.notFound })));
    return () => {
      cancelled = true;
    };
  }, [householdId, listId, version]);

  // As embalagens são um extra: se falharem, a lista mostra-se na mesma.
  useEffect(() => {
    let cancelled = false;
    getShoppingListPackaging(householdId, listId)
      .then((result) => !cancelled && setPackaging(new Map(result.items.map((p) => [p.shoppingListItemId, p]))))
      .catch(() => !cancelled && setPackaging(new Map()));
    return () => {
      cancelled = true;
    };
  }, [householdId, listId, version]);

  async function act(action: () => Promise<unknown>) {
    setError(null);
    try {
      await action();
      setComparison(null); // os totais mudam com os itens
      setVersion((v) => v + 1);
    } catch (err) {
      setError(describeError(err, { "invalid-state-transition": tr().shoppingList.closed }));
    }
  }

  /** Pôr uma linha na despensa; se ainda não estava comprada, compra-se primeiro. */
  async function storeOne(item: ShoppingListItemDto, location: PantryLocation) {
    await act(async () => {
      if (!item.isPurchased) await setItemPurchased(householdId, listId, item.shoppingListItemId, true);
      await storeShoppingListInPantry(householdId, listId, location, [item.shoppingListItemId]);
    });
  }

  const unlinked = list?.items.filter((item) => !item.isPurchased && !item.productId && !item.ingredientId) ?? [];

  /** Liga uma linha ao catálogo; se era a última por ligar, compara logo. */
  async function link(item: ShoppingListItemDto, pick: CatalogPick) {
    setError(null);
    try {
      const updated = await linkShoppingListItem(householdId, listId, item.shoppingListItemId, pick.kind === "product" ? { productId: pick.id } : { ingredientId: pick.id });
      setList(updated);
      setComparison(null);
      setVersion((v) => v + 1);
      const stillUnlinked = updated.items.some((i) => !i.isPurchased && !i.productId && !i.ingredientId);
      if (checkingLinks && !stillUnlinked) {
        setCheckingLinks(false);
        await compare();
      }
    } catch (err) {
      setError(describeError(err));
    }
  }

  /** Com linhas por ligar, avisa primeiro; "Comparar mesmo assim" salta o aviso. */
  async function startCompare() {
    if (unlinked.length > 0) {
      setCheckingLinks(true);
      return;
    }
    await compare();
  }

  async function compare(travel = withTravel) {
    setCheckingLinks(false);
    setComparing(true);
    try {
      const origin = travel ? await getDevicePosition() : undefined;
      setComparison(await getStoreComparison(householdId, listId, origin));
    } catch (err) {
      if (err instanceof PositionError) setWithTravel(false);
      setError(err instanceof PositionError ? err.message : describeError(err, { "invalid-argument": tr().shoppingList.portugalOnly }));
    } finally {
      setComparing(false);
    }
  }

  function toggleTravel(on: boolean) {
    setWithTravel(on);
    if (comparison) void compare(on);
  }

  /**
   * Grava o plano escolhido na comparação (adenda 2026-11-12): a loja da lista, as linhas por comprar
   * noutra loja e o preço planeado de cada uma, que a Api calcula. As compradas não mudam.
   */
  function choosePlan(plan: StorePlan) {
    void act(() => setShoppingPlan(householdId, listId, toPlanRequest(plan)));
  }

  if (!list) {
    return error ? (
      <p className="form-error" role="alert">
        {error}
      </p>
    ) : (
      <p className="muted loading">{tr().common.loading}</p>
    );
  }

  const open = list.status === ShoppingListStatus.Open;
  // Depois de comparar: onde cada item fica mais barato, pela divisão da Api.
  const cheapestByItem = new Map<string, { chainName: string; lineTotal: number }>();
  for (const line of comparison?.split.items ?? []) {
    const store = comparison?.stores.find((st) => st.storeId === line.storeId);
    if (!store) continue;
    for (const itemId of line.itemIds) cheapestByItem.set(itemId, { chainName: store.chainName, lineTotal: line.lineTotal });
  }
  const pending = list.items.filter((item) => !item.isPurchased);
  const purchased = list.items.filter((item) => item.isPurchased);
  // Miniatura: a do produto da linha; numa linha só com ingrediente, a da embalagem que se vai comprar.
  const thumbs = new Map<string, string>();
  for (const item of list.items) {
    const productId = item.productId ?? packaging.get(item.shoppingListItemId)?.productId;
    const imageUrl = productId ? products.get(productId)?.imageUrl : null;
    if (imageUrl) thumbs.set(item.shoppingListItemId, imageUrl);
  }
  const notInPantry = purchased.filter((item) => !item.storedInPantryAt);
  // Onde se compra: "Lidl", ou "Lidl · Lidl Matosinhos" com a loja física.
  const storeLabel = (chainId: string | null | undefined, physicalStoreName: string | null | undefined) => {
    if (!chainId || !chains) return null;
    const name = chains.find((c) => c.chainId === chainId)?.name ?? tr().shoppingList.closedStore;
    return physicalStoreName ? `${name} · ${physicalStoreName}` : name;
  };
  // Por comprar com exceção: a loja da linha, diferente da da lista.
  const plannedElsewhere = new Map<string, string>();
  for (const item of pending) {
    const label = item.chainId ? storeLabel(item.chainId, item.physicalStoreName) : null;
    if (label) plannedElsewhere.set(item.shoppingListItemId, label);
  }

  return (
    <div className="page list-page">
      <Link to="/listas" className="back-link">
        {tr().shoppingList.back}
      </Link>
      <header className="list-head">
        <span className="list-tally-count" aria-hidden="true">
          {pending.length}
        </span>
        <div className="list-head-text">
          <ListName list={list} onRename={(name) => act(() => renameShoppingList(householdId, listId, name))} />
          <p className="page-head-sub">
            {list.status !== ShoppingListStatus.Open && (
              <span className={`status-tag status-${list.status}`}>{shoppingListStatusLabels[list.status]}</span>
            )}{" "}
            {tr().shoppingList.pendingOf(pending.length, list.items.length)} · {household.name}
          </p>
          {list.status !== ShoppingListStatus.Cancelled && (
            <ListStore
              chains={chains}
              chainId={list.chainId ?? null}
              place={list.physicalStoreName ?? null}
              elsewhere={plannedElsewhere.size}
              onChange={(chainId) => act(() => setShoppingListStore(householdId, listId, chainId))}
            />
          )}
        </div>
      </header>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="list-layout">
        <div className="list-main">
          {open && (
            <AddItemForm
              onAdd={(label, amount, unit, pick) =>
                act(() =>
                  addShoppingListItem(householdId, listId, {
                    label,
                    quantity: { amount, unit },
                    productId: pick?.kind === "product" ? pick.id : null,
                    ingredientId: pick?.kind === "ingredient" ? pick.id : null,
                  }),
                )
              }
            />
          )}

          {list.items.length === 0 ? (
            <p className="empty-state">
              {tr().shoppingList.empty.before} <Link to="/plano">{tr().shoppingList.empty.link}</Link>
              {tr().shoppingList.empty.after}
            </p>
          ) : (
            <>
              <div className="section-head pending-head">
                <h2>{tr().shoppingList.toBuy(pending.length)}</h2>
                {open && pending.length > 1 && !draftOrder && (
                  <button type="button" className="link-button" onClick={() => setDraftOrder(pending.map((item) => item.shoppingListItemId))}>
                    {tr().shoppingList.sort}
                  </button>
                )}
              </div>
              {pending.length === 0 ? (
                <p className="muted">{tr().shoppingList.allBought}</p>
              ) : draftOrder ? (
                <OrderItems
                  items={draftOrder.flatMap((itemId) => pending.filter((item) => item.shoppingListItemId === itemId))}
                  onMove={(index, delta) => setDraftOrder(moveItem(draftOrder, index, delta))}
                  onDone={() => {
                    const order = withPendingOrder(list.items, draftOrder);
                    setDraftOrder(null);
                    void act(() => reorderShoppingListItems(householdId, listId, order));
                  }}
                  onCancel={() => setDraftOrder(null)}
                />
              ) : (
                <PendingItems
                  items={pending}
                  groups={categories && (products.size > 0 || !pending.some((item) => item.productId)) ? groupByTopCategory(pending, products, categories, (item) => item.productId ?? packaging.get(item.shoppingListItemId)?.productId) : null}
                  open={open}
                  cheapest={cheapestByItem}
                  planned={plannedElsewhere}
                  packaging={packaging}
                  thumbs={thumbs}
                  chains={chains}
                  onToggle={(item) => act(() => setItemPurchased(householdId, listId, item.shoppingListItemId, true))}
                  onBuyElsewhere={(item, chainId) =>
                    act(() => setItemPurchased(householdId, listId, item.shoppingListItemId, true, { chainId, physicalStoreId: null }))
                  }
                  onDelete={(item) => act(() => deleteShoppingListItem(householdId, listId, item.shoppingListItemId))}
                  onLink={link}
                  expected={expected}
                  onStore={storeOne}
                />
              )}
              {purchased.length > 0 && (
                // Fechada por omissão: o que já se comprou sai da vista, mas desmarca-se aqui.
                <details className="bought-section">
                  <summary>
                    <h2>{tr().shoppingList.bought(purchased.length)}</h2>
                  </summary>
                  <PurchasedTotal items={purchased} />
                  {list.plan && <PlanSummary plan={list.plan} />}
                  <ItemList
                    items={purchased}
                    open={open}
                    packaging={packaging}
                    thumbs={thumbs}
                    chains={chains}
                    onToggle={(item) => act(() => setItemPurchased(householdId, listId, item.shoppingListItemId, false))}
                    onDelete={(item) => act(() => deleteShoppingListItem(householdId, listId, item.shoppingListItemId))}
                    onStore={storeOne}
                    pricing={
                      list.status === ShoppingListStatus.Cancelled
                        ? undefined
                        : {
                            chains,
                            listChainId: list.chainId ?? null,
                            // Sem act(): um erro fica no formulário da linha, que não fecha.
                            onSave: async (item, amount, chainId) => {
                              try {
                                if (chainId !== (item.chainId ?? null)) {
                                  await setShoppingListItemStore(householdId, listId, item.shoppingListItemId, chainId);
                                }
                                if (amount !== undefined) {
                                  await setShoppingListItemPaidPrice(householdId, listId, item.shoppingListItemId, amount);
                                }
                              } finally {
                                // A loja pode ter mudado mesmo que o preço falhe.
                                setVersion((v) => v + 1);
                              }
                            },
                          }
                    }
                  />
                </details>
              )}
            </>
          )}

          {list.status !== ShoppingListStatus.Cancelled && notInPantry.length > 0 && (
            <StoreInPantryPanel
              count={notInPantry.length}
              onStore={async (location) => {
                const result = await storeShoppingListInPantry(householdId, listId, location);
                setVersion((v) => v + 1);
                return result;
              }}
            />
          )}

          <div className="button-row list-status-actions">
            {open ? (
              <>
                <button type="button" className="button-primary" onClick={() => act(() => completeShoppingList(householdId, listId))}>
                  {tr().shoppingList.complete}
                </button>
                <button type="button" className="button-secondary" onClick={() => act(() => cancelShoppingList(householdId, listId))}>
                  {tr().shoppingList.cancel}
                </button>
              </>
            ) : (
              <button type="button" className="button-secondary" onClick={() => act(() => reopenShoppingList(householdId, listId))}>
                {tr().shoppingList.reopen}
              </button>
            )}
          </div>
        </div>

        {pending.length > 0 && (
          <aside className="list-side">
            <section className="side-block comparison-panel">
              <div className="side-head">
                <h2>{tr().shoppingList.cheapest}</h2>
              </div>
              {checkingLinks && unlinked.length > 0 && (
                <UnlinkedWarning items={unlinked} onLink={link} onCompareAnyway={() => void compare()} onCancel={() => setCheckingLinks(false)} />
              )}
              <label className="travel-toggle">
                <input type="checkbox" checked={withTravel} disabled={comparing} onChange={(e) => toggleTravel(e.target.checked)} />
                {tr().shoppingList.countTravel} <span className="muted">{tr().shoppingList.travelHint}</span>
              </label>
              {!comparison ? (
                !checkingLinks && (
                  <>
                    <p className="side-empty">{tr().shoppingList.compareHint}</p>
                    <button type="button" className="button-secondary" onClick={() => void startCompare()} disabled={comparing}>
                      {comparing ? <Busy>{tr().shoppingList.comparing}</Busy> : tr().shoppingList.compare}
                    </button>
                  </>
                )
              ) : (
                <Comparison
                  comparison={comparison}
                  items={list.items}
                  householdId={householdId}
                  onRecompare={() => compare()}
                  choice={
                    open
                      ? {
                          pendingIds: pending.map((item) => item.shoppingListItemId),
                          listChainId: list.chainId ?? null,
                          hasExceptions: plannedElsewhere.size > 0,
                          onChoose: choosePlan,
                        }
                      : null
                  }
                />
              )}
            </section>
          </aside>
        )}
      </div>
    </div>
  );
}

/** O que está comprado e ainda fora da despensa: um clique e entra, com o sítio escolhido. */
function StoreInPantryPanel({ count, onStore }: { count: number; onStore: (location: PantryLocation) => Promise<StoreInPantryResultDto> }) {
  const [location, setLocation] = useState<PantryLocation>(PantryLocation.Pantry);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<StoreInPantryResultDto | null>(null);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      setResult(await onStore(location));
    } catch (err) {
      setError(describeError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="panel store-in-pantry">
      <h2>{tr().shoppingList.toPantry}</h2>
      <p className="muted">
        {tr().shoppingList.notInPantry(count)}
      </p>
      <form className="inline-form" onSubmit={handleSubmit}>
        <select className="category-select" aria-label={tr().shoppingList.whereStored} value={location} onChange={(e) => setLocation(Number(e.target.value) as PantryLocation)}>
          {pantryLocations.map((loc) => (
            <option key={loc} value={loc}>
              {pantryLocationLabels[loc]}
            </option>
          ))}
        </select>
        <button type="submit" className="button-primary" disabled={submitting}>
          {submitting ? <Busy>{tr().common.saving}</Busy> : tr().shoppingList.toPantry}
        </button>
      </form>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {result && (
        <p className="notice inline-notice">
          {tr().shoppingList.stored(result.storedCount)} <Link to="/despensa">{tr().shoppingList.pantryLink}</Link>.
          {result.skipped.length > 0 &&
            tr().shoppingList.skipped(result.skipped.map((s) => s.label).join(", "))}
        </p>
      )}
    </section>
  );
}

function ListName({ list, onRename }: { list: ShoppingListDto; onRename: (name: string) => void }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(list.name);

  if (!editing) {
    return (
      <h1 className="list-title">
        {list.name}
        {list.status === ShoppingListStatus.Open && (
          <button
            type="button"
            className="link-button"
            onClick={() => {
              setName(list.name);
              setEditing(true);
            }}
          >
            {tr().shoppingList.rename}
          </button>
        )}
      </h1>
    );
  }

  return (
    <form
      className="inline-form list-title"
      onSubmit={(e) => {
        e.preventDefault();
        if (name.trim()) onRename(name.trim());
        setEditing(false);
      }}
    >
      <input type="text" aria-label={tr().shoppingList.listName} required maxLength={200} value={name} onChange={(e) => setName(e.target.value)} />
      <button type="submit" className="button-primary">
        {tr().common.save}
      </button>
      <button type="button" className="link-button" onClick={() => setEditing(false)}>
        {tr().common.cancel}
      </button>
    </form>
  );
}

/** Linhas por ligar, antes de comparar: cada uma com as sugestões do catálogo; ligar a última compara. */
function UnlinkedWarning({
  items,
  onLink,
  onCompareAnyway,
  onCancel,
}: {
  items: ShoppingListItemDto[];
  onLink: (item: ShoppingListItemDto, pick: CatalogPick) => void;
  onCompareAnyway: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="notice unlinked-warning" role="status">
      <p>
        {tr().shoppingList.unlinked(items.length)}
      </p>
      <ul className="unlinked-list">
        {items.map((item) => (
          <li key={item.shoppingListItemId}>
            <strong>{item.label}</strong>
            <LinkPicker label={item.label} onPick={(pick) => onLink(item, pick)} />
          </li>
        ))}
      </ul>
      <div className="button-row">
        <button type="button" className="button-secondary" onClick={onCompareAnyway}>
          {tr().shoppingList.compareAnyway}
        </button>
        <button type="button" className="link-button" onClick={onCancel}>
          {tr().common.cancel}
        </button>
      </div>
    </div>
  );
}

function AddItemForm({ onAdd }: { onAdd: (label: string, amount: number, unit: MeasurementUnit, pick: CatalogPick | null) => void }) {
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("1");
  const [unit, setUnit] = useState<MeasurementUnit>(MeasurementUnit.Unit);
  // A escolha feita nas sugestões; escrever outra vez desfaz-a.
  const [pick, setPick] = useState<CatalogPick | null>(null);
  const suggestions = useCatalogSuggestions(label, pick === null);

  function handlePick(chosen: CatalogPick) {
    setPick(chosen);
    setLabel(chosen.name);
    if (chosen.kind === "product") setUnit(chosen.product.packageUnit);
    else setUnit(chosen.ingredient.defaultUnit);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const value = Number(amount.replace(",", "."));
    if (!label.trim() || !(value > 0)) return;
    onAdd(label.trim(), value, unit, pick);
    setLabel("");
    setAmount("1");
    setPick(null);
  }

  return (
    <form className="inline-form add-item-form" onSubmit={handleSubmit}>
      <div className="add-item-field">
        <input
          type="text"
          aria-label={tr().shoppingList.item}
          placeholder={tr().shoppingList.addItem}
          required
          maxLength={200}
          value={label}
          onChange={(e) => {
            setLabel(e.target.value);
            setPick(null);
          }}
        />
        {pick ? (
          <p className="muted add-item-linked">{tr().shoppingList.linkedTo(pick.kind, pick.name)}</p>
        ) : (
          <SuggestionList suggestions={suggestions} onPick={handlePick} />
        )}
      </div>
      <input type="text" inputMode="decimal" aria-label={tr().shoppingList.quantity} className="amount-input" value={amount} onChange={(e) => setAmount(e.target.value)} />
      <select className="category-select" aria-label={tr().shoppingList.unit} value={unit} onChange={(e) => setUnit(Number(e.target.value) as MeasurementUnit)}>
        {units.map((u) => (
          <option key={u} value={u}>
            {measurementUnitLabels[u]}
          </option>
        ))}
      </select>
      <button type="submit" className="button-primary">
        {tr().shoppingList.add}
      </button>
    </form>
  );
}

/** Modo "Ordenar": a lista sem grupos, pela ordem guardada, com setas; grava ao sair. */
function OrderItems({
  items,
  onMove,
  onDone,
  onCancel,
}: {
  items: ShoppingListItemDto[];
  onMove: (index: number, delta: -1 | 1) => void;
  onDone: () => void;
  onCancel: () => void;
}) {
  return (
    <>
      <p className="muted">{tr().shoppingList.orderHint}</p>
      <ol className="pantry-list order-list">
        {items.map((item, index) => (
          <li key={item.shoppingListItemId} className="list-row">
            <span className="meal-title">{item.label}</span>
            <span className="order-buttons">
              <button type="button" className="icon-button" aria-label={tr().shoppingList.moveUp(item.label)} disabled={index === 0} onClick={() => onMove(index, -1)}>
                ↑
              </button>
              <button
                type="button"
                className="icon-button"
                aria-label={tr().shoppingList.moveDown(item.label)}
                disabled={index === items.length - 1}
                onClick={() => onMove(index, 1)}
              >
                ↓
              </button>
            </span>
          </li>
        ))}
      </ol>
      <div className="button-row">
        <button type="button" className="button-primary" onClick={onDone}>
          {tr().shoppingList.saveOrder}
        </button>
        <button type="button" className="button-secondary" onClick={onCancel}>
          {tr().common.cancel}
        </button>
      </div>
    </>
  );
}

/** Por comprar, agrupados pela categoria de topo; sem grupos (ou só um), lista simples. */
function PendingItems({
  items,
  groups,
  ...rest
}: {
  items: ShoppingListItemDto[];
  groups: ItemGroup[] | null;
  open: boolean;
  cheapest: Map<string, { chainName: string; lineTotal: number }>;
  planned: Map<string, string>;
  packaging: Map<string, ShoppingItemPackagingDto>;
  thumbs: Map<string, string>;
  chains: ChainDto[] | null;
  onToggle: (item: ShoppingListItemDto) => void;
  onBuyElsewhere: (item: ShoppingListItemDto, chainId: string) => void;
  onDelete: (item: ShoppingListItemDto) => void;
  onLink: (item: ShoppingListItemDto, pick: CatalogPick) => void;
  expected?: Map<string, number>;
  onStore?: (item: ShoppingListItemDto, location: PantryLocation) => Promise<void>;
}) {
  if (!groups || groups.length < 2) return <ItemList items={items} {...rest} />;
  return (
    <>
      {groups.map((group) => (
        <section key={group.name} className={`item-group ${aisleClass(group.name === OTHERS_GROUP ? null : aisleOf(group.name))}`}>
          <h3>
            <span className="aisle-dot" aria-hidden="true" />
            {group.name === OTHERS_GROUP ? tr().shoppingList.others : group.name} <span className="muted">({group.items.length})</span>
          </h3>
          <ItemList items={group.items} {...rest} />
        </section>
      ))}
    </>
  );
}

function ItemList({
  items,
  open,
  cheapest,
  planned,
  packaging,
  thumbs,
  chains,
  onToggle,
  onBuyElsewhere,
  onDelete,
  onLink,
  expected,
  onStore,
  pricing,
}: {
  items: ShoppingListItemDto[];
  open: boolean;
  cheapest?: Map<string, { chainName: string; lineTotal: number }>;
  /** Por comprar: a loja planeada para a linha, quando não é a da lista. */
  planned?: Map<string, string>;
  packaging?: Map<string, ShoppingItemPackagingDto>;
  /** Imagem por linha; sem nenhuma nesta lista, não se reserva o espaço. */
  thumbs?: Map<string, string>;
  chains?: ChainDto[] | null;
  onToggle: (item: ShoppingListItemDto) => void;
  /** Por comprar com plano: "Comprei noutro sítio". */
  onBuyElsewhere?: (item: ShoppingListItemDto, chainId: string) => void;
  onDelete: (item: ShoppingListItemDto) => void;
  onLink?: (item: ShoppingListItemDto, pick: CatalogPick) => void;
  /** Por comprar: o preço esperado da linha (média das lojas vezes as embalagens). */
  expected?: Map<string, number>;
  /** "Pôr na despensa" a partir do menu da linha; numa linha por comprar compra-a primeiro. */
  onStore?: (item: ShoppingListItemDto, location: PantryLocation) => Promise<void>;
  /** Só nas compradas: preço pago e loja da linha. */
  pricing?: PricingProps;
}) {
  const [linking, setLinking] = useState<string | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const withThumbs = thumbs !== undefined && items.some((item) => thumbs.has(item.shoppingListItemId));
  return (
    <ul className="pantry-list">
      {items.map((item) => (
        <li key={item.shoppingListItemId} className={`list-row${item.isPurchased ? " is-purchased" : ""}`}>
          <label className="item-check">
            <input type="checkbox" checked={item.isPurchased} disabled={!open} onChange={() => onToggle(item)} />
            {withThumbs && (
              <span className={`list-thumb${thumbs.has(item.shoppingListItemId) ? "" : " is-empty"}`} aria-hidden="true">
                {thumbs.has(item.shoppingListItemId) && (
                  <img
                    src={thumbs.get(item.shoppingListItemId)}
                    alt=""
                    loading="lazy"
                    // Imagem da loja que deixou de existir: fica a caixa vazia, sem o ícone partido.
                    onError={(e) => {
                      e.currentTarget.style.visibility = "hidden";
                    }}
                  />
                )}
              </span>
            )}
            <span className="item-text">
            <button
              type="button"
              className="item-name"
              aria-expanded={menuFor === item.shoppingListItemId}
              aria-label={tr().shoppingList.itemOptions(item.label)}
              onClick={(event) => {
                event.preventDefault();
                setMenuFor(menuFor === item.shoppingListItemId ? null : item.shoppingListItemId);
              }}
            >
              <span className="meal-title" title={item.label}>{item.label}</span>
            </button>
              {!!item.sourceRecipes?.length && (
                <span className="item-recipes" title={item.sourceRecipes.map((r) => r.title).join(", ")}>
                  {tr().shoppingList.forRecipes}{" "}
                  {item.sourceRecipes.map((recipe, index) => (
                    <span key={recipe.recipeId}>
                      {index > 0 && ", "}
                      <Link to={`/receitas/${recipe.recipeId}`}>{recipe.title}</Link>
                    </span>
                  ))}
                </span>
              )}
            </span>
          </label>
          <span className="muted">
            {quantityFormat.format(item.quantity.amount)} {measurementUnitLabels[item.quantity.unit]}
          </span>
          {packaging?.get(item.shoppingListItemId) && (
            <span className="pill pill-accent2" title={packaging.get(item.shoppingListItemId)!.productName}>
              {packaging.get(item.shoppingListItemId)!.isEstimate && `${tr().shoppingList.estimate} `}
              {tr().shoppingList.buyPackages(
                packaging.get(item.shoppingListItemId)!.packageCount,
                formatQuantity(packaging.get(item.shoppingListItemId)!.packageQuantity, packaging.get(item.shoppingListItemId)!.packageUnit),
              )}
            </span>
          )}
          {item.storedInPantryAt && <span className="pill pill-muted">{tr().shoppingList.inPantry}</span>}
          {!item.isPurchased && planned?.get(item.shoppingListItemId) && (
            <span className="pill pill-muted" title={tr().shoppingList.plannedHereHint}>
              {tr().shoppingList.at(planned.get(item.shoppingListItemId)!)}
            </span>
          )}
          {item.isPurchased && item.followedPlan === false && (
            <span className="pill pill-muted" title={tr().shoppingList.boughtElsewhereHint}>
              {tr().shoppingList.plannedAt(chains?.find((c) => c.chainId === item.plannedChainId)?.name ?? tr().shoppingList.otherStore)}
            </span>
          )}
          {open && !item.isPurchased && item.plannedChainId && onBuyElsewhere && chains && (
            <BuyElsewhere item={item} chains={chains} onPick={(chainId) => onBuyElsewhere(item, chainId)} />
          )}
          {pricing && item.isPurchased && <PaidPrice item={item} {...pricing} />}
          {open && onLink && !item.isPurchased && !item.productId && !item.ingredientId && (
            <button
              type="button"
              className="link-button list-row-link"
              title={tr().shoppingList.noProductHint}
              onClick={() => setLinking(linking === item.shoppingListItemId ? null : item.shoppingListItemId)}
            >
              {tr().shoppingList.linkProduct}
            </button>
          )}
          {linking === item.shoppingListItemId && onLink && (
            <LinkPicker
              label={item.label}
              onCancel={() => setLinking(null)}
              onPick={(pick) => {
                setLinking(null);
                onLink(item, pick);
              }}
            />
          )}
          {cheapest?.get(item.shoppingListItemId) && (
            <span className="list-row-price">
              {cheapest.get(item.shoppingListItemId)!.chainName}{" "}
              <span className="price-tag">{money.format(cheapest.get(item.shoppingListItemId)!.lineTotal)}</span>
            </span>
          )}
          {!item.isPurchased && !cheapest?.get(item.shoppingListItemId) && expected?.get(item.shoppingListItemId) !== undefined && (
            <span className="list-row-price" title={tr().shoppingList.expectedPrice(money.format(expected.get(item.shoppingListItemId)!))}>
              <span className="price-tag">≈ {money.format(expected.get(item.shoppingListItemId)!)}</span>
            </span>
          )}
          {open && (
            <button type="button" className="icon-danger" aria-label={tr().shoppingList.removeItem(item.label)} title={tr().shoppingList.remove} onClick={() => onDelete(item)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 7h14M10 7V5h4v2M7 7l1 12a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1l1-12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
          {menuFor === item.shoppingListItemId && (
            <ItemMenu
              item={item}
              open={open}
              productId={item.productId ?? packaging?.get(item.shoppingListItemId)?.productId ?? null}
              expected={expected?.get(item.shoppingListItemId) ?? null}
              onToggle={() => {
                setMenuFor(null);
                onToggle(item);
              }}
              onStore={onStore && (async (location) => {
                await onStore(item, location);
                setMenuFor(null);
              })}
              onClose={() => setMenuFor(null)}
            />
          )}
        </li>
      ))}
    </ul>
  );
}

/** O que se pode fazer com uma linha: ver o artigo, marcá-la e pô-la na despensa sem passar pela lista toda. */
function ItemMenu({
  item,
  open,
  productId,
  expected,
  onToggle,
  onStore,
  onClose,
}: {
  item: ShoppingListItemDto;
  open: boolean;
  productId: string | null;
  expected: number | null;
  onToggle: () => void;
  onStore?: (location: PantryLocation) => Promise<void>;
  onClose: () => void;
}) {
  const t = tr().shoppingList;
  const [location, setLocation] = useState<PantryLocation>(PantryLocation.Pantry);
  const [busy, setBusy] = useState(false);
  const storable = Boolean(item.productId || item.ingredientId);

  return (
    <div className="list-row-menu" role="group" aria-label={t.itemOptions(item.label)}>
      {productId ? <Link to={`/produtos/${productId}`}>{t.seeDetail}</Link> : <span className="muted">{t.noDetail}</span>}
      <p className="muted">{expected !== null ? t.expectedPrice(money.format(expected)) : !item.isPurchased && t.noExpectedPrice}</p>
      <div className="inline-form">
        {open && (
          <button type="button" className="link-button" onClick={onToggle}>
            {item.isPurchased ? t.unmarkBought : t.markBought}
          </button>
        )}
        {item.storedInPantryAt ? (
          <span className="muted">{t.alreadyInPantry}</span>
        ) : !storable ? (
          <span className="muted">{t.handWritten}</span>
        ) : (
          open &&
          onStore && (
            <>
              <select className="category-select" aria-label={t.whereStored} value={location} onChange={(e) => setLocation(Number(e.target.value) as PantryLocation)}>
                {pantryLocations.map((loc) => (
                  <option key={loc} value={loc}>
                    {pantryLocationLabels[loc]}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="button-primary"
                disabled={busy}
                onClick={async () => {
                  setBusy(true);
                  try {
                    await onStore(location);
                  } finally {
                    setBusy(false);
                  }
                }}
              >
                {busy ? <Busy>{tr().common.saving}</Busy> : item.isPurchased ? t.toPantryOne : t.boughtToPantryOne}
              </button>
            </>
          )
        )}
        <button type="button" className="link-button" onClick={onClose}>
          {t.closeOptions}
        </button>
      </div>
    </div>
  );
}

interface PricingProps {
  chains: ChainDto[] | null;
  listChainId: string | null;
  /** `amount`: undefined não mexe no preço; null volta ao da prateleira. `chainId`: null segue a lista. */
  onSave: (item: ShoppingListItemDto, amount: number | null | undefined, chainId: string | null) => Promise<void>;
}

/** Onde se fez (ou se vai fazer) a compra: dá o preço da prateleira às linhas compradas. */
function ListStore({
  chains,
  chainId,
  place,
  elsewhere,
  onChange,
}: {
  chains: ChainDto[] | null;
  chainId: string | null;
  /** A loja física escolhida, se o nome é conhecido. */
  place: string | null;
  /** Itens por comprar planeados noutra loja. */
  elsewhere: number;
  onChange: (chainId: string | null) => void;
}) {
  if (!chains) return null;
  return (
    <label className="list-store">
      <span className="muted">{tr().shoppingList.shoppingAt}</span>
      <select className="category-select" value={chainId ?? ""} onChange={(e) => onChange(e.target.value || null)}>
        <option value="">{tr().shoppingList.storeTbd}</option>
        {chains.map((chain) => (
          <option key={chain.chainId} value={chain.chainId}>
            {chain.name}
          </option>
        ))}
        {/* A cadeia guardada pode ter fechado entretanto: mostra-se na mesma. */}
        {chainId && !chains.some((c) => c.chainId === chainId) && <option value={chainId}>{tr().shoppingList.closedStore}</option>}
      </select>
      {place && <span className="muted">{place}</span>}
      {elsewhere > 0 && <span className="muted">{tr().shoppingList.elsewhere(elsewhere)}</span>}
    </label>
  );
}

/** "Comprei noutro sítio": pica a linha como comprada noutra cadeia; o plano fica como estava. */
function BuyElsewhere({ item, chains, onPick }: { item: ShoppingListItemDto; chains: ChainDto[]; onPick: (chainId: string) => void }) {
  const [picking, setPicking] = useState(false);
  if (!picking) {
    return (
      <button type="button" className="link-button list-row-link" onClick={() => setPicking(true)}>
        {tr().shoppingList.boughtElsewhere}
      </button>
    );
  }
  return (
    <select
      className="category-select"
      aria-label={tr().shoppingList.whereBoughtItem(item.label)}
      autoFocus
      value=""
      onBlur={() => setPicking(false)}
      onChange={(e) => {
        setPicking(false);
        if (e.target.value) onPick(e.target.value);
      }}
    >
      <option value="">{tr().shoppingList.whereBought}</option>
      {chains
        .filter((chain) => chain.chainId !== item.effectiveChainId)
        .map((chain) => (
          <option key={chain.chainId} value={chain.chainId}>
            {chain.name}
          </option>
        ))}
    </select>
  );
}

/** Como a compra correu contra o plano: os totais só das linhas com os dois preços. */
function PlanSummary({ plan }: { plan: ShoppingPlanDto }) {
  const bought = plan.boughtAsPlanned + plan.boughtElsewhere;
  if (bought === 0) return null;
  const place = [plan.chainName, plan.physicalStoreName].filter(Boolean).join(" · ");
  return (
    <p className="muted purchased-total">
      {tr().shoppingList.plan}{place && ` (${place})`}
      {plan.plannedTotal > 0 && (
        <>
          {tr().shoppingList.plannedPaid.planned} {money.format(plan.plannedTotal)}{tr().shoppingList.plannedPaid.paid} <strong className="price-tag">{money.format(plan.paidTotal)}</strong>
        </>
      )}
      {plan.boughtElsewhere > 0 && tr().shoppingList.planElsewhere(plan.boughtElsewhere)}
      {plan.outsidePlan > 0 && tr().shoppingList.outsidePlan(plan.outsidePlan)}
    </p>
  );
}

/** Soma do que já se pagou nesta lista, com a parte estimada pela prateleira à parte. */
function PurchasedTotal({ items }: { items: ShoppingListItemDto[] }) {
  const priced = items.filter((item) => item.paidPrice?.currency === "EUR");
  if (priced.length === 0) return null;
  const total = priced.reduce((sum, item) => sum + item.paidPrice!.amount, 0);
  const estimated = priced
    .filter((item) => item.paidPriceSource === PaidPriceSource.Offer)
    .reduce((sum, item) => sum + item.paidPrice!.amount, 0);
  const missing = items.length - priced.length;
  return (
    <p className="muted purchased-total">
      {tr().shoppingList.paid} <strong className="price-tag">{money.format(total)}</strong>
      {estimated > 0 && tr().shoppingList.shelfPart(money.format(estimated))}
      {missing > 0 && ` · ${tr().shoppingList.unpriced(missing)}`}
    </p>
  );
}

/** Preço de uma linha comprada: o escrito, o da prateleira, ou nenhum; abre um formulário curto. */
function PaidPrice({ item, chains, listChainId, onSave }: { item: ShoppingListItemDto } & PricingProps) {
  const [editing, setEditing] = useState(false);
  const [amount, setAmount] = useState("");
  const [chainId, setChainId] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const typed = item.paidPriceSource === PaidPriceSource.Typed;
  const chainName = (id: string | null | undefined) => chains?.find((c) => c.chainId === id)?.name ?? null;
  const ownChain = item.chainId ? chainName(item.chainId) : null;

  function start() {
    setAmount(typed && item.paidPrice ? String(item.paidPrice.amount).replace(".", ",") : "");
    setChainId(item.chainId ?? "");
    setError(null);
    setEditing(true);
  }

  async function save(nextAmount: number | null | undefined) {
    setSaving(true);
    setError(null);
    try {
      await onSave(item, nextAmount, chainId || null);
      setEditing(false);
    } catch (err) {
      setError(
        describeError(err, {
          "invalid-state-transition": tr().shoppingList.priceErrors.cancelled,
          "invalid-argument": tr().shoppingList.priceErrors.range,
          "not-found": tr().shoppingList.priceErrors.noStore,
        }),
      );
    } finally {
      setSaving(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const text = amount.trim();
    if (text === "") {
      // Sem valor: só a loja muda; o preço escrito, se havia, fica.
      void save(undefined);
      return;
    }
    const value = Number(text.replace(",", "."));
    if (!Number.isFinite(value) || value < 0 || value > 10000) {
      setError(tr().shoppingList.priceErrors.range);
      return;
    }
    void save(Math.round(value * 100) / 100);
  }

  if (!editing) {
    return (
      <button
        type="button"
        className="link-button paid-price"
        title={typed ? tr().shoppingList.typedHint : item.paidPrice ? tr().shoppingList.shelfHint : tr().shoppingList.writeHint}
        onClick={start}
      >
        {item.paidPrice ? (
          <>
            <span className="price-tag">{money.format(item.paidPrice.amount)}</span>
            {!typed && <span className="muted">{tr().shoppingList.shelf}</span>}
          </>
        ) : (
          tr().shoppingList.howMuchPaid
        )}
        {ownChain && <span className="muted"> · {ownChain}</span>}
      </button>
    );
  }

  const listChain = chainName(listChainId);
  return (
    <form className="inline-form paid-price-form" onSubmit={submit}>
      <label>
        <span className="muted">{tr().shoppingList.paidLine}</span>{" "}
        <input
          type="text"
          inputMode="decimal"
          className="amount-input"
          placeholder={item.paidPrice && !typed ? String(item.paidPrice.amount).replace(".", ",") : "0,00"}
          aria-label={tr().shoppingList.paidFor(item.label)}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          autoFocus
        />{" "}
        €
      </label>
      {chains && (
        <select className="category-select" aria-label={tr().shoppingList.lineStore} value={chainId} onChange={(e) => setChainId(e.target.value)}>
          <option value="">{tr().shoppingList.likeList(listChain)}</option>
          {chains.map((chain) => (
            <option key={chain.chainId} value={chain.chainId}>
              {chain.name}
            </option>
          ))}
        </select>
      )}
      <button type="submit" className="button-primary" disabled={saving}>
        {saving ? <Busy>{tr().common.saving}</Busy> : tr().common.save}
      </button>
      {typed && (
        <button type="button" className="link-button" disabled={saving} onClick={() => void save(null)} title={tr().shoppingList.clearTyped}>
          {tr().shoppingList.useShelf}
        </button>
      )}
      <button type="button" className="link-button" onClick={() => setEditing(false)}>
        {tr().common.cancel}
      </button>
      {error && (
        <span className="form-error" role="alert">
          {error}
        </span>
      )}
    </form>
  );
}

/** Unidade base da Api (g, ml) passa a kg/l a partir de 1000. */
function formatQuantity(amount: number, unit: MeasurementUnit): string {
  if (unit === MeasurementUnit.Gram && amount >= 1000) return `${quantityFormat.format(amount / 1000)} kg`;
  if (unit === MeasurementUnit.Milliliter && amount >= 1000) return `${quantityFormat.format(amount / 1000)} l`;
  return `${quantityFormat.format(amount)} ${measurementUnitLabels[unit]}`;
}

function Comparison({
  comparison,
  items,
  householdId,
  onRecompare,
  choice,
}: {
  comparison: StoreComparisonDto;
  items: ShoppingListItemDto[];
  householdId: string;
  onRecompare: () => Promise<void>;
  /** Só com a lista aberta: escolher onde comprar grava a loja da lista e as exceções. */
  choice: { pendingIds: string[]; listChainId: string | null; hasExceptions: boolean; onChoose: (plan: StorePlan) => void } | null;
}) {
  const labelOf = (itemId: string) => items.find((i) => i.shoppingListItemId === itemId)?.label ?? "?";
  const { split } = comparison;
  // A loja de referência da Api para a divisão de compra (sem deslocação).
  const splitBest = comparison.stores.find((s) => s.storeId === split.bestStoreId) ?? comparison.stores[0];

  // A Api devolve todas as lojas abertas, mesmo sem nenhum item; só interessam as que têm algum.
  // Com a deslocação contada, o "Mais barato" é pelo total com a ida à loja (rankStores).
  const stores = rankStores(
    comparison.stores.filter((s) => s.coveredItemCount > 0),
    comparison.travel?.status === "Included",
  );
  const best = stores[0];
  const anyPrice = stores.length > 0;
  const splitPlan = choice ? planFromSplit(comparison, choice.pendingIds) : null;
  const followSplit = splitPlan && choice && (
    <button type="button" className="button-secondary" onClick={() => choice.onChoose(splitPlan)}>
      {tr().shoppingList.followSplit}
    </button>
  );

  // Divisão agrupada por loja, pela ordem do ranking: "No Lidl: Leite, Massa".
  const splitByStore = comparison.stores
    .map((store) => ({
      chainName: store.chainName,
      labels: split.items.filter((line) => line.storeId === store.storeId).flatMap((line) => line.itemIds.map(labelOf)),
    }))
    .filter((group) => group.labels.length > 0);

  return (
    <div>
      {!anyPrice && (
        <p className="muted">
          {tr().shoppingList.noRecentPrice(comparison.itemCount)}
        </p>
      )}
      {anyPrice && (
        <div className="store-grid">
          {stores.map((store, index) => {
            const isBest = store.storeId === best?.storeId;
            const complete = store.coveredItemCount === comparison.itemCount;
            return (
              <div key={store.storeId} className={`store-card${isBest ? " is-best" : ""}`} style={{ "--i": index } as CSSProperties}>
                <ChainLogo chainName={store.chainName} />
                <div className="store-card-text">
                  <strong>{store.chainName}</strong>
                  <span>
                    {tr().shoppingList.covered(store.coveredItemCount, comparison.itemCount)}
                  </span>
                </div>
                <div className="store-card-price">
                  <span className="price-tag">{money.format(store.totalWithTravel ?? store.total)}</span>
                  {!(store.totalWithTravel != null && store.travelCost != null && store.nearestStore) && store.cardTotal < store.total && (
                    <span>{tr().shoppingList.withCard(money.format(store.cardTotal))}</span>
                  )}
                </div>
                {store.totalWithTravel != null && store.travelCost != null && store.nearestStore && (
                  <span className="store-card-travel">
                    {tr().shoppingList.itemsPlusTravel(money.format(store.total), money.format(store.travelCost), kmFormat.format(store.nearestStore.roundTripKm))}
                  </span>
                )}
                {store.nearestStore && <span className="store-card-near muted">{store.nearestStore.name}</span>}
                <span className={isBest ? "badge" : complete ? "badge badge-soft" : "badge badge-warn"}>
                  {isBest ? tr().shoppingList.cheapestBadge : complete ? tr().shoppingList.hasAll : tr().shoppingList.missing(comparison.itemCount - store.coveredItemCount)}
                </span>
                {choice &&
                  (choice.listChainId === store.chainId && !choice.hasExceptions ? (
                    <span className="store-card-choose muted">{tr().shoppingList.buyingHere}</span>
                  ) : (
                    <button
                      type="button"
                      className="link-button store-card-choose"
                      onClick={() => {
                        const plan = planForStore(comparison, store.storeId, choice.pendingIds);
                        if (plan) choice.onChoose(plan);
                      }}
                    >
                      {tr().shoppingList.buyHere}
                    </button>
                  ))}
              </div>
            );
          })}
        </div>
      )}

      {stores.map((store) => (
        <StoreBreakdown key={store.storeId} store={store} labelOf={labelOf} householdId={householdId} onRecompare={onRecompare} />
      ))}

      {comparison.travel?.status === "NoStoresInRange" && (
        <p className="muted">
          {tr().shoppingList.noStoresInRange(kmFormat.format(comparison.travel.radiusKm))} <Link to="/casa">{tr().shoppingList.household}</Link>.
        </p>
      )}
      {comparison.splitWithTravel && comparison.splitWithTravel.storeCount > 1 && (
        <div className="notice">
          {tr().shoppingList.splitWithTravel(
            comparison.splitWithTravel.storeCount,
            money.format(comparison.splitWithTravel.totalWithTravel),
            money.format(comparison.splitWithTravel.total),
            money.format(comparison.splitWithTravel.travelCost),
            kmFormat.format(comparison.splitWithTravel.routeKm),
          )}
          {comparison.travel?.status === "Included" && <div>{followSplit}</div>}
        </div>
      )}
      {split.storeCount > 1 && split.savingVsBestStore > 0 && comparison.travel?.status !== "Included" && (
        <div className="notice">
          {tr().shoppingList.split(
            split.storeCount,
            money.format(split.total),
            money.format(split.cardTotal),
            money.format(split.savingVsBestStore),
            splitBest?.chainName ?? "",
          )}
          <ul className="split-list">
            {splitByStore.map((group) => (
              <li key={group.chainName}>
                <strong>{group.chainName}:</strong> {group.labels.join(", ")}
              </li>
            ))}
          </ul>
          {followSplit}
        </div>
      )}

      {/* Detalhe recolhido: no corredor a lista de compras tem de caber no primeiro ecrã. */}
      {comparison.unpricedItems.length > 0 && (
        <details className="comparison-details">
          <summary>
            {tr().shoppingList.unpriced(comparison.unpricedItems.length)}
          </summary>
          <ul className="unpriced-list">
            {comparison.unpricedItems.map((item) => (
              <li key={item.itemId}>
                {item.label}{" "}
                <span className="muted">
                  {item.reason === UnpricedItemReason.NoProduct ? tr().shoppingList.noProduct : tr().shoppingList.noStoreSells}
                </span>
              </li>
            ))}
          </ul>
          <p className="muted">{tr().shoppingList.handTyped}</p>
        </details>
      )}
      {anyPrice && (
        <p className="muted comparison-note">
          {tr().shoppingList.priceNote}
          {comparison.travel?.status === "Included" && tr().shoppingList.travelNote(money.format(comparison.travel.costPerKm))}
        </p>
      )}
      {anyPrice && <PriceNotice />}
    </div>
  );
}

/**
 * A linha conta 1 embalagem porque falta o peso de uma unidade (ou a densidade). O valor fica no
 * catálogo, para todas as casas, e só se ninguém o tiver escrito antes (Api, adenda 2026-11-06 (c)).
 */
function ConversionAsk({
  householdId,
  missing,
  onSaved,
}: {
  householdId: string;
  missing: MissingConversionDto;
  onSaved: () => Promise<void>;
}) {
  const [grams, setGrams] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isDensity = missing.field === "Density";

  async function submit(event: FormEvent) {
    event.preventDefault();
    const value = Number(grams.replace(",", "."));
    if (!Number.isFinite(value) || value <= 0) {
      setError(tr().shoppingList.positive);
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await fillIngredientConversion(
        householdId,
        missing.ingredientId,
        isDensity ? { densityGramsPerMilliliter: value / 1000 } : { unitWeightGrams: value },
      );
      await onSaved();
    } catch (err) {
      setError(describeError(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="conversion-ask" onSubmit={submit}>
      <label>
        {tr().shoppingList.countsOne} {isDensity ? "1 l" : tr().shoppingList.oneUnit} ≈{" "}
        <input
          type="text"
          inputMode="decimal"
          size={5}
          value={grams}
          onChange={(e) => setGrams(e.target.value)}
          aria-label={isDensity ? tr().shoppingList.gramsLitre : tr().shoppingList.gramsUnit}
        />{" "}
        g
      </label>{" "}
      <button type="submit" className="link-button" disabled={saving || grams.trim() === ""}>
        {saving ? <Busy>{tr().common.saving}</Busy> : tr().common.save}
      </button>
      <div className="muted">{tr().shoppingList.forAll}</div>
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}
    </form>
  );
}

function StoreBreakdown({
  store,
  labelOf,
  householdId,
  onRecompare,
}: {
  store: StoreComparisonStoreDto;
  labelOf: (itemId: string) => string;
  householdId: string;
  onRecompare: () => Promise<void>;
}) {
  // Fechado por defeito: cada item já diz onde é mais barato, e a lista tem de caber no ecrã do corredor.
  return (
    <details className="store-breakdown">
      <summary>
        <ChainLogo chainName={store.chainName} size="sm" />
        <span className="store-breakdown-name">{tr().shoppingList.whatToBuyAt(store.chainName)}</span>
        <span className="store-breakdown-total">{money.format(store.total)}</span>
      </summary>
      <div className="table-wrap">
      <table className="comparison-table breakdown-table">
        <thead>
          <tr>
            <th>{tr().shoppingList.item}</th>
            <th>{tr().shoppingList.need}</th>
            <th>{tr().shoppingList.buy}</th>
            <th className="num">{tr().shoppingList.price}</th>
          </tr>
        </thead>
        <tbody>
          {store.items.map((line) => (
            <tr key={line.itemId}>
              <td>
                {line.itemIds.map(labelOf).join(" + ")}
              </td>
              <td>{formatQuantity(line.requiredAmount, line.requiredUnit)}</td>
              <td>
                {line.productName}
                <div className="muted">
                  {line.packageCount} × {line.packageQuantity > 0 ? formatQuantity(line.packageQuantity, line.packageUnit) : tr().shoppingList.pack} {tr().shoppingList.packAt}{" "}
                  {money.format(line.packagePrice)}
                  {!line.quantityComparable && !line.missingConversion && tr().shoppingList.notComparable}
                  {line.quantityConverted && tr().shoppingList.approx}
                </div>
                {line.missingConversion && (
                  <ConversionAsk householdId={householdId} missing={line.missingConversion} onSaved={onRecompare} />
                )}
              </td>
              <td className="num">
                {money.format(line.lineTotal)}
                {line.cardLineTotal < line.lineTotal && <div className="muted">{tr().shoppingList.withCard(money.format(line.cardLineTotal))}</div>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
      {store.missingItemIds.length > 0 && (
        <p className="muted">
          {tr().shoppingList.noPriceAt(store.chainName)}{" "}
          {store.missingItemIds.length > 3
            ? tr().shoppingList.nItems(store.missingItemIds.length)
            : store.missingItemIds.map(labelOf).join(", ")}
          .
        </p>
      )}
    </details>
  );
}
