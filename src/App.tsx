import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  FileText,
  FolderCode,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Leaf,
  Menu,
  MessageSquare,
  Package,
  Palette,
  Presentation,
  Settings,
  Tag,
  X,
} from 'lucide-react';
import {
  AdminSectionId,
  AvailabilityStatus,
  CategoryItem,
  ClientInquiry,
  GraphicVariantId,
  LossEntry,
  MediaAsset,
  OfferItem,
  ProductItem,
  ShopSettings,
  SitePage,
  TradeSlug,
  UserRole,
} from './types/localcommerce';
import { MEDIA_LIBRARY, TRADE_DATASETS } from './data/tradePresets';
import { generateId } from './utils/editorEngine';
import { DashboardView, AppearanceView, MediaLibraryView, InquiriesView, ShopSettingsView, WordPressCodebaseView } from './components/AdminModules';
import { PagesManager } from './components/PagesManager';
import { VisualBlockEditor } from './components/VisualBlockEditor';
import { CatalogAndCategories } from './components/CatalogAndCategories';
import { PromotionsAndAntiWaste } from './components/PromotionsAndAntiWaste';
import { LossTrackingView } from './components/LossTrackingView';
import { DemoConsole } from './components/DemoConsole';
import { StorefrontRenderer } from './components/StorefrontRenderer';

const STORAGE_KEY = 'localcommerce_workspace_v1';

interface WorkspaceState {
  role: UserRole;
  activeTrade: TradeSlug;
  settings: ShopSettings;
  pages: SitePage[];
  categories: CategoryItem[];
  products: ProductItem[];
  offers: OfferItem[];
  losses: LossEntry[];
  inquiries: ClientInquiry[];
  media: MediaAsset[];
}

function buildStateFromTrade(trade: TradeSlug, role: UserRole = 'admin'): WorkspaceState {
  const ds = TRADE_DATASETS[trade];
  return {
    role,
    activeTrade: trade,
    settings: structuredClone(ds.settings),
    pages: structuredClone(ds.pages),
    categories: structuredClone(ds.categories),
    products: structuredClone(ds.products),
    offers: structuredClone(ds.offers),
    losses: structuredClone(ds.losses),
    inquiries: structuredClone(ds.inquiries),
    media: structuredClone(MEDIA_LIBRARY),
  };
}

function loadInitialState(): WorkspaceState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as WorkspaceState;
      if (parsed && parsed.settings && Array.isArray(parsed.pages)) {
        return parsed;
      }
    }
  } catch {
    // Fallback sur les données de démonstration
  }
  return buildStateFromTrade('boulangerie', 'admin');
}

const SECTION_LABELS: Record<AdminSectionId, string> = {
  dashboard: 'Tableau de bord',
  pages: 'Pages',
  appearance: 'Apparence et modèles',
  catalog: 'Catalogue',
  categories: 'Catégories',
  promotions: 'Promotions',
  'anti-waste': 'Anti-gaspillage',
  losses: 'Suivi des pertes',
  media: 'Médias',
  inquiries: 'Demandes clients',
  settings: 'Paramètres du commerce',
  demo: 'Démonstrateur multi-métiers',
  'wordpress-export': 'Architecture WordPress',
};

