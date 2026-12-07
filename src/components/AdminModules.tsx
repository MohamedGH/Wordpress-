import React, { useState } from 'react';
import {
  CheckCircle2,
  FileEdit,
  FolderCode,
  Palette,
  Plus,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  AdminSectionId,
  ClientInquiry,
  GraphicVariantId,
  LossEntry,
  MediaAsset,
  OfferItem,
  ProductItem,
  ShopSettings,
  SitePage,
  UserRole,
} from '../types/localcommerce';
import { GRAPHIC_VARIANTS } from '../data/tradePresets';
import { aggregateLossMetrics, computeActiveAntiWastePotential } from '../utils/commerceMetrics';
import { generateId } from '../utils/editorEngine';

/* ============================================================================
 * 1. TABLEAU DE BORD SIMPLIFIÉ
 * ========================================================================== */
interface DashboardViewProps {
  settings: ShopSettings;
  pages: SitePage[];
  products: ProductItem[];
  offers: OfferItem[];
  losses: LossEntry[];
  inquiries: ClientInquiry[];
  onNavigate: (section: AdminSectionId) => void;
  onEditHome: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  settings,
  pages,
  products,
  offers,
  losses,
  inquiries,
  onNavigate,
  onEditHome,
}) => {
  const publishedPages = pages.filter((p) => p.status === 'published').length;
  const activeOffers = offers.filter((o) => o.availabilityStatus !== 'sold_out').length;
  const antiWastePotential = computeActiveAntiWastePotential(offers);
  const lossMetrics = aggregateLossMetrics(losses);
  const unreadInquiries = inquiries.filter((i) => i.status === 'nouveau').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Bonjour, {settings.shopName}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {settings.tradeLabel} · {settings.address}, {settings.city}
          </p>
        </div>
        <button
          type="button"
          onClick={onEditHome}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          <FileEdit className="h-4 w-4" aria-hidden="true" />
          Modifier la page d’accueil
        </button>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('pages')}
          className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-slate-300"
        >
          <p className="text-xs font-medium text-slate-500">Pages publiées</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">
            {publishedPages} / {pages.length}
          </p>
          <p className="mt-1 text-xs text-emerald-700">Éditeur visuel Gutenberg actif</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('catalog')}
          className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-slate-300"
        >
          <p className="text-xs font-medium text-slate-500">Produits au catalogue</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">
            {products.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Synchronisés avec vos pages</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('anti-waste')}
          className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-slate-300"
        >
          <p className="text-xs font-medium text-slate-500">Offres & anti-gaspillage</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">
            {activeOffers} active(s)
          </p>
          <p className="mt-1 text-xs text-emerald-700 tabular-nums">
            Potentiel à sauver : {antiWastePotential.toFixed(2)} €
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('inquiries')}
          className="rounded-xl border border-slate-200 bg-white p-5 text-left transition-colors hover:border-slate-300"
        >
          <p className="text-xs font-medium text-slate-500">Demandes clients</p>
          <p className="mt-1 font-mono-tabular text-2xl font-bold text-slate-900">
            {unreadInquiries} nouvelle(s)
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Total enregistré : {inquiries.length}
          </p>
        </button>
      </div>

      {/* Raccourcis et synthèse pertes */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Opérations quotidiennes
          </h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onNavigate('anti-waste')}
              className="rounded-lg border border-slate-200 p-4 text-left hover:border-emerald-700"
            >
              <p className="text-sm font-semibold text-slate-900">Publier un panier du soir</p>
              <p className="mt-1 text-xs text-slate-500">
                Valorisez vos invendus avant la fermeture.
              </p>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="rounded-lg border border-slate-200 p-4 text-left hover:border-emerald-700"
            >
              <p className="text-sm font-semibold text-slate-900">Modifier les horaires</p>
              <p className="mt-1 text-xs text-slate-500">
                Mise à jour automatique sur toutes vos pages.
              </p>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="rounded-lg border border-slate-200 p-4 text-left hover:border-emerald-700"
            >
              <p className="text-sm font-semibold text-slate-900">Ajouter un produit</p>
              <p className="mt-1 text-xs text-slate-500">
                Apparaît dans le bloc Catalogue sans ressaisie.
              </p>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('losses')}
              className="rounded-lg border border-slate-200 p-4 text-left hover:border-emerald-700"
            >
              <p className="text-sm font-semibold text-slate-900">Déclarer une perte</p>
              <p className="mt-1 text-xs text-slate-500">
                Suivi des invendus et recettes récupérées.
              </p>
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Synthèse anti-gaspillage & pertes déclarées
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('losses')}
              className="text-xs font-medium text-emerald-700 hover:underline"
            >
              Voir le détail
            </button>
          </div>
          <div className="mt-4 divide-y divide-slate-100 text-sm">
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-600">Pertes déclarées (valeur d’achat)</span>
              <span className="font-mono-tabular font-semibold text-rose-700">
                {lossMetrics.totalLossValue.toFixed(2)} €
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-600">Recettes récupérées par remises</span>
              <span className="font-mono-tabular font-semibold text-emerald-700">
                +{lossMetrics.totalRecoveredRevenue.toFixed(2)} €
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-600">Taux de valorisation constaté</span>
              <span className="font-mono-tabular font-semibold text-slate-900">
                {lossMetrics.recoveryRatioPercent} %
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. APPARENCE & MODÈLES GRAPHIQUES (theme.json)
 * ========================================================================== */
