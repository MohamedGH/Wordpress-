import React, { useState } from 'react';
import { AlertTriangle, Plus, Trash2 } from 'lucide-react';
import { CategoryItem, LossEntry, LossReason, ProductItem } from '../types/localcommerce';
import { aggregateLossMetrics, computeDeclaredLossValue } from '../utils/commerceMetrics';
import { generateId } from '../utils/editorEngine';

interface LossTrackingViewProps {
  losses: LossEntry[];
  products: ProductItem[];
  categories: CategoryItem[];
  onAddLoss: (entry: LossEntry) => void;
  onDeleteLoss: (id: string) => void;
}

const REASON_LABELS: Record<LossReason, string> = {
  invendu: 'Invendu fin de journée',
  peremption: 'Péremption / DLC dépassée',
  casse: 'Casse / manipulation',
  deterioration: 'Détérioration naturelle',
};

export const LossTrackingView: React.FC<LossTrackingViewProps> = ({
  losses,
  products,
  categories,
  onAddLoss,
  onDeleteLoss,
}) => {
  const metrics = aggregateLossMetrics(losses);

  const [selectedProdId, setSelectedProdId] = useState(products[0]?.id ?? '');
  const [customProdName, setCustomProdName] = useState('');
  const [categoryName, setCategoryName] = useState(categories[0]?.name ?? 'Général');
  const [quantityLost, setQuantityLost] = useState('4');
  const [unitCost, setUnitCost] = useState(
    products[0] ? String(products[0].unitCost) : '1.20'
  );
  const [reason, setReason] = useState<LossReason>('invendu');
  const [declaredDate, setDeclaredDate] = useState('2026-12-07');
  const [recoveredQuantity, setRecoveredQuantity] = useState('0');
  const [recoveredRevenue, setRecoveredRevenue] = useState('0');
  const [stockConfirmed, setStockConfirmed] = useState(true);
  const [notes, setNotes] = useState('');

  const handleProductChange = (prodId: string) => {
    setSelectedProdId(prodId);
    const prod = products.find((p) => p.id === prodId);
    if (prod) {
      setUnitCost(String(prod.unitCost));
      const cat = categories.find((c) => c.id === prod.categoryId);
      if (cat) setCategoryName(cat.name);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = products.find((p) => p.id === selectedProdId);
    const productName = prod?.name || customProdName.trim();
    const qty = parseFloat(quantityLost);
    const cost = parseFloat(unitCost);
    const recQty = parseFloat(recoveredQuantity || '0');
    const recRev = parseFloat(recoveredRevenue || '0');

    if (!productName || Number.isNaN(qty) || qty <= 0 || Number.isNaN(cost) || cost < 0) {
      return;
    }

    onAddLoss({
      id: generateId('los'),
      productId: prod?.id,
      productName,
      categoryName,
      quantityLost: qty,
      unitCost: cost,
      lossValue: computeDeclaredLossValue(qty, cost),
      reason,
      declaredDate,
      recoveredQuantity: Number.isNaN(recQty) ? 0 : recQty,
      recoveredRevenue: Number.isNaN(recRev) ? 0 : recRev,
      stockReliabilityConfirmed: stockConfirmed,
      notes: notes.trim(),
    });

    setNotes('');
    setRecoveredQuantity('0');
    setRecoveredRevenue('0');
  };

  const previewLoss = computeDeclaredLossValue(
    parseFloat(quantityLost || '0'),
    parseFloat(unitCost || '0')
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900">
          Suivi des pertes & valorisation anti-gaspillage
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Déclarez vos pertes constatées et suivez les recettes récupérées grâce aux remises
          anti-gaspillage.
        </p>
      </div>

      {/* Avertissement méthodologique honnête */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
        <div>
          <p className="font-semibold">
            Transparence des données de stock : suivi basé sur vos déclarations
          </p>
          <p className="mt-0.5 leading-relaxed text-amber-900">
            LocalCommerce consolide uniquement les quantités déclarées et les ventes remisées
            enregistrées. Sans inventaire de caisse temps réel fiable, le système ne prétend pas
            calculer automatiquement les pertes réelles cachées.
          </p>
        </div>
      </div>

      {/* KPIs financiers */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Pertes déclarées (coût)</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-rose-700">
            {metrics.totalLossValue.toFixed(2)} €
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {metrics.totalQuantityLost} unité(s) déclarée(s)
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Recettes récupérées</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-emerald-700">
            {metrics.totalRecoveredRevenue.toFixed(2)} €
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {metrics.totalRecoveredQuantity} unité(s) valorisée(s) par remise
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Part valorisée / pertes</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">
            {metrics.recoveryRatioPercent} %
          </p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full bg-emerald-600"
              style={{ width: `${metrics.recoveryRatioPercent}%` }}
            />
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-medium text-slate-500">Fiabilité stock déclarée</p>
          <p className="mt-1 text-base font-bold text-slate-900">
            {metrics.hasReliableStockBaseline
              ? 'Comptage vérifié'
              : 'Estimation déclarative'}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {losses.length} déclaration(s) enregistrée(s)
          </p>
        </div>
      </div>

      {/* Formulaire de déclaration */}
      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 md:grid-cols-4"
      >
        <label className="text-xs font-medium text-slate-700">
          Produit concerné
          <select
            value={selectedProdId}
            onChange={(e) => handleProductChange(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
            <option value="">Autre produit…</option>
          </select>
        </label>

        {!selectedProdId && (
          <label className="text-xs font-medium text-slate-700">
            Nom libre du produit
            <input
              type="text"
              required
              value={customProdName}
              onChange={(e) => setCustomProdName(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
        )}

        <label className="text-xs font-medium text-slate-700">
          Motif de la perte
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value as LossReason)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="invendu">Invendu</option>
            <option value="peremption">Péremption</option>
            <option value="casse">Casse</option>
            <option value="deterioration">Détérioration</option>
          </select>
        </label>

        <label className="text-xs font-medium text-slate-700">
          Quantité perdue
          <input
            type="number"
            step="0.1"
            min="0.1"
            required
            value={quantityLost}
            onChange={(e) => setQuantityLost(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>

        <label className="text-xs font-medium text-slate-700">
          Coût unitaire (€)
          <input
            type="number"
            step="0.01"
            min="0"
            required
            value={unitCost}
            onChange={(e) => setUnitCost(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>

        <label className="text-xs font-medium text-slate-700">
          Date de déclaration
          <input
            type="date"
            value={declaredDate}
            onChange={(e) => setDeclaredDate(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>

        <label className="text-xs font-medium text-slate-700">
          Quantité valorisée par remise
          <input
            type="number"
            step="0.1"
            min="0"
            value={recoveredQuantity}
            onChange={(e) => setRecoveredQuantity(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>

        <label className="text-xs font-medium text-slate-700">
          Recettes récupérées (€)
          <input
            type="number"
            step="0.01"
            min="0"
            value={recoveredRevenue}
            onChange={(e) => setRecoveredRevenue(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>

        <label className="text-xs font-medium text-slate-700">
          Commentaire
          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Ex. : fin de journée pluvieuse"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-3 md:col-span-4">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={stockConfirmed}
                onChange={(e) => setStockConfirmed(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-700"
              />
              Quantité vérifiée par comptage physique
            </label>
            <span className="text-xs text-slate-600 tabular-nums">
              Valeur financière estimée de cette perte :{' '}
              <strong className="text-rose-700">{previewLoss.toFixed(2)} €</strong>
            </span>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Déclarer cette perte
          </button>
        </div>
      </form>

      {/* Ventilation par motif et catégorie */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Répartition par motif
          </h3>
          <div className="mt-4 divide-y divide-slate-100 text-sm">
            {(Object.keys(REASON_LABELS) as LossReason[]).map((r) => (
              <div key={r} className="flex items-center justify-between py-2.5">
                <span className="text-slate-700">{REASON_LABELS[r]}</span>
                <span className="font-mono-tabular text-xs font-semibold text-slate-900">
                  {metrics.byReason[r].quantity} u. · {metrics.byReason[r].value.toFixed(2)} €
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Pertes vs Invendus valorisés par rayon
          </h3>
          <div className="mt-4 divide-y divide-slate-100 text-sm">
            {metrics.byCategory.length === 0 ? (
              <p className="py-4 text-xs text-slate-500">Aucune donnée sur cette période.</p>
            ) : (
              metrics.byCategory.map((row) => (
                <div key={row.categoryName} className="flex items-center justify-between py-2.5">
                  <span className="text-slate-700">{row.categoryName}</span>
                  <span className="font-mono-tabular text-xs">
                    <span className="text-rose-700">-{row.lossValue.toFixed(2)} €</span>
                    <span className="mx-2 text-slate-300">/</span>
                    <span className="text-emerald-700">+{row.recoveredRevenue.toFixed(2)} €</span>
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Journal des déclarations */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
            <tr>
              <th className="px-5 py-3">Date</th>
              <th className="px-5 py-3">Produit</th>
              <th className="px-5 py-3">Motif</th>
              <th className="px-5 py-3 text-right">Qté perdue</th>
              <th className="px-5 py-3 text-right">Valeur perte</th>
              <th className="px-5 py-3 text-right">Valorisé</th>
              <th className="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {losses.map((l) => (
              <tr key={l.id} className="hover:bg-slate-50/70">
                <td className="px-5 py-3 font-mono-tabular text-xs text-slate-600">
                  {l.declaredDate}
                </td>
                <td className="px-5 py-3">
                  <p className="font-semibold text-slate-900">{l.productName}</p>
                  <p className="text-xs text-slate-500">
                    {l.categoryName}
                    {l.notes ? ` · ${l.notes}` : ''}
                  </p>
                </td>
                <td className="px-5 py-3 text-xs text-slate-700">{REASON_LABELS[l.reason]}</td>
                <td className="px-5 py-3 text-right font-mono-tabular text-slate-700">
                  {l.quantityLost}
                </td>
                <td className="px-5 py-3 text-right font-mono-tabular font-semibold text-rose-700">
                  {l.lossValue.toFixed(2)} €
                </td>
                <td className="px-5 py-3 text-right font-mono-tabular font-semibold text-emerald-700">
                  +{l.recoveredRevenue.toFixed(2)} €
                </td>
                <td className="px-5 py-3 text-right">
                  <button
                    type="button"
                    aria-label={`Supprimer la perte ${l.productName}`}
                    onClick={() => onDeleteLoss(l.id)}
                    className="rounded-md p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
