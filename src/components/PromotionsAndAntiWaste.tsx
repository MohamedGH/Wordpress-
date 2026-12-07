import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { AvailabilityStatus, OfferItem, OfferKind, ProductItem } from '../types/localcommerce';
import { computeDiscountPercent, validateOfferInput } from '../utils/commerceMetrics';
import { generateId } from '../utils/editorEngine';

interface PromotionsAndAntiWasteProps {
  kind: OfferKind;
  offers: OfferItem[];
  products: ProductItem[];
  onCreateOffer: (offer: OfferItem) => void;
  onUpdateAvailability: (offerId: string, status: AvailabilityStatus) => void;
  onDeleteOffer: (offerId: string) => void;
}

export const PromotionsAndAntiWaste: React.FC<PromotionsAndAntiWasteProps> = ({
  kind,
  offers,
  products,
  onCreateOffer,
  onUpdateAvailability,
  onDeleteOffer,
}) => {
  const isAntiWaste = kind === 'anti_waste';
  const filteredOffers = offers.filter((o) => o.kind === kind);

  const [title, setTitle] = useState('');
  const [productId, setProductId] = useState(products[0]?.id ?? '');
  const [initialPrice, setInitialPrice] = useState('');
  const [reducedPrice, setReducedPrice] = useState('');
  const [quantityAvailable, setQuantityAvailable] = useState('5');
  const [promoType, setPromoType] = useState(isAntiWaste ? 'dlc_courte' : 'remise_directe');
  const [antiWasteType, setAntiWasteType] = useState('panier_surprise_soir');
  const [startsAt, setStartsAt] = useState('2026-12-07');
  const [endsAt, setEndsAt] = useState('2026-12-07');
  const [allowReservation, setAllowReservation] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const initP = parseFloat(initialPrice);
    const redP = parseFloat(reducedPrice);
    const qty = parseInt(quantityAvailable, 10);

    const validationError = validateOfferInput({
      title,
      initialPrice: Number.isNaN(initP) ? 0 : initP,
      reducedPrice: Number.isNaN(redP) ? -1 : redP,
      quantityAvailable: Number.isNaN(qty) ? -1 : qty,
    });

    if (validationError) {
      setErrorMsg(validationError);
      return;
    }

    setErrorMsg(null);
    onCreateOffer({
      id: generateId('off'),
      productId: productId || undefined,
      title: title.trim(),
      kind,
      promoType,
      antiWasteType: isAntiWaste ? antiWasteType : '',
      initialPrice: Number(initP.toFixed(2)),
      reducedPrice: Number(redP.toFixed(2)),
      quantityAvailable: qty,
      quantityReserved: 0,
      allowReservation,
      availabilityStatus: qty === 0 ? 'sold_out' : qty <= 3 ? 'low_stock' : 'available',
      startsAt,
      endsAt,
    });

    setTitle('');
    setInitialPrice('');
    setReducedPrice('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900">
          {isAntiWaste ? 'Offres anti-gaspillage' : 'Promotions commerciales'}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          {isAntiWaste
            ? 'Valorisez vos invendus du jour avec des paniers ou lots à prix réduit et réservation en boutique.'
            : 'Programmez vos remises, lots famille et offres saisonnières publiées automatiquement sur votre vitrine.'}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 md:grid-cols-4"
      >
        <label className="text-xs font-medium text-slate-700 md:col-span-2">
          Libellé de l’offre
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              isAntiWaste
                ? 'Ex. : Panier boulangerie de 18h30'
                : 'Ex. : Offre week-end 3 achetés = 1 offert'
            }
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>

        <label className="text-xs font-medium text-slate-700">
          Produit associé
          <select
            value={productId}
            onChange={(e) => setProductId(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Lot multi-produits</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>

        {isAntiWaste ? (
          <label className="text-xs font-medium text-slate-700">
            Type anti-gaspillage
            <select
              value={antiWasteType}
              onChange={(e) => setAntiWasteType(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="panier_surprise_soir">Panier surprise du soir</option>
              <option value="lot_dlc_courte">Lot date courte</option>
              <option value="second_choix_atelier">Second choix / aspect imparfait</option>
              <option value="fin_de_serie">Fin de série</option>
            </select>
          </label>
        ) : (
          <label className="text-xs font-medium text-slate-700">
            Type de promotion
            <select
              value={promoType}
              onChange={(e) => setPromoType(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="remise_directe">Remise directe</option>
              <option value="lot_famille">Lot famille</option>
              <option value="offre_saisonniere">Offre saisonnière</option>
            </select>
          </label>
        )}

        <label className="text-xs font-medium text-slate-700">
          Prix initial (€)
          <input
            type="number"
            step="0.01"
            min="0.1"
            required
            value={initialPrice}
            onChange={(e) => setInitialPrice(e.target.value)}
            placeholder="12.00"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>

        <label className="text-xs font-medium text-slate-700">
          Prix réduit (€)
          <input
            type="number"
            step="0.01"
            min="0"
            required
            value={reducedPrice}
            onChange={(e) => setReducedPrice(e.target.value)}
            placeholder="6.00"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>

        <label className="text-xs font-medium text-slate-700">
          Quantité disponible
          <input
            type="number"
            min="0"
            required
            value={quantityAvailable}
            onChange={(e) => setQuantityAvailable(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="text-xs font-medium text-slate-700">
            Début
            <input
              type="date"
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 text-xs"
            />
          </label>
          <label className="text-xs font-medium text-slate-700">
            Fin
            <input
              type="date"
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-2 py-2 text-xs"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 md:col-span-4">
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={allowReservation}
              onChange={(e) => setAllowReservation(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-emerald-700"
            />
            Autoriser la réservation client en ligne (retrait en boutique)
          </label>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Publier l’offre
          </button>
        </div>

        {errorMsg && (
          <p role="alert" className="text-xs font-medium text-rose-700 md:col-span-4">
            {errorMsg}
          </p>
        )}
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
            <tr>
              <th className="px-5 py-3">Offre</th>
              <th className="px-5 py-3 text-right">Initial</th>
              <th className="px-5 py-3 text-right">Réduit</th>
              <th className="px-5 py-3 text-right">Quantité</th>
              <th className="px-5 py-3">Période</th>
              <th className="px-5 py-3">Disponibilité</th>
              <th className="px-5 py-3 text-right">Supprimer</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredOffers.map((offer) => {
              const pct = computeDiscountPercent(offer.initialPrice, offer.reducedPrice);
              return (
                <tr key={offer.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3">
                    <p className="font-semibold text-slate-900">{offer.title}</p>
                    <p className="text-xs text-slate-500">
                      -{pct}% ·{' '}
                      {offer.allowReservation
                        ? `Réservation active (${offer.quantityReserved} réservé(s))`
                        : 'Vente directe boutique'}
                    </p>
                  </td>
                  <td className="px-5 py-3 text-right font-mono-tabular text-xs text-slate-400 line-through">
                    {offer.initialPrice.toFixed(2)} €
                  </td>
                  <td className="px-5 py-3 text-right font-mono-tabular font-semibold text-emerald-700">
                    {offer.reducedPrice.toFixed(2)} €
                  </td>
                  <td className="px-5 py-3 text-right font-mono-tabular text-slate-700">
                    {offer.quantityAvailable}
                  </td>
                  <td className="px-5 py-3 font-mono-tabular text-xs text-slate-500">
                    {offer.startsAt} → {offer.endsAt}
                  </td>
                  <td className="px-5 py-3">
                    <select
                      aria-label={`Disponibilité pour ${offer.title}`}
                      value={offer.availabilityStatus}
                      onChange={(e) =>
                        onUpdateAvailability(offer.id, e.target.value as AvailabilityStatus)
                      }
                      className="rounded-md border border-slate-200 px-2 py-1 text-xs"
                    >
                      <option value="available">Disponible</option>
                      <option value="low_stock">Dernières pièces</option>
                      <option value="sold_out">Épuisé</option>
                      <option value="scheduled">Programmé</option>
                    </select>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      aria-label={`Supprimer ${offer.title}`}
                      onClick={() => onDeleteOffer(offer.id)}
                      className="rounded-md p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
            {filteredOffers.length === 0 && (
              <tr>
                <td colSpan={7} className="px-5 py-8 text-center text-sm text-slate-500">
                  Aucune offre enregistrée dans cette rubrique.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