interface AppearanceViewProps {
  role: UserRole;
  currentVariant: GraphicVariantId;
  onChangeVariant: (variant: GraphicVariantId) => void;
}

export const AppearanceView: React.FC<AppearanceViewProps> = ({
  role,
  currentVariant,
  onChangeVariant,
}) => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900">
          Apparence et variantes graphiques
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Changer de style graphique conserve 100 % de vos textes, pages, produits et données.
        </p>
      </div>

      {role === 'merchant' && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
          <span className="font-semibold text-slate-900">Mode Commerçant :</span> les modèles
          globaux (en-tête, pied de page et structure FSE) sont protégés par l’administrateur. Vous
          pouvez choisir l’une des variantes graphiques validées ci-dessous.
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-3">
        {(Object.keys(GRAPHIC_VARIANTS) as GraphicVariantId[]).map((key) => {
          const variant = GRAPHIC_VARIANTS[key];
          const isActive = currentVariant === key;
          return (
            <div
              key={key}
              className={`flex flex-col justify-between rounded-xl border p-5 ${
                isActive ? 'border-emerald-700 bg-emerald-50/30' : 'border-slate-200 bg-white'
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className="h-5 w-5 rounded border border-slate-200"
                    style={{ backgroundColor: variant.accentColor }}
                  />
                  <span
                    className="h-5 w-5 rounded border border-slate-200"
                    style={{ backgroundColor: variant.canvasBg }}
                  />
                  <Palette className="ml-auto h-4 w-4 text-slate-400" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-slate-900">
                  {variant.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {variant.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onChangeVariant(key)}
                className={`mt-5 w-full rounded-lg px-3 py-2 text-xs font-semibold ${
                  isActive
                    ? 'bg-emerald-700 text-white'
                    : 'border border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                {isActive ? 'Variante active' : 'Appliquer ce style'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. MÉDIATHÈQUE
 * ========================================================================== */
interface MediaLibraryViewProps {
  media: MediaAsset[];
  onAddMedia: (asset: MediaAsset) => void;
}

export const MediaLibraryView: React.FC<MediaLibraryViewProps> = ({ media, onAddMedia }) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Boutique');
  const [previewChoice, setPreviewChoice] = useState(media[0]?.url ?? '');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !previewChoice) return;
    onAddMedia({
      id: generateId('med'),
      title: title.trim(),
      url: previewChoice,
      category,
      dimensions: '1408 × 792 px',
    });
    setTitle('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900">Médiathèque</h2>
        <p className="mt-1 text-sm text-slate-600">
          Visuels disponibles pour vos bannières, galeries et fiches produits.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-5"
      >
        <label className="flex-1 text-xs font-medium text-slate-700">
          Légende du visuel
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex. : Vitrine de Noël"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-xs font-medium text-slate-700">
          Catégorie
          <input
            type="text"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-xs font-medium text-slate-700">
          Source locale
          <select
            value={previewChoice}
            onChange={(e) => setPreviewChoice(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {media.map((m) => (
              <option key={m.id} value={m.url}>
                {m.title}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Référencer
        </button>
      </form>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {media.map((m) => (
          <figure
            key={m.id}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white"
          >
            <img
              src={m.url}
              alt={m.title}
              referrerPolicy="no-referrer"
              className="aspect-[16/10] w-full object-cover"
            />
            <figcaption className="p-4">
              <p className="text-sm font-semibold text-slate-900">{m.title}</p>
              <p className="mt-0.5 text-xs text-slate-500">
                {m.category} · {m.dimensions}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. DEMANDES CLIENTS
 * ========================================================================== */
interface InquiriesViewProps {
  inquiries: ClientInquiry[];
  onToggleStatus: (id: string) => void;
}

export const InquiriesView: React.FC<InquiriesViewProps> = ({ inquiries, onToggleStatus }) => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900">Demandes clients</h2>
        <p className="mt-1 text-sm text-slate-600">
          Messages et demandes de commandes envoyés depuis le bloc Formulaire de contact.
        </p>
      </div>

      {inquiries.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Aucune demande client reçue pour le moment.
        </div>
      ) : (
        <div className="space-y-3">
          {inquiries.map((inq) => (
            <div
              key={inq.id}
              className="flex flex-wrap items-start justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="space-y-1">
                <p className="text-xs text-slate-500">
                  {inq.createdAt} · {inq.email} · {inq.phone}
                </p>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  {inq.customerName} — {inq.subject}
                </h3>
                <p className="text-sm text-slate-600">{inq.message}</p>
              </div>
              <button
                type="button"
                onClick={() => onToggleStatus(inq.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                  inq.status === 'traite'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-slate-200 bg-white text-slate-800 hover:bg-slate-50'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                {inq.status === 'traite' ? 'Traitée' : 'Marquer comme traitée'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * 5. PARAMÈTRES DU COMMERCE (Block Bindings)
 * ========================================================================== */
interface ShopSettingsViewProps {
  settings: ShopSettings;
  onUpdateSettings: (next: ShopSettings) => void;
  onResetWorkspace: () => void;
}

export const ShopSettingsView: React.FC<ShopSettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onResetWorkspace,
}) => {
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Paramètres du commerce
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Synchronisés automatiquement via WordPress Block Bindings sur vos blocs Horaires,
            Coordonnées, Appel, WhatsApp et Pied de page.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetWorkspace}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          Réinitialiser les données initiales
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="grid gap-4 rounded-xl border border-slate-200 bg-white p-6 md:grid-cols-2"
      >
        <label className="text-xs font-medium text-slate-700">
          Nom de l’enseigne
          <input
            type="text"
            value={settings.shopName}
            onChange={(e) => onUpdateSettings({ ...settings, shopName: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-xs font-medium text-slate-700">
          Slogan / activité
          <input
            type="text"
            value={settings.tagline}
            onChange={(e) => onUpdateSettings({ ...settings, tagline: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-xs font-medium text-slate-700">
          Téléphone
          <input
            type="text"
            value={settings.phone}
            onChange={(e) => onUpdateSettings({ ...settings, phone: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-xs font-medium text-slate-700">
          Numéro WhatsApp
          <input
            type="text"
            value={settings.whatsapp}
            onChange={(e) => onUpdateSettings({ ...settings, whatsapp: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-xs font-medium text-slate-700">
          Email public
          <input
            type="email"
            value={settings.email}
            onChange={(e) => onUpdateSettings({ ...settings, email: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-xs font-medium text-slate-700">
          Adresse
          <input
            type="text"
            value={settings.address}
            onChange={(e) => onUpdateSettings({ ...settings, address: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-xs font-medium text-slate-700">
          Code postal & ville
          <input
            type="text"
            value={settings.city}
            onChange={(e) => onUpdateSettings({ ...settings, city: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-xs font-medium text-slate-700">
          Résumé des horaires
          <input
            type="text"
            value={settings.hoursSummary}
            onChange={(e) => onUpdateSettings({ ...settings, hoursSummary: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>

        <div className="flex items-center gap-4 pt-2 md:col-span-2">
          <button
            type="submit"
            className="rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Enregistrer les paramètres
          </button>
          {saved && (
            <span className="text-xs font-medium text-emerald-700">
              Paramètres synchronisés sur l’ensemble des blocs.
            </span>
          )}
        </div>
      </form>
    </div>
  );
};

/* ============================================================================
 * 6. ARCHITECTURE WORDPRESS & DÉPLOIEMENT (Admin uniquement)
 * ========================================================================== */
export const WordPressCodebaseView: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900">
          Architecture WordPress native (Thème FSE + Plugin)
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Code source PHP, theme.json et blocs Gutenberg créés dans le dépôt sans aucun
          constructeur propriétaire tiers.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2 text-slate-900">
            <FolderCode className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <h3 className="font-display text-base font-bold">
              A. Thème : wordpress/themes/localcommerce-theme/
            </h3>
          </div>
          <ul className="mt-3 space-y-1.5 font-mono text-xs text-slate-600">
            <li>• style.css &amp; functions.php (présentation pure, 0 logique métier)</li>
            <li>• theme.json v3 (palette, typographie fluide, espacements)</li>
            <li>• styles/atelier-epure.json &amp; marche-moderne.json</li>
            <li>• parts/header.html &amp; parts/footer.html</li>
            <li>• templates/front-page.html, page.html, index.html, single.html, archive.html</li>
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-2 text-slate-900">
            <ShieldCheck className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <h3 className="font-display text-base font-bold">
              B. Plugin : wordpress/plugins/localcommerce-manager/
            </h3>
          </div>
          <ul className="mt-3 space-y-1.5 font-mono text-xs text-slate-600">
            <li>• localcommerce-manager.php (migrations dbDelta, hooks activation)</li>
            <li>• includes/class-roles.php (commerçant vs admin + contentOnly)</li>
            <li>• includes/class-post-types.php (CPT + Block Bindings API)</li>
            <li>• includes/class-promotions-waste.php (SQL préparé + nonces)</li>
            <li>• includes/class-patterns.php &amp; class-demo-switcher.php</li>
            <li>• includes/class-blocks-registry.php + blocks/*/block.json + render.php</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
