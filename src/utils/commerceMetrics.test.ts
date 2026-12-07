import test from 'node:test';
import assert from 'node:assert/strict';
import {
  aggregateLossMetrics,
  computeDeclaredLossValue,
  computeDiscountPercent,
  validateOfferInput,
} from './commerceMetrics';
import { LossEntry } from '../types/localcommerce';

test('computeDiscountPercent calculates exact savings percentage', () => {
  assert.equal(computeDiscountPercent(12, 6), 50);
  assert.equal(computeDiscountPercent(10, 12), 0);
});

test('validateOfferInput rejects invalid pricing or empty title', () => {
  assert.ok(
    validateOfferInput({
      title: '',
      initialPrice: 10,
      reducedPrice: 5,
      quantityAvailable: 3,
    })
  );
  assert.ok(
    validateOfferInput({
      title: 'Panier soir',
      initialPrice: 10,
      reducedPrice: 10,
      quantityAvailable: 3,
    })
  );
  assert.equal(
    validateOfferInput({
      title: 'Panier soir',
      initialPrice: 12,
      reducedPrice: 6,
      quantityAvailable: 4,
    }),
    null
  );
});

test('aggregateLossMetrics computes declared loss totals and respects stock reliability flag', () => {
  const entries: LossEntry[] = [
    {
      id: 'l-1',
      productName: 'Baguette tradition',
      categoryName: 'Pains',
      quantityLost: 10,
      unitCost: 0.45,
      lossValue: computeDeclaredLossValue(10, 0.45),
      reason: 'invendu',
      declaredDate: '2026-12-06',
      recoveredQuantity: 6,
      recoveredRevenue: 4.5,
      stockReliabilityConfirmed: false,
      notes: '',
    },
    {
      id: 'l-2',
      productName: 'Croissant beurre',
      categoryName: 'Viennoiseries',
      quantityLost: 5,
      unitCost: 0.6,
      lossValue: computeDeclaredLossValue(5, 0.6),
      reason: 'peremption',
      declaredDate: '2026-12-06',
      recoveredQuantity: 3,
      recoveredRevenue: 2.7,
      stockReliabilityConfirmed: true,
      notes: '',
    },
  ];

  const summary = aggregateLossMetrics(entries);
  assert.equal(summary.totalLossValue, 7.5);
  assert.equal(summary.totalRecoveredRevenue, 7.2);
  assert.equal(summary.hasReliableStockBaseline, false);
  assert.equal(summary.byReason.invendu.value, 4.5);
});
