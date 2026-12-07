import React, { useState } from 'react';
import {
  ArrowUpRight,
  Clock,
  Lock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShoppingBag,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  CategoryItem,
  EditorBlock,
  OfferItem,
  ProductItem,
  ShopSettings,
  UserRole,
} from '../types/localcommerce';
import { GRAPHIC_VARIANTS } from '../data/tradePresets';
import { computeDiscountPercent } from '../utils/commerceMetrics';

interface StorefrontRendererProps {
  blocks: EditorBlock[];
  settings: ShopSettings;
  products: ProductItem[];
  categories: CategoryItem[];
  offers: OfferItem[];
  editable?: boolean;
  role?: UserRole;
  selectedBlockId?: string | null;
  onSelectBlock?: (blockId: string) => void;
  onUpdateBlockText?: (
    blockId: string,
    field: 'title' | 'subtitle' | 'body' | 'ctaLabel',
    value: string
  ) => void;
  onSubmitInquiry?: (data: {
    customerName: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
  }) => void;
  onReserveOffer?: (offerId: string) => void;
}

export const StorefrontRenderer: React.FC<StorefrontRendererProps> = ({
  blocks,
  settings,
  products,
  categories,
  offers,
  editable = false,
  selectedBlockId = null,
  onSelectBlock,
  onUpdateBlockText,
  onSubmitInquiry,
  onReserveOffer,
}) => {
  const variant = GRAPHIC_VARIANTS[settings.variantId] ?? GRAPHIC_VARIANTS.tradition;
  const headingClass =
    variant.headingFont === 'editorial' ? 'font-editorial' : 'font-display';

  const [contactForm, setContactForm] = useState({
    customerName: '',
    email: '',
    phone: '',
    message: '',
  });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactForm.customerName.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      return;
    }
    onSubmitInquiry?.({
      customerName: contactForm.customerName.trim(),
      email: contactForm.email.trim(),
      phone: contactForm.phone.trim() || 'Non renseigné',
      subject: `Demande vitrine — ${settings.shopName}`,
      message: contactForm.message.trim(),
    });
    setContactForm({ customerName: '', email: '', phone: '', message: '' });
    setContactSubmitted(true);
    setTimeout(() => setContactSubmitted(false), 4000);
  };

  return (
    <div
      style={{ backgroundColor: variant.canvasBg, borderColor: variant.borderColor }}
      className="@container min-h-full text-slate-900 transition-colors"
    >
      {/* En-tête thème FSE (Zone 1: Nom — Zone 2: Liens — Zone 3: Action) */}
      <header
        style={{ backgroundColor: variant.surfaceBg, borderColor: variant.borderColor }}
        className="border-b px-6 py-4"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6">
          <span className={`${headingClass} text-lg font-bold tracking-tight whitespace-nowrap shrink-0`}>
            {settings.shopName}
          </span>
          <nav
            aria-label="Navigation vitrine"
            className="hidden @2xl:flex items-center gap-6 text-sm font-medium text-slate-600"
          >
            <a href="#presentation" className="hover:text-slate-900 whitespace-nowrap shrink-0">
              Boutique
            </a>
            <a href="#catalogue" className="hover:text-slate-900 whitespace-nowrap shrink-0">
              Catalogue
            </a>
            <a href="#anti-gaspillage" className="hover:text-slate-900 whitespace-nowrap shrink-0">
              Anti-gaspillage
            </a>
            <a href="#horaires" className="hover:text-slate-900 whitespace-nowrap shrink-0">
              Horaires
            </a>
          </nav>
          <a
            href="#contact"
            style={{ backgroundColor: variant.accentColor, color: variant.accentText }}
            className="rounded-lg px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-opacity hover:opacity-90"
          >
            Contacter
          </a>
        </div>
      </header>

      {/* Blocs Gutenberg de la page */}
      <main className="mx-auto max-w-6xl space-y-12 px-6 py-10">
        {blocks.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <p className="text-base font-medium text-slate-700">
              Cette page ne contient encore aucun bloc.
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Sélectionnez un bloc métier ou un modèle dans le panneau de gauche pour commencer.
            </p>
          </div>
        ) : (
          blocks.map((block) => {
            const isSelected = editable && selectedBlockId === block.id;
            const wrapperProps = editable
              ? {
                  onClick: (e: React.MouseEvent) => {
                    e.stopPropagation();
                    onSelectBlock?.(block.id);
                  },
                }
              : {};

            return (
              <div
                key={block.id}
                {...wrapperProps}
                data-block-id={block.id}
                className={`relative rounded-xl transition-all ${
                  editable ? 'cursor-pointer' : ''
                } ${
                  isSelected
                    ? 'ring-2 ring-emerald-700 ring-offset-4'
                    : editable
                      ? 'hover:ring-1 hover:ring-slate-300 hover:ring-offset-2'
                      : ''
                }`}
              >
                {editable && isSelected && (
                  <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
                    <span className="font-medium text-emerald-800">
                      Bloc sélectionné : {block.label}
                    </span>
                    {block.lockMode === 'contentOnly' && (
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Lock className="h-3 w-3" aria-hidden="true" />
                        Structure verrouillée (contentOnly)
                      </span>
                    )}
                  </div>
                )}

                {renderSingleBlock({
                  block,
                  variant,
                  headingClass,
                  settings,
                  products,
                  categories,
                  offers,
                  editable,
                  onUpdateBlockText,
                  contactForm,
                  setContactForm,
                  contactSubmitted,
                  handleInquirySubmit,
                  onReserveOffer,
                })}
              </div>
            );
          })
        )}
      </main>

      {/* Pied de page thème */}
      <footer
        style={{ backgroundColor: variant.surfaceBg, borderColor: variant.borderColor }}
        className="border-t px-6 py-8"
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-4 @2xl:flex-row @2xl:items-center @2xl:justify-between">
          <div>
            <p className={`${headingClass} text-base font-bold text-slate-900`}>
              {settings.shopName}
            </p>
            <p className="text-sm text-slate-500">
              {settings.address}, {settings.city} · {settings.phone}
            </p>
          </div>
          <p className="text-xs text-slate-500">
            {settings.hoursSummary} · Propulsé nativement sous WordPress Gutenberg
          </p>
        </div>
      </footer>
    </div>
  );
};

