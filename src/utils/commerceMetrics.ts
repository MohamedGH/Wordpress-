import { LossEntry, LossReason, OfferItem } from '../types/localcommerce';

export interface LossSummaryMetrics {
  totalLossValue: number;
  totalRecoveredRevenue: number;
  totalQuantityLost: number;
  totalRecoveredQuantity: number;
  recoveryRatioPercent: number;
  hasReliableStockBaseline: boolean;
  byReason: Record<LossReason, { quantity: number; value: number }>;
  byCategory: Array<{ categoryName: string; lossValue: number; recoveredRevenue: number }>;
  byProduct: Array<{ productName: string; quantityLost: number; lossValue: number; recoveredRevenue: number }>;
}

/**
 * Calcule le pourcentage de remise d'une offre.
 */
export function computeDiscountPercent(initialPrice: number, reducedPrice: number): number {
  if (initialPrice <= 0 || reducedPrice < 0 || reducedPrice >= initialPrice) {
    return 0;
  }
  return Math.round(((initialPrice - reducedPrice) / initialPrice) * 100);
}

/**
 * Calcule la valeur financière d'une perte déclarée.
 */
export function computeDeclaredLossValue(quantityLost: number, unitCost: number): number {
  if (quantityLost <= 0 || unitCost <= 0) return 0;
  return Number((quantityLost * unitCost).toFixed(2));
}

/**
 * Valide une offre commerciale avant enregistrement.
 */
export function validateOfferInput(input: {
  title: string;
  initialPrice: number;
  reducedPrice: number;
  quantityAvailable: number;
}): string | null {
  if (!input.title.trim()) {
    return 'Le libellé de l’offre est obligatoire.';
  }
  if (input.initialPrice <= 0) {
    return 'Le prix initial doit être supérieur à 0 €.';
  }
  if (input.reducedPrice < 0 || input.reducedPrice >= input.initialPrice) {
    return 'Le prix réduit doit être strictement inférieur au prix initial.';
  }
  if (input.quantityAvailable < 0) {
    return 'La quantité disponible ne peut pas être négative.';
  }
  return null;
}

/**
 * Agrège les pertes déclarées et les recettes récupérées via les offres anti-gaspillage.
 * Ne prétend jamais calculer des pertes automatiques de stock sans confirmation explicite
 * de la fiabilité des données d'inventaire.
 */
export function aggregateLossMetrics(entries: LossEntry[]): LossSummaryMetrics {
  const byReason: Record<LossReason, { quantity: number; value: number }> = {
    invendu: { quantity: 0, value: 0 },
    peremption: { quantity: 0, value: 0 },
    casse: { quantity: 0, value: 0 },
    deterioration: { quantity: 0, value: 0 },
  };

  const categoryMap = new Map<string, { lossValue: number; recoveredRevenue: number }>();
  const productMap = new Map<
    string,
    { quantityLost: number; lossValue: number; recoveredRevenue: number }
  >();

  let totalLossValue = 0;
  let totalRecoveredRevenue = 0;
  let totalQuantityLost = 0;
  let totalRecoveredQuantity = 0;
  let confirmedStockCount = 0;

  for (const entry of entries) {
    const entryLoss = computeDeclaredLossValue(entry.quantityLost, entry.unitCost);
    totalLossValue += entryLoss;
    totalRecoveredRevenue += entry.recoveredRevenue;
    totalQuantityLost += entry.quantityLost;
    totalRecoveredQuantity += entry.recoveredQuantity;
    if (entry.stockReliabilityConfirmed) {
      confirmedStockCount += 1;
    }

    byReason[entry.reason].quantity += entry.quantityLost;
    byReason[entry.reason].value = Number(
      (byReason[entry.reason].value + entryLoss).toFixed(2)
    );

    const catKey = entry.categoryName || 'Non classé';
    const catAcc = categoryMap.get(catKey) ?? { lossValue: 0, recoveredRevenue: 0 };
    catAcc.lossValue = Number((catAcc.lossValue + entryLoss).toFixed(2));
    catAcc.recoveredRevenue = Number(
      (catAcc.recoveredRevenue + entry.recoveredRevenue).toFixed(2)
    );
    categoryMap.set(catKey, catAcc);

    const prodKey = entry.productName || 'Produit sans nom';
    const prodAcc = productMap.get(prodKey) ?? {
      quantityLost: 0,
      lossValue: 0,
      recoveredRevenue: 0,
    };
    prodAcc.quantityLost += entry.quantityLost;
    prodAcc.lossValue = Number((prodAcc.lossValue + entryLoss).toFixed(2));
    prodAcc.recoveredRevenue = Number(
      (prodAcc.recoveredRevenue + entry.recoveredRevenue).toFixed(2)
    );
    productMap.set(prodKey, prodAcc);
  }

  const denominator = totalLossValue + totalRecoveredRevenue;
  const recoveryRatioPercent =
    denominator > 0 ? Math.round((totalRecoveredRevenue / denominator) * 100) : 0;

  return {
    totalLossValue: Number(totalLossValue.toFixed(2)),
    totalRecoveredRevenue: Number(totalRecoveredRevenue.toFixed(2)),
    totalQuantityLost: Number(totalQuantityLost.toFixed(2)),
    totalRecoveredQuantity: Number(totalRecoveredQuantity.toFixed(2)),
    recoveryRatioPercent,
    hasReliableStockBaseline: entries.length > 0 && confirmedStockCount === entries.length,
    byReason,
    byCategory: Array.from(categoryMap.entries())
      .map(([categoryName, vals]) => ({ categoryName, ...vals }))
      .sort((a, b) => b.lossValue - a.lossValue),
    byProduct: Array.from(productMap.entries())
      .map(([productName, vals]) => ({ productName, ...vals }))
      .sort((a, b) => b.lossValue - a.lossValue),
  };
}

/**
 * Calcule la valeur potentielle récupérable sur les offres anti-gaspillage en cours.
 */
export function computeActiveAntiWastePotential(offers: OfferItem[]): number {
  return Number(
    offers
      .filter((o) => o.kind === 'anti_waste' && o.availabilityStatus !== 'sold_out')
      .reduce((sum, o) => sum + o.reducedPrice * o.quantityAvailable, 0)
      .toFixed(2)
  );
}