export default function App() {
  const [state, setState] = useState<WorkspaceState>(loadInitialState);
  const [activeSection, setActiveSection] = useState<AdminSectionId>('dashboard');
  const [editingPageId, setEditingPageId] = useState<string | null>(null);
  const [fullscreenDemo, setFullscreenDemo] = useState(false);
  const [demoPageIndex, setDemoPageIndex] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  // Si un commerçant bascule depuis le mode admin alors qu'il était sur une vue agence, revenir au tableau de bord
  const handleRoleChange = (nextRole: UserRole) => {
    setState((prev) => ({ ...prev, role: nextRole }));
    if (
      nextRole === 'merchant' &&
      (activeSection === 'demo' || activeSection === 'wordpress-export')
    ) {
      setActiveSection('dashboard');
      setFullscreenDemo(false);
    }
  };

  const handleSelectTrade = (trade: TradeSlug) => {
    const next = buildStateFromTrade(trade, state.role);
    setState(next);
    setDemoPageIndex(0);
    setEditingPageId(null);
  };

  const handleSelectVariant = (variantId: GraphicVariantId) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, variantId },
    }));
  };

  const handleNavigate = (sec: AdminSectionId) => {
    setActiveSection(sec);
    setEditingPageId(null);
    setMobileMenuOpen(false);
  };

  const editingPage = state.pages.find((p) => p.id === editingPageId) ?? null;

  // Mode présentation plein écran (Démonstrateur commercial)
  if (fullscreenDemo && state.role === 'admin') {
    const currentDemoPage = state.pages[demoPageIndex] ?? state.pages[0];
    return (
      <div className="min-h-screen bg-slate-50">
        {/* Bandeau de navigation rapide des pages en démo */}
        <div className="sticky top-0 z-40 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-900 px-5 py-2.5 text-white">
          <div className="flex items-center gap-3">
            <span className="font-display text-sm font-bold">
              Démo : {state.settings.shopName} ({state.settings.tradeLabel})
            </span>
            <div className="flex items-center gap-1">
              {state.pages.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setDemoPageIndex(idx)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium ${
                    idx === demoPageIndex
                      ? 'bg-white text-slate-900'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {p.title}
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setFullscreenDemo(false)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Retour à la console de démonstration
          </button>
        </div>

        {currentDemoPage && (
          <StorefrontRenderer
            blocks={currentDemoPage.blocks}
            settings={state.settings}
            products={state.products}
            categories={state.categories}
            offers={state.offers}
            onReserveOffer={(offerId) => {
              setState((prev) => ({
                ...prev,
                offers: prev.offers.map((o) =>
                  o.id === offerId && o.quantityAvailable > 0
                    ? {
                        ...o,
                        quantityAvailable: o.quantityAvailable - 1,
                        quantityReserved: o.quantityReserved + 1,
                        availabilityStatus:
                          o.quantityAvailable - 1 === 0
                            ? 'sold_out'
                            : o.quantityAvailable - 1 <= 3
                              ? 'low_stock'
                              : 'available',
                      }
                    : o
                ),
              }));
            }}
            onSubmitInquiry={(data) => {
              setState((prev) => ({
                ...prev,
                inquiries: [
                  {
                    id: generateId('inq'),
                    ...data,
                    createdAt: new Date().toLocaleString('fr-FR'),
                    status: 'nouveau',
                  },
                  ...prev.inquiries,
                ],
              }));
            }}
          />
        )}
      </div>
    );
  }

  const merchantNavItems: Array<{
    id: AdminSectionId;
    label: string;
    icon: typeof LayoutDashboard;
  }> = [
    { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { id: 'pages', label: 'Pages', icon: FileText },
    { id: 'appearance', label: 'Apparence et modèles', icon: Palette },
    { id: 'catalog', label: 'Catalogue', icon: Package },
    { id: 'categories', label: 'Catégories', icon: Layers },
    { id: 'promotions', label: 'Promotions', icon: Tag },
    { id: 'anti-waste', label: 'Anti-gaspillage', icon: Leaf },
    { id: 'losses', label: 'Suivi des pertes', icon: BarChart3 },
    { id: 'media', label: 'Médias', icon: ImageIcon },
    { id: 'inquiries', label: 'Demandes clients', icon: MessageSquare },
    { id: 'settings', label: 'Paramètres du commerce', icon: Settings },
  ];

  const agencyNavItems: Array<{
    id: AdminSectionId;
    label: string;
    icon: typeof Presentation;
  }> = [
    { id: 'demo', label: 'Démonstrateur', icon: Presentation },
    { id: 'wordpress-export', label: 'Architecture WP', icon: FolderCode },
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Barre latérale Bureau (masquée en mode éditeur visuel plein espace) */}
      {!editingPage && (
        <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="border-b border-slate-200 px-5 py-4">
          <p className="font-display text-lg font-bold tracking-tight text-slate-900">
            LocalCommerce
          </p>
          <p className="mt-0.5 truncate text-xs text-slate-500">{state.settings.shopName}</p>
        </div>

        <nav aria-label="Menu administration LocalCommerce" className="flex-1 space-y-1 overflow-y-auto p-3">
          {merchantNavItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                  active
                    ? 'bg-emerald-700 text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}

          {state.role === 'admin' && (
            <div className="mt-4 border-t border-slate-200 pt-4">
              <p className="px-3 pb-1.5 text-[11px] font-semibold text-slate-400">
                Outils Agence (Admin)
              </p>
              {agencyNavItems.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          )}
        </nav>
        </aside>
      )}

      {/* Menu mobile */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col bg-white p-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <span className="font-display text-base font-bold">LocalCommerce</span>
              <button
                type="button"
                aria-label="Fermer le menu"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md p-1.5 text-slate-500"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-3 flex-1 space-y-1 overflow-y-auto">
              {merchantNavItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium ${
                      activeSection === item.id
                        ? 'bg-emerald-700 text-white'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
              {state.role === 'admin' &&
                agencyNavItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavigate(item.id)}
                      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium ${
                        activeSection === item.id
                          ? 'bg-slate-900 text-white'
                          : 'text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
            </nav>
          </aside>
        </div>
      )}

      {/* Colonne principale */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar SaaS (Fil d'Ariane + Sélecteur de rôle + Action principale) */}
        <header className="flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-5">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Ouvrir la navigation"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg border border-slate-200 p-2 text-slate-700 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 truncate text-sm">
              <span className="font-medium text-slate-500">Espace Commerce</span>
              <span aria-hidden="true" className="text-slate-300">/</span>
              <span className="truncate font-semibold text-slate-900">
                {editingPage ? `Éditeur visuel · ${editingPage.title}` : SECTION_LABELS[activeSection]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Sélecteur de rôle WordPress natif */}
            <div
              role="group"
              aria-label="Niveau de permission actif"
              className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
            >
              <button
                type="button"
                onClick={() => handleRoleChange('merchant')}
                className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  state.role === 'merchant'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Commerçant
              </button>
              <button
                type="button"
                onClick={() => handleRoleChange('admin')}
                className={`rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                  state.role === 'admin'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Administrateur
              </button>
            </div>
          </div>
        </header>

        {/* Contenu principal */}
        {editingPage ? (
          <VisualBlockEditor
            page={editingPage}
            role={state.role}
            tradeSlug={state.activeTrade}
            settings={state.settings}
            products={state.products}
            categories={state.categories}
            offers={state.offers}
            mediaLibrary={state.media}
            onBackToPages={() => setEditingPageId(null)}
            onUpdatePage={(updated) =>
              setState((prev) => ({
                ...prev,
                pages: prev.pages.map((p) => (p.id === updated.id ? updated : p)),
              }))
            }
          />
        ) : (
          <main className="mx-auto w-full max-w-6xl flex-1 p-6 lg:p-8">
            {activeSection === 'dashboard' && (
              <DashboardView
                settings={state.settings}
                pages={state.pages}
                products={state.products}
                offers={state.offers}
                losses={state.losses}
                inquiries={state.inquiries}
                onNavigate={handleNavigate}
                onEditHome={() => {
                  setActiveSection('pages');
                  setEditingPageId(state.pages[0]?.id ?? null);
                }}
              />
            )}

            {activeSection === 'pages' && (
              <PagesManager
                pages={state.pages}
                onOpenEditor={(pageId) => setEditingPageId(pageId)}
                onCreatePage={(newPage) =>
                  setState((prev) => ({ ...prev, pages: [...prev.pages, newPage] }))
                }
                onDeletePage={(pageId) =>
                  setState((prev) => ({
                    ...prev,
                    pages: prev.pages.filter((p) => p.id !== pageId),
                  }))
                }
                onTogglePublish={(pageId) =>
                  setState((prev) => ({
                    ...prev,
                    pages: prev.pages.map((p) =>
                      p.id === pageId
                        ? {
                            ...p,
                            status: p.status === 'published' ? 'draft' : 'published',
                            updatedAt: new Date().toISOString(),
                          }
                        : p
                    ),
                  }))
                }
              />
            )}

            {activeSection === 'appearance' && (
              <AppearanceView
                role={state.role}
                currentVariant={state.settings.variantId}
                onChangeVariant={handleSelectVariant}
              />
            )}

            {(activeSection === 'catalog' || activeSection === 'categories') && (
              <CatalogAndCategories
                mode={activeSection === 'categories' ? 'categories' : 'catalog'}
                products={state.products}
                categories={state.categories}
                mediaLibrary={state.media}
                onAddProduct={(item) =>
                  setState((prev) => ({ ...prev, products: [item, ...prev.products] }))
                }
                onToggleStock={(productId) =>
                  setState((prev) => ({
                    ...prev,
                    products: prev.products.map((p) =>
                      p.id === productId ? { ...p, inStock: !p.inStock } : p
                    ),
                  }))
                }
                onDeleteProduct={(productId) =>
                  setState((prev) => ({
                    ...prev,
                    products: prev.products.filter((p) => p.id !== productId),
                  }))
                }
                onAddCategory={(cat) =>
                  setState((prev) => ({ ...prev, categories: [...prev.categories, cat] }))
                }
                onDeleteCategory={(catId) =>
                  setState((prev) => ({
                    ...prev,
                    categories: prev.categories.filter((c) => c.id !== catId),
                  }))
                }
              />
            )}

            {(activeSection === 'promotions' || activeSection === 'anti-waste') && (
              <PromotionsAndAntiWaste
                kind={activeSection === 'anti-waste' ? 'anti_waste' : 'promotion'}
                offers={state.offers}
                products={state.products}
                onCreateOffer={(offer) =>
                  setState((prev) => ({ ...prev, offers: [offer, ...prev.offers] }))
                }
                onUpdateAvailability={(offerId: string, status: AvailabilityStatus) =>
                  setState((prev) => ({
                    ...prev,
                    offers: prev.offers.map((o) =>
                      o.id === offerId ? { ...o, availabilityStatus: status } : o
                    ),
                  }))
                }
                onDeleteOffer={(offerId) =>
                  setState((prev) => ({
                    ...prev,
                    offers: prev.offers.filter((o) => o.id !== offerId),
                  }))
                }
              />
            )}

            {activeSection === 'losses' && (
              <LossTrackingView
                losses={state.losses}
                products={state.products}
                categories={state.categories}
                onAddLoss={(entry) =>
                  setState((prev) => ({ ...prev, losses: [entry, ...prev.losses] }))
                }
                onDeleteLoss={(id) =>
                  setState((prev) => ({
                    ...prev,
                    losses: prev.losses.filter((l) => l.id !== id),
                  }))
                }
              />
            )}

            {activeSection === 'media' && (
              <MediaLibraryView
                media={state.media}
                onAddMedia={(asset) =>
                  setState((prev) => ({ ...prev, media: [asset, ...prev.media] }))
                }
              />
            )}

            {activeSection === 'inquiries' && (
              <InquiriesView
                inquiries={state.inquiries}
                onToggleStatus={(id) =>
                  setState((prev) => ({
                    ...prev,
                    inquiries: prev.inquiries.map((i) =>
                      i.id === id
                        ? { ...i, status: i.status === 'traite' ? 'nouveau' : 'traite' }
                        : i
                    ),
                  }))
                }
              />
            )}

            {activeSection === 'settings' && (
              <ShopSettingsView
                settings={state.settings}
                onUpdateSettings={(next) =>
                  setState((prev) => ({ ...prev, settings: next }))
                }
                onResetWorkspace={() => setState(buildStateFromTrade(state.activeTrade, state.role))}
              />
            )}

            {activeSection === 'demo' && state.role === 'admin' && (
              <DemoConsole
                activeTrade={state.activeTrade}
                activeVariant={state.settings.variantId}
                onSelectTrade={handleSelectTrade}
                onSelectVariant={handleSelectVariant}
                onEnterFullscreenDemo={() => setFullscreenDemo(true)}
              />
            )}

            {activeSection === 'wordpress-export' && state.role === 'admin' && (
              <WordPressCodebaseView />
            )}
          </main>
        )}
      </div>
    </div>
  );
}
