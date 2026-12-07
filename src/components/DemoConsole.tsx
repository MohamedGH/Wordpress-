import React from 'react';
import { Maximize2, Store } from 'lucide-react';
import { GraphicVariantId, TradeSlug } from '../types/localcommerce';
import { GRAPHIC_VARIANTS, TRADE_DATASETS } from '../data/tradePresets';

interface DemoConsoleProps {
  activeTrade: TradeSlug;
  activeVariant: GraphicVariantId;
  onSelectTrade: (trade: TradeSlug) => void;
  onSelectVariant: (variant: GraphicVariantId) => void;
  onEnterFullscreenDemo: () => void;
}

export const DemoConsole: React.FC<DemoConsoleProps> = ({
  activeTrade,
  activeVariant,
  onSelectTrade,
  onSelectVariant,
  onEnterFullscreenDemo,
}) => {
  const tradeList = Object.values(TRADE_DATASETS);
  const currentDataset = TRADE_DATASETS[activeTrade];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Démonstrateur commercial multi-métiers
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Console réservée à l’agence pour présenter instantanément une boutique complète en
            rendez-vous prospect sans réinstaller WordPress.
          </p>
        </div>
        <button
          type="button"
          onClick={onEnterFullscreenDemo}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          <Maximize2 className="h-4 w-4" aria-hidden="true" />
          Présentation plein écran
        </button>
      </div>

      {/* Sélection du métier */}
      <section className="space-y-3">
        <h3 className="font-display text-sm font-semibold text-slate-900">
          1. Choisir le métier du prospect
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {tradeList.map((trade) => {
            const isSelected = trade.slug === activeTrade;
            return (
              <button
                key={trade.slug}
                type="button"
                onClick={() => onSelectTrade(trade.slug)}
                className={`overflow-hidden rounded-xl border text-left transition-colors ${
                  isSelected
                    ? 'border-emerald-700 bg-emerald-50/40 ring-1 ring-emerald-700'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="aspect-[16/9] w-full bg-slate-100">
                  <img
                    src={trade.heroImage}
                    alt={trade.label}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-4">
                  <p className="font-display text-sm font-bold text-slate-900">{trade.label}</p>
                  <p className="mt-0.5 text-xs text-slate-600">{trade.settings.shopName}</p>
                  <p className="mt-2 text-[11px] text-slate-500 tabular-nums">
                    {trade.products.length} produits · {trade.offers.length} offre(s)
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Sélection variante graphique */}
      <section className="space-y-3">
        <h3 className="font-display text-sm font-semibold text-slate-900">
          2. Choisir la variante graphique
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
          {(Object.keys(GRAPHIC_VARIANTS) as GraphicVariantId[]).map((vid) => {
            const variant = GRAPHIC_VARIANTS[vid];
            const isSelected = vid === activeVariant;
            return (
              <button
                key={vid}
                type="button"
                onClick={() => onSelectVariant(vid)}
                className={`rounded-xl border p-4 text-left ${
                  isSelected
                    ? 'border-emerald-700 bg-emerald-50/40 ring-1 ring-emerald-700'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="h-4 w-4 rounded border border-slate-200"
                    style={{ backgroundColor: variant.accentColor }}
                  />
                  <span className="font-display text-sm font-bold text-slate-900">
                    {variant.name}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-600">{variant.description}</p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Fiche de jeu de données actif */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <Store className="h-5 w-5 text-emerald-700" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Jeu de données actif : {currentDataset.settings.shopName} ({currentDataset.label})
            </p>
            <p className="text-xs text-slate-500">
              {currentDataset.pages.length} pages · {currentDataset.products.length} fiches produits
              · {currentDataset.offers.length} promotions / paniers anti-gaspillage
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onEnterFullscreenDemo}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
        >
          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          Ouvrir le site en plein écran
        </button>
      </div>
    </div>
  );
};