interface SingleBlockRenderParams {
  block: EditorBlock;
  variant: (typeof GRAPHIC_VARIANTS)['tradition'];
  headingClass: string;
  settings: ShopSettings;
  products: ProductItem[];
  categories: CategoryItem[];
  offers: OfferItem[];
  editable: boolean;
  onUpdateBlockText?: (
    blockId: string,
    field: 'title' | 'subtitle' | 'body' | 'ctaLabel',
    value: string
  ) => void;
  contactForm: { customerName: string; email: string; phone: string; message: string };
  setContactForm: React.Dispatch<
    React.SetStateAction<{ customerName: string; email: string; phone: string; message: string }>
  >;
  contactSubmitted: boolean;
  handleInquirySubmit: (e: React.FormEvent) => void;
  onReserveOffer?: (offerId: string) => void;
}

function renderSingleBlock(params: SingleBlockRenderParams) {
  const {
    block,
    variant,
    headingClass,
    settings,
    products,
    categories,
    offers,
    editable,
    onUpdateBlockText,
    contactForm,
    setContactForm,
    contactSubmitted,
    handleInquirySubmit,
    onReserveOffer,
  } = params;

  const { attributes } = block;

  const EditableHeading: React.FC<{
    value: string;
    className: string;
    field?: 'title' | 'subtitle' | 'body' | 'ctaLabel';
  }> = ({ value, className, field = 'title' }) => {
    if (!editable) return <h2 className={className}>{value}</h2>;
    return (
      <input
        type="text"
        aria-label={`Modifier ${field} du bloc ${block.label}`}
        value={value}
        onChange={(e) => onUpdateBlockText?.(block.id, field, e.target.value)}
        className={`${className} w-full rounded border border-transparent bg-transparent px-1 py-0.5 hover:border-slate-300 focus:border-emerald-600 focus:bg-white focus:outline-none`}
      />
    );
  };

  switch (block.type) {
    case 'hero-banner':
      return (
        <section
          style={{ backgroundColor: variant.surfaceBg, borderColor: variant.borderColor }}
          className="grid overflow-hidden rounded-xl border @3xl:grid-cols-12 @3xl:items-stretch"
        >
          <div className="flex flex-col justify-center p-8 @3xl:col-span-6 @3xl:p-10">
            <p className="text-xs font-medium text-slate-500">
              {settings.tradeLabel} · {settings.city}
            </p>
            {editable ? (
              <textarea
                aria-label="Titre de la bannière"
                rows={3}
                value={attributes.title ?? ''}
                onChange={(e) => onUpdateBlockText?.(block.id, 'title', e.target.value)}
                className={`${headingClass} mt-2 w-full resize-none rounded border border-transparent bg-transparent text-2xl font-bold leading-snug text-slate-900 hover:border-slate-300 focus:border-emerald-600 focus:bg-white focus:outline-none @3xl:text-3xl`}
              />
            ) : (
              <h1
                className={`${headingClass} mt-2 text-balance text-3xl font-bold leading-tight text-slate-900 @3xl:text-4xl`}
              >
                {attributes.title}
              </h1>
            )}
            {editable ? (
              <textarea
                aria-label="Sous-titre de la bannière"
                rows={3}
                value={attributes.subtitle ?? ''}
                onChange={(e) => onUpdateBlockText?.(block.id, 'subtitle', e.target.value)}
                className="mt-3 w-full resize-none rounded border border-transparent bg-transparent text-sm leading-relaxed text-slate-600 hover:border-slate-300 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            ) : (
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                {attributes.subtitle}
              </p>
            )}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <a
                href={attributes.ctaUrl ?? '#catalogue'}
                onClick={(e) => editable && e.preventDefault()}
                style={{ backgroundColor: variant.accentColor, color: variant.accentText }}
                className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold whitespace-nowrap transition-opacity hover:opacity-90"
              >
                <span>{attributes.ctaLabel || 'Découvrir'}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className="relative min-h-[260px] bg-slate-200 @3xl:col-span-6">
            {attributes.imageUrl ? (
              <img
                src={attributes.imageUrl}
                alt={attributes.imageAlt || settings.shopName}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[260px] flex-col items-center justify-center bg-gradient-to-br from-stone-100 to-stone-200 p-8 text-center">
                <ShoppingBag className="h-8 w-8 text-stone-400" aria-hidden="true" />
                <p className="mt-2 text-sm font-medium text-stone-600">
                  Ajoutez une image depuis la médiathèque
                </p>
              </div>
            )}
          </div>
        </section>
      );

    case 'business-presentation':
      return (
        <section
          id="presentation"
          style={{ backgroundColor: variant.surfaceBg, borderColor: variant.borderColor }}
          className="rounded-xl border p-8 lg:p-10"
        >
          <div className="max-w-3xl">
            <EditableHeading
              value={attributes.title ?? 'Notre savoir-faire'}
              className={`${headingClass} text-2xl font-bold text-slate-900`}
            />
            {editable ? (
              <textarea
                aria-label="Texte de présentation"
                rows={3}
                value={attributes.body ?? ''}
                onChange={(e) => onUpdateBlockText?.(block.id, 'body', e.target.value)}
                className="mt-3 w-full resize-none rounded border border-transparent bg-transparent text-base leading-relaxed text-slate-600 hover:border-slate-300 focus:border-emerald-600 focus:bg-white focus:outline-none"
              />
            ) : (
              <p className="mt-3 text-base leading-relaxed text-slate-600">
                {attributes.body}
              </p>
            )}
          </div>
        </section>
      );

    case 'text-image':
      return (
        <section
          style={{ backgroundColor: variant.surfaceBg, borderColor: variant.borderColor }}
          className="grid overflow-hidden rounded-xl border md:grid-cols-2 md:items-stretch"
        >
          <div className="min-h-[220px] bg-slate-100">
            {attributes.imageUrl ? (
              <img
                src={attributes.imageUrl}
                alt={attributes.title || settings.shopName}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-500">
                Visuel à sélectionner
              </div>
            )}
          </div>
          <div className="flex flex-col justify-center p-8">
            <EditableHeading
              value={attributes.title ?? 'Savoir-faire'}
              className={`${headingClass} text-xl font-bold text-slate-900`}
            />
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{attributes.body}</p>
            {attributes.ctaLabel && (
              <a
                href={attributes.ctaUrl || '#'}
                onClick={(e) => editable && e.preventDefault()}
                style={{ color: variant.accentColor }}
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
              >
                {attributes.ctaLabel}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </section>
      );

    case 'photo-gallery': {
      const imgs = attributes.galleryImages ?? [];
      return (
        <section className="space-y-4">
          <EditableHeading
            value={attributes.title ?? 'Galerie'}
            className={`${headingClass} text-2xl font-bold text-slate-900`}
          />
          {imgs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
              Aucune photo dans cette galerie. Utilisez l’inspecteur à droite pour ajouter des visuels.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {imgs.map((img) => (
                <figure
                  key={img.id}
                  style={{ borderColor: variant.borderColor }}
                  className="overflow-hidden rounded-xl border bg-white"
                >
                  <img
                    src={img.url}
                    alt={img.caption}
                    referrerPolicy="no-referrer"
                    className="aspect-[4/3] w-full object-cover"
                  />
                  {img.caption && (
                    <figcaption className="px-4 py-2.5 text-xs text-slate-600">
                      {img.caption}
                    </figcaption>
                  )}
                </figure>
              ))}
            </div>
          )}
        </section>
      );
    }

    case 'columns': {
      const cols = attributes.columns ?? [];
      return (
        <section className="space-y-4">
          {attributes.title && (
            <EditableHeading
              value={attributes.title}
              className={`${headingClass} text-2xl font-bold text-slate-900`}
            />
          )}
          <div
            className={`grid gap-6 ${
              cols.length === 1
                ? 'grid-cols-1'
                : cols.length === 2
                  ? 'md:grid-cols-2'
                  : cols.length === 3
                    ? 'md:grid-cols-3'
                    : 'md:grid-cols-4'
            }`}
          >
            {cols.map((col) => (
              <div
                key={col.id}
                style={{ backgroundColor: variant.surfaceBg, borderColor: variant.borderColor }}
                className="rounded-xl border p-6"
              >
                <h3 className="font-display text-base font-semibold text-slate-900">
                  {col.heading}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{col.text}</p>
              </div>
            ))}
          </div>
        </section>
      );
    }

    case 'product-catalog':
    case 'product-grid': {
      const limit = attributes.limit ?? 6;
      const items = products.slice(0, limit);
      return (
        <section id="catalogue" className="space-y-5">
          <div className="flex items-baseline justify-between gap-4">
            <EditableHeading
              value={attributes.title ?? 'Notre catalogue'}
              className={`${headingClass} text-2xl font-bold text-slate-900`}
            />
            <span className="text-xs text-slate-500 tabular-nums">
              {products.length} référence(s) synchronisée(s)
            </span>
          </div>
          <div className="grid gap-5 @lg:grid-cols-2 @3xl:grid-cols-3">
            {items.map((product) => {
              const cat = categories.find((c) => c.id === product.categoryId);
              return (
                <article
                  key={product.id}
                  style={{ backgroundColor: variant.surfaceBg, borderColor: variant.borderColor }}
                  className="flex flex-col overflow-hidden rounded-xl border"
                >
                  <div className="aspect-[4/3] w-full bg-slate-100">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-stone-100 to-stone-200 p-4 text-center">
                        <ShoppingBag className="h-7 w-7 text-stone-400" aria-hidden="true" />
                        <span className="mt-2 text-xs font-medium text-stone-600">
                          {cat?.name ?? settings.tradeLabel}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-5">
                    <div>
                      <p className="text-xs text-slate-500">
                        {cat?.name ?? settings.tradeLabel} · {product.origin}
                      </p>
                      <h3 className="mt-1 font-display text-base font-semibold text-slate-900">
                        {product.name}
                      </h3>
                      <p className="mt-1.5 text-sm text-slate-600">{product.description}</p>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                      <span className="font-mono-tabular text-base font-semibold text-slate-900">
                        {product.price.toFixed(2)} € / {product.unit}
                      </span>
                      <span className="text-xs font-medium text-emerald-700">
                        {product.inStock ? 'En boutique' : 'Rupture'}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      );
    }

    case 'product-card': {
      const target =
        products.find((p) => p.id === attributes.featuredProductId) ?? products[0];
      if (!target) return null;
      return (
        <section
          style={{ backgroundColor: variant.surfaceBg, borderColor: variant.borderColor }}
          className="grid overflow-hidden rounded-xl border md:grid-cols-12"
        >
          <div className="bg-slate-100 md:col-span-5">
            {target.imageUrl ? (
              <img
                src={target.imageUrl}
                alt={target.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full min-h-[200px] items-center justify-center text-sm text-slate-400">
                {target.name}
              </div>
            )}
          </div>
          <div className="p-8 md:col-span-7">
            <p className="text-xs text-slate-500">
              {attributes.title || 'Produit mis en avant'} · {target.origin}
            </p>
            <h3 className={`${headingClass} mt-1 text-2xl font-bold text-slate-900`}>
              {target.name}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{target.description}</p>
            <p className="mt-5 font-mono-tabular text-xl font-bold text-slate-900">
              {target.price.toFixed(2)} € / {target.unit}
            </p>
          </div>
        </section>
      );
    }

    case 'categories':
      return (
        <section className="space-y-4">
          <EditableHeading
            value={attributes.title ?? 'Nos rayons'}
            className={`${headingClass} text-2xl font-bold text-slate-900`}
          />
          <div className="grid gap-4 sm:grid-cols-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                style={{ backgroundColor: variant.surfaceBg, borderColor: variant.borderColor }}
                className="rounded-xl border p-5"
              >
                <h3 className="font-display text-base font-semibold text-slate-900">{cat.name}</h3>
                <p className="mt-1 text-sm text-slate-600">{cat.description}</p>
              </div>
            ))}
          </div>
        </section>
      );

    case 'promotions': {
      const promos = offers.filter((o) => o.kind === 'promotion');
      return (
        <section className="space-y-4">
          <EditableHeading
            value={attributes.title ?? 'Promotions en cours'}
            className={`${headingClass} text-2xl font-bold text-slate-900`}
          />
          {promos.length === 0 ? (
            <p className="text-sm text-slate-500">Aucune promotion programmée actuellement.</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {promos.map((offer) => {
                const discount = computeDiscountPercent(offer.initialPrice, offer.reducedPrice);
                return (
                  <div
                    key={offer.id}
                    style={{ backgroundColor: variant.surfaceBg, borderColor: variant.borderColor }}
                    className="flex items-center justify-between gap-4 rounded-xl border p-5"
                  >
                    <div>
                      <p className="text-xs text-slate-500">
                        Jusqu’au {offer.endsAt} · -{discount}%
                      </p>
                      <h3 className="mt-1 font-display text-base font-semibold text-slate-900">
                        {offer.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500 tabular-nums">
                        Reste {offer.quantityAvailable} unité(s)
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs text-slate-400 line-through tabular-nums">
                        {offer.initialPrice.toFixed(2)} €
                      </p>
                      <p className="font-mono-tabular text-lg font-bold text-emerald-700">
                        {offer.reducedPrice.toFixed(2)} €
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      );
    }

    case 'anti-waste': {
      const baskets = offers.filter((o) => o.kind === 'anti_waste');
      return (
        <section id="anti-gaspillage" className="space-y-4">
          <EditableHeading
            value={attributes.title ?? 'Offres anti-gaspillage du jour'}
            className={`${headingClass} text-2xl font-bold text-slate-900`}
          />
          {baskets.length === 0 ? (
            <p className="text-sm text-slate-500">
              Aucun panier anti-gaspillage disponible pour le moment.
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {baskets.map((basket) => {
                const discount = computeDiscountPercent(basket.initialPrice, basket.reducedPrice);
                const isSoldOut = basket.quantityAvailable <= 0 || basket.availabilityStatus === 'sold_out';
                return (
                  <div
                    key={basket.id}
                    style={{ backgroundColor: variant.surfaceBg, borderColor: variant.borderColor }}
                    className="flex flex-col justify-between gap-4 rounded-xl border p-6"
                  >
                    <div>
                      <p className="text-xs font-medium text-emerald-700">
                        Anti-gaspillage · -{discount}% · {isSoldOut ? 'Épuisé' : `${basket.quantityAvailable} disponible(s)`}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-semibold text-slate-900">
                        {basket.title}
                      </h3>
                      <div className="mt-3 flex items-baseline gap-3">
                        <span className="font-mono-tabular text-xl font-bold text-slate-900">
                          {basket.reducedPrice.toFixed(2)} €
                        </span>
                        <span className="text-sm text-slate-400 line-through tabular-nums">
                          {basket.initialPrice.toFixed(2)} €
                        </span>
                      </div>
                    </div>
                    {basket.allowReservation && (
                      <button
                        type="button"
                        disabled={isSoldOut || editable}
                        onClick={() => onReserveOffer?.(basket.id)}
                        style={{ backgroundColor: variant.accentColor, color: variant.accentText }}
                        className="w-full rounded-lg px-4 py-2 text-sm font-semibold transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {isSoldOut ? 'Panier complet' : 'Réserver ce panier en boutique'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      );
    }

    case 'opening-hours':
      return (
        <section
          id="horaires"
          style={{ backgroundColor: variant.surfaceBg, borderColor: variant.borderColor }}
          className="rounded-xl border p-8"
        >
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-slate-700" aria-hidden="true" />
            <EditableHeading
              value={attributes.title ?? 'Horaires d’ouverture'}
              className={`${headingClass} text-xl font-bold text-slate-900`}
            />
          </div>
          <div className="mt-5 divide-y divide-slate-100">
            {settings.hoursDetailed.map((row) => (
              <div key={row.day} className="flex items-center justify-between py-2.5 text-sm">
                <span className="font-medium text-slate-700">{row.day}</span>
                <span className="font-mono-tabular text-slate-600">{row.hours}</span>
              </div>
            ))}
          </div>
        </section>
      );

    case 'contact-details':
      return (
        <section
          style={{ backgroundColor: variant.surfaceBg, borderColor: variant.borderColor }}
          className="grid gap-6 rounded-xl border p-8 md:grid-cols-3"
        >
          <div>
            <p className="text-xs font-medium text-slate-500">Adresse</p>
            <p className="mt-1 flex items-start gap-2 text-sm font-medium text-slate-900">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
              <span>
                {settings.address}, {settings.city}
              </span>
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Téléphone</p>
            <p className="mt-1 flex items-center gap-2 font-mono-tabular text-sm font-medium text-slate-900">
              <Phone className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
              <span>{settings.phone}</span>
            </p>
          </div>
          <div>
            <p className="text-xs font-medium text-slate-500">Messagerie</p>
            <p className="mt-1 flex items-center gap-2 text-sm font-medium text-slate-900">
              <Mail className="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
              <span>{settings.email}</span>
            </p>
          </div>
        </section>
      );

    case 'location-map':
      return (
        <section
          style={{ backgroundColor: variant.surfaceBg, borderColor: variant.borderColor }}
          className="rounded-xl border p-8"
        >
          <EditableHeading
            value={attributes.title ?? 'Nous situer'}
            className={`${headingClass} text-xl font-bold text-slate-900`}
          />
          <div className="mt-4 flex flex-col justify-between gap-4 rounded-lg border border-slate-200 bg-slate-50 p-6 sm:flex-row sm:items-center">
            <div>
              <p className="font-medium text-slate-900">{settings.shopName}</p>
              <p className="text-sm text-slate-600">
                {settings.address}, {settings.city}
              </p>
            </div>
            <span className="text-xs font-medium text-slate-500">
              Accès piéton & stationnement minute devant la vitrine
            </span>
          </div>
        </section>
      );

    case 'call-button':
      return (
        <div className="flex">
          <a
            href={`tel:${settings.phone.replace(/\s+/g, '')}`}
            onClick={(e) => editable && e.preventDefault()}
            style={{ backgroundColor: variant.accentColor, color: variant.accentText }}
            className="inline-flex items-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span>{attributes.ctaLabel || 'Appeler la boutique'}</span>
          </a>
        </div>
      );

    case 'whatsapp-button':
      return (
        <div className="flex">
          <a
            href={`https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}`}
            onClick={(e) => editable && e.preventDefault()}
            className="inline-flex items-center gap-2 rounded-lg border border-emerald-700 bg-emerald-700 px-5 py-3 text-sm font-semibold text-white"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>{attributes.ctaLabel || 'Commander sur WhatsApp'}</span>
          </a>
        </div>
      );

    case 'contact-form':
      return (
        <section
          id="contact"
          style={{ backgroundColor: variant.surfaceBg, borderColor: variant.borderColor }}
          className="rounded-xl border p-8"
        >
          <EditableHeading
            value={attributes.title ?? 'Nous écrire'}
            className={`${headingClass} text-xl font-bold text-slate-900`}
          />
          <form onSubmit={handleInquirySubmit} className="mt-5 grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Nom complet
                <input
                  type="text"
                  required
                  value={contactForm.customerName}
                  onChange={(e) =>
                    setContactForm((prev) => ({ ...prev, customerName: e.target.value }))
                  }
                  placeholder="Marie Dupont"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </label>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700">
                Email
                <input
                  type="email"
                  required
                  value={contactForm.email}
                  onChange={(e) => setContactForm((prev) => ({ ...prev, email: e.target.value }))}
                  placeholder="marie@exemple.fr"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </label>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-700">
                Votre demande
                <textarea
                  rows={3}
                  required
                  value={contactForm.message}
                  onChange={(e) =>
                    setContactForm((prev) => ({ ...prev, message: e.target.value }))
                  }
                  placeholder="Précisez votre commande ou question…"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                />
              </label>
            </div>
            <div className="flex items-center gap-4 md:col-span-2">
              <button
                type="submit"
                disabled={editable}
                style={{ backgroundColor: variant.accentColor, color: variant.accentText }}
                className="rounded-lg px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
              >
                {attributes.ctaLabel || 'Envoyer la demande'}
              </button>
              {contactSubmitted && (
                <span className="text-sm font-medium text-emerald-700">
                  Votre message a bien été transmis au commerçant.
                </span>
              )}
            </div>
          </form>
        </section>
      );

    case 'customer-reviews':
    case 'services':
    case 'news': {
      const items = attributes.items ?? [];
      return (
        <section className="space-y-4">
          <EditableHeading
            value={attributes.title ?? block.label}
            className={`${headingClass} text-2xl font-bold text-slate-900`}
          />
          <div className="grid gap-4 md:grid-cols-2">
            {items.map((item) => (
              <div
                key={item.id}
                style={{ backgroundColor: variant.surfaceBg, borderColor: variant.borderColor }}
                className="rounded-xl border p-6"
              >
                <div className="flex items-center gap-2">
                  {block.type === 'customer-reviews' && (
                    <Star className="h-4 w-4 text-amber-600" aria-hidden="true" />
                  )}
                  {block.type === 'services' && (
                    <Sparkles className="h-4 w-4 text-emerald-700" aria-hidden="true" />
                  )}
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    {item.title}
                  </h3>
                </div>
                <p className="mt-2 text-sm text-slate-600">{item.detail}</p>
              </div>
            ))}
          </div>
        </section>
      );
    }

    case 'site-footer':
      return (
        <section
          style={{ backgroundColor: variant.surfaceBg, borderColor: variant.borderColor }}
          className="rounded-xl border p-6 text-sm text-slate-600"
        >
          <p className="font-semibold text-slate-900">{settings.shopName}</p>
          <p className="mt-1">
            {settings.address}, {settings.city} · {settings.hoursSummary}
          </p>
        </section>
      );
  }
}
