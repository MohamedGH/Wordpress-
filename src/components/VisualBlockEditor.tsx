import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Code2,
  Columns,
  Eye,
  History,
  Image as ImageIcon,
  Layers,
  Lock,
  Monitor,
  Plus,
  RotateCcw,
  Smartphone,
  Tablet,
  Trash2,
  Unlock,
} from 'lucide-react';
import {
  CategoryItem,
  EditorBlock,
  MediaAsset,
  OfferItem,
  ProductItem,
  ShopSettings,
  SitePage,
  TradeSlug,
  UserRole,
} from '../types/localcommerce';
import { PATTERN_LIBRARY } from '../data/tradePresets';
import {
  addColumnToBlock,
  BUSINESS_BLOCK_DEFINITIONS,
  canModifyBlockStructure,
  createPageRevision,
  generateId,
  insertBlock,
  removeColumnFromBlock,
  reorderBlocks,
  serializeBlocksToGutenbergMarkup,
} from '../utils/editorEngine';
import { StorefrontRenderer } from './StorefrontRenderer';

interface VisualBlockEditorProps {
  page: SitePage;
  role: UserRole;
  tradeSlug: TradeSlug;
  settings: ShopSettings;
  products: ProductItem[];
  categories: CategoryItem[];
  offers: OfferItem[];
  mediaLibrary: MediaAsset[];
  onBackToPages: () => void;
  onUpdatePage: (updated: SitePage) => void;
}

type DeviceViewport = 'desktop' | 'tablet' | 'mobile';
type LeftTab = 'blocks' | 'patterns' | 'list';
type RightTab = 'inspector' | 'revisions' | 'code';

export const VisualBlockEditor: React.FC<VisualBlockEditorProps> = ({
  page,
  role,
  tradeSlug,
  settings,
  products,
  categories,
  offers,
  mediaLibrary,
  onBackToPages,
  onUpdatePage,
}) => {
  const [device, setDevice] = useState<DeviceViewport>('desktop');
  const [leftTab, setLeftTab] = useState<LeftTab>('blocks');
  const [rightTab, setRightTab] = useState<RightTab>('inspector');
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(
    page.blocks[0]?.id ?? null
  );
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [isPreviewOnly, setIsPreviewOnly] = useState(false);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const selectedBlock = page.blocks.find((b) => b.id === selectedBlockId) ?? null;

  const commitPageChanges = (
    nextBlocks: EditorBlock[],
    nextStatus?: 'published' | 'draft',
    nextTitle?: string
  ) => {
    onUpdatePage({
      ...page,
      title: nextTitle ?? page.title,
      status: nextStatus ?? page.status,
      updatedAt: new Date().toISOString(),
      blocks: nextBlocks,
    });
  };

  const handleSaveSnapshot = (targetStatus: 'draft' | 'published', summary: string) => {
    const rev = createPageRevision(
      page,
      role === 'admin' ? 'Administrateur' : 'Commerçant',
      summary
    );
    onUpdatePage({
      ...page,
      status: targetStatus,
      updatedAt: new Date().toISOString(),
      revisions: [rev, ...page.revisions],
    });
    setSaveNotice(
      targetStatus === 'published'
        ? 'Page publiée et version enregistrée.'
        : 'Brouillon enregistré avec historique.'
    );
    setTimeout(() => setSaveNotice(null), 3000);
  };

  const handleRestoreRevision = (revisionId: string) => {
    const rev = page.revisions.find((r) => r.id === revisionId);
    if (!rev) return;
    const restoredBlocks = structuredClone(rev.blocks);
    onUpdatePage({
      ...page,
      updatedAt: new Date().toISOString(),
      blocks: restoredBlocks,
    });
    setSelectedBlockId(restoredBlocks[0]?.id ?? null);
    setSaveNotice('Version précédente restaurée.');
    setTimeout(() => setSaveNotice(null), 3000);
  };

  const handleUpdateBlockAttr = (
    blockId: string,
    patch: Partial<EditorBlock['attributes']>
  ) => {
    const next = page.blocks.map((b) =>
      b.id === blockId ? { ...b, attributes: { ...b.attributes, ...patch } } : b
    );
    commitPageChanges(next);
  };

  const handleInsertBusinessBlock = (type: EditorBlock['type']) => {
    const def = BUSINESS_BLOCK_DEFINITIONS.find((d) => d.type === type);
    if (!def) return;
    const lockMode = role === 'admin' ? 'unlocked' : 'contentOnly';
    const { blocks, insertedId } = insertBlock(page.blocks, def, lockMode);
    commitPageChanges(blocks);
    setSelectedBlockId(insertedId);
  };

  const handleInsertPattern = (patternId: string) => {
    const pattern = PATTERN_LIBRARY.find((p) => p.id === patternId);
    if (!pattern) return;
    const newBlocks: EditorBlock[] = pattern.blocks.map((tpl) => ({
      ...structuredClone(tpl),
      id: generateId('blk'),
    }));
    const next = [...page.blocks, ...newBlocks];
    commitPageChanges(next);
    if (newBlocks[0]) setSelectedBlockId(newBlocks[0].id);
  };

  const handleMoveBlock = (fromIdx: number, toIdx: number) => {
    const next = reorderBlocks(page.blocks, fromIdx, toIdx);
    commitPageChanges(next);
  };

  const handleDeleteBlock = (blockId: string) => {
    const target = page.blocks.find((b) => b.id === blockId);
    if (!target || !canModifyBlockStructure(role, target)) return;
    const next = page.blocks.filter((b) => b.id !== blockId);
    commitPageChanges(next);
    setSelectedBlockId(next[0]?.id ?? null);
  };

  const handleToggleLock = (blockId: string) => {
    if (role !== 'admin') return;
    const next = page.blocks.map((b) =>
      b.id === blockId
        ? {
            ...b,
            lockMode:
              b.lockMode === 'contentOnly'
                ? ('unlocked' as const)
                : ('contentOnly' as const),
          }
        : b
    );
    commitPageChanges(next);
  };

  const viewportWidthClass =
    device === 'mobile'
      ? 'max-w-[390px]'
      : device === 'tablet'
        ? 'max-w-[768px]'
        : 'max-w-full';

  const relevantPatterns = PATTERN_LIBRARY.filter(
    (p) => p.trade === tradeSlug || p.trade === 'all'
  );

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col bg-slate-100">
      {/* Barre supérieure native Gutenberg */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 py-2.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToPages}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Pages
          </button>
          <input
            type="text"
            aria-label="Titre de la page"
            value={page.title}
            onChange={(e) => commitPageChanges(page.blocks, page.status, e.target.value)}
            className="rounded-md border border-transparent px-2 py-1 font-display text-sm font-semibold text-slate-900 hover:border-slate-200 focus:border-emerald-700 focus:outline-none"
          />
          <span className="text-xs text-slate-500">
            {page.status === 'published' ? 'Publiée' : 'Brouillon'}
          </span>
        </div>

        {/* Sélecteur responsive */}
        <div
          role="group"
          aria-label="Prévisualisation responsive"
          className="flex items-center gap-1 rounded-lg bg-slate-100 p-1"
        >
          <button
            type="button"
            onClick={() => setDevice('desktop')}
            aria-label="Aperçu ordinateur"
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${
              device === 'desktop'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
            Ordinateur
          </button>
          <button
            type="button"
            onClick={() => setDevice('tablet')}
            aria-label="Aperçu tablette"
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${
              device === 'tablet'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Tablet className="h-3.5 w-3.5" aria-hidden="true" />
            Tablette
          </button>
          <button
            type="button"
            onClick={() => setDevice('mobile')}
            aria-label="Aperçu mobile"
            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${
              device === 'mobile'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
            Mobile
          </button>
        </div>

        {/* Actions de sauvegarde & publication */}
        <div className="flex items-center gap-2">
          {saveNotice && (
            <span className="text-xs font-medium text-emerald-700">{saveNotice}</span>
          )}
          <button
            type="button"
            onClick={() => setIsPreviewOnly((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium ${
              isPreviewOnly
                ? 'border-emerald-700 bg-emerald-50 text-emerald-800'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            {isPreviewOnly ? 'Quitter aperçu' : 'Prévisualiser'}
          </button>
          <button
            type="button"
            onClick={() => handleSaveSnapshot('draft', 'Enregistrement brouillon')}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Enregistrer brouillon
          </button>
          {page.status === 'published' ? (
            <button
              type="button"
              onClick={() => handleSaveSnapshot('draft', 'Dépublication de la page')}
              className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 hover:bg-amber-100"
            >
              Dépublier
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleSaveSnapshot('published', 'Publication de la page')}
              className="rounded-lg bg-emerald-700 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              Publier
            </button>
          )}
        </div>
      </div>

      {/* Corps éditeur 3 colonnes */}
      <div className="flex flex-1 overflow-hidden">
        {/* Colonne gauche : Inserteur de blocs, Modèles, Vue liste */}
        {!isPreviewOnly && (
          <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
            <div className="grid grid-cols-3 border-b border-slate-200 p-1.5 text-xs font-medium">
              <button
                type="button"
                onClick={() => setLeftTab('blocks')}
                className={`rounded-md py-1.5 ${
                  leftTab === 'blocks'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Blocs
              </button>
              <button
                type="button"
                onClick={() => setLeftTab('patterns')}
                className={`rounded-md py-1.5 ${
                  leftTab === 'patterns'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Modèles
              </button>
              <button
                type="button"
                onClick={() => setLeftTab('list')}
                className={`rounded-md py-1.5 ${
                  leftTab === 'list'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Structure ({page.blocks.length})
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3">
              {leftTab === 'blocks' && (
                <div className="space-y-2">
                  <p className="px-1 text-xs font-medium text-slate-500">
                    Blocs natifs LocalCommerce (cliquez pour insérer)
                  </p>
                  {BUSINESS_BLOCK_DEFINITIONS.map((def) => (
                    <button
                      key={def.type}
                      type="button"
                      onClick={() => handleInsertBusinessBlock(def.type)}
                      className="flex w-full items-start justify-between gap-2 rounded-lg border border-slate-200 p-2.5 text-left transition-colors hover:border-emerald-600 hover:bg-emerald-50/40"
                    >
                      <div>
                        <p className="text-xs font-semibold text-slate-900">{def.title}</p>
                        <p className="mt-0.5 text-[11px] leading-snug text-slate-500">
                          {def.description}
                        </p>
                      </div>
                      <Plus className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
                    </button>
                  ))}
                </div>
              )}

              {leftTab === 'patterns' && (
                <div className="space-y-3">
                  <p className="px-1 text-xs font-medium text-slate-500">
                    Sections prédéfinies adaptées à votre métier
                  </p>
                  {relevantPatterns.map((pat) => (
                    <div
                      key={pat.id}
                      className="rounded-lg border border-slate-200 p-3"
                    >
                      <p className="text-xs font-semibold text-slate-900">{pat.title}</p>
                      <p className="mt-1 text-[11px] text-slate-500">{pat.description}</p>
                      <button
                        type="button"
                        onClick={() => handleInsertPattern(pat.id)}
                        className="mt-2.5 inline-flex items-center gap-1 rounded-md bg-slate-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-800"
                      >
                        <Layers className="h-3 w-3" aria-hidden="true" />
                        Insérer cette section
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {leftTab === 'list' && (
                <div className="space-y-1.5">
                  <p className="px-1 text-xs font-medium text-slate-500">
                    Glissez-déposez ou utilisez les flèches pour réordonner
                  </p>
                  {page.blocks.map((blk, idx) => {
                    const movable = canModifyBlockStructure(role, blk) || role === 'merchant';
                    return (
                      <div
                        key={blk.id}
                        draggable={movable}
                        onDragStart={() => setDraggedIndex(idx)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => {
                          if (draggedIndex !== null && draggedIndex !== idx) {
                            handleMoveBlock(draggedIndex, idx);
                          }
                          setDraggedIndex(null);
                        }}
                        className={`flex items-center justify-between gap-1 rounded-lg border px-2.5 py-2 text-xs ${
                          selectedBlockId === blk.id
                            ? 'border-emerald-700 bg-emerald-50/50'
                            : 'border-slate-200 bg-white'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedBlockId(blk.id)}
                          className="flex-1 truncate text-left font-medium text-slate-800"
                        >
                          {idx + 1}. {blk.label}
                        </button>
                        <div className="flex items-center gap-0.5">
                          <button
                            type="button"
                            aria-label={`Monter ${blk.label}`}
                            disabled={idx === 0}
                            onClick={() => handleMoveBlock(idx, idx - 1)}
                            className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Descendre ${blk.label}`}
                            disabled={idx === page.blocks.length - 1}
                            onClick={() => handleMoveBlock(idx, idx + 1)}
                            className="rounded p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                          {canModifyBlockStructure(role, blk) && (
                            <button
                              type="button"
                              aria-label={`Supprimer ${blk.label}`}
                              onClick={() => handleDeleteBlock(blk.id)}
                              className="rounded p-1 text-rose-600 hover:bg-rose-50"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </aside>
        )}

        {/* Canevas central */}
        <div className="flex-1 overflow-y-auto p-6">
          <div
            className={`mx-auto overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all ${viewportWidthClass}`}
          >
            <StorefrontRenderer
              blocks={page.blocks}
              settings={settings}
              products={products}
              categories={categories}
              offers={offers}
              editable={!isPreviewOnly}
              role={role}
              selectedBlockId={selectedBlockId}
              onSelectBlock={(id) => setSelectedBlockId(id)}
              onUpdateBlockText={(blockId, field, value) =>
                handleUpdateBlockAttr(blockId, { [field]: value })
              }
            />
          </div>
        </div>

        {/* Colonne droite : Inspecteur de bloc, Révisions, Code Gutenberg */}
        {!isPreviewOnly && (
          <aside className="flex w-72 shrink-0 flex-col border-l border-slate-200 bg-white">
            <div className="grid grid-cols-3 border-b border-slate-200 p-1.5 text-xs font-medium">
              <button
                type="button"
                onClick={() => setRightTab('inspector')}
                className={`rounded-md py-1.5 ${
                  rightTab === 'inspector'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Bloc
              </button>
              <button
                type="button"
                onClick={() => setRightTab('revisions')}
                className={`rounded-md py-1.5 ${
                  rightTab === 'revisions'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Versions ({page.revisions.length})
              </button>
              <button
                type="button"
                onClick={() => setRightTab('code')}
                className={`rounded-md py-1.5 ${
                  rightTab === 'code'
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Gutenberg
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {rightTab === 'inspector' && (
                <>
                  {!selectedBlock ? (
                    <p className="text-xs text-slate-500">
                      Cliquez sur un bloc dans le canevas pour modifier ses propriétés.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                        <div>
                          <p className="text-xs font-semibold text-slate-900">
                            {selectedBlock.label}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {selectedBlock.lockMode === 'contentOnly'
                              ? 'Mode contentOnly : contenus modifiables, structure protégée'
                              : 'Structure librement modifiable'}
                          </p>
                        </div>
                        {role === 'admin' && (
                          <button
                            type="button"
                            onClick={() => handleToggleLock(selectedBlock.id)}
                            aria-label={
                              selectedBlock.lockMode === 'contentOnly'
                                ? 'Déverrouiller la structure du bloc'
                                : 'Verrouiller en mode contentOnly'
                            }
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                          >
                            {selectedBlock.lockMode === 'contentOnly' ? (
                              <>
                                <Lock className="h-3 w-3" aria-hidden="true" />
                                Verrouillé
                              </>
                            ) : (
                              <>
                                <Unlock className="h-3 w-3" aria-hidden="true" />
                                Libre
                              </>
                            )}
                          </button>
                        )}
                      </div>

                      {/* Édition du titre et texte */}
                      {selectedBlock.attributes.title !== undefined && (
                        <label className="block text-xs font-medium text-slate-700">
                          Titre de section
                          <input
                            type="text"
                            value={selectedBlock.attributes.title}
                            onChange={(e) =>
                              handleUpdateBlockAttr(selectedBlock.id, { title: e.target.value })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                          />
                        </label>
                      )}

                      {selectedBlock.attributes.subtitle !== undefined && (
                        <label className="block text-xs font-medium text-slate-700">
                          Sous-titre
                          <textarea
                            rows={2}
                            value={selectedBlock.attributes.subtitle}
                            onChange={(e) =>
                              handleUpdateBlockAttr(selectedBlock.id, { subtitle: e.target.value })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                          />
                        </label>
                      )}

                      {selectedBlock.attributes.body !== undefined && (
                        <label className="block text-xs font-medium text-slate-700">
                          Contenu texte
                          <textarea
                            rows={4}
                            value={selectedBlock.attributes.body}
                            onChange={(e) =>
                              handleUpdateBlockAttr(selectedBlock.id, { body: e.target.value })
                            }
                            className="mt-1 w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                          />
                        </label>
                      )}

                      {/* Bouton et destination */}
                      {(selectedBlock.attributes.ctaLabel !== undefined ||
                        selectedBlock.type === 'call-button' ||
                        selectedBlock.type === 'whatsapp-button') && (
                        <div className="space-y-3 rounded-lg border border-slate-200 p-3">
                          <p className="text-xs font-semibold text-slate-800">
                            Bouton & destination
                          </p>
                          <label className="block text-xs text-slate-700">
                            Texte du bouton
                            <input
                              type="text"
                              value={selectedBlock.attributes.ctaLabel ?? ''}
                              onChange={(e) =>
                                handleUpdateBlockAttr(selectedBlock.id, {
                                  ctaLabel: e.target.value,
                                })
                              }
                              className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1 text-xs"
                            />
                          </label>
                          {selectedBlock.attributes.ctaUrl !== undefined && (
                            <label className="block text-xs text-slate-700">
                              Lien de destination (URL)
                              <input
                                type="text"
                                value={selectedBlock.attributes.ctaUrl ?? ''}
                                onChange={(e) =>
                                  handleUpdateBlockAttr(selectedBlock.id, {
                                    ctaUrl: e.target.value,
                                  })
                                }
                                className="mt-1 w-full rounded-md border border-slate-300 px-2 py-1 text-xs"
                              />
                            </label>
                          )}
                        </div>
                      )}

                      {/* Image (ajout / remplacement / suppression) */}
                      {(selectedBlock.type === 'hero-banner' ||
                        selectedBlock.type === 'text-image') && (
                        <div className="space-y-2 rounded-lg border border-slate-200 p-3">
                          <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                            <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
                            Visuel du bloc
                          </p>
                          <select
                            aria-label="Choisir une image de la médiathèque"
                            value={selectedBlock.attributes.imageUrl ?? ''}
                            onChange={(e) =>
                              handleUpdateBlockAttr(selectedBlock.id, {
                                imageUrl: e.target.value || undefined,
                              })
                            }
                            className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-xs"
                          >
                            <option value="">Aucune image</option>
                            {mediaLibrary.map((m) => (
                              <option key={m.id} value={m.url}>
                                {m.title} ({m.category})
                              </option>
                            ))}
                          </select>
                          {selectedBlock.attributes.imageUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                handleUpdateBlockAttr(selectedBlock.id, { imageUrl: undefined })
                              }
                              className="text-xs font-medium text-rose-600 hover:underline"
                            >
                              Supprimer l’image
                            </button>
                          )}
                        </div>
                      )}

                      {/* Gestion des galeries */}
                      {selectedBlock.type === 'photo-gallery' && (
                        <div className="space-y-2 rounded-lg border border-slate-200 p-3">
                          <p className="text-xs font-semibold text-slate-800">
                            Images de la galerie
                          </p>
                          <div className="space-y-1.5">
                            {(selectedBlock.attributes.galleryImages ?? []).map((img) => (
                              <div
                                key={img.id}
                                className="flex items-center justify-between gap-2 rounded border border-slate-100 px-2 py-1 text-xs"
                              >
                                <span className="truncate">{img.caption}</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleUpdateBlockAttr(selectedBlock.id, {
                                      galleryImages: (
                                        selectedBlock.attributes.galleryImages ?? []
                                      ).filter((g) => g.id !== img.id),
                                    })
                                  }
                                  className="text-rose-600 hover:underline"
                                >
                                  Retirer
                                </button>
                              </div>
                            ))}
                          </div>
                          <select
                            aria-label="Ajouter une photo à la galerie"
                            value=""
                            onChange={(e) => {
                              const asset = mediaLibrary.find((m) => m.url === e.target.value);
                              if (!asset) return;
                              handleUpdateBlockAttr(selectedBlock.id, {
                                galleryImages: [
                                  ...(selectedBlock.attributes.galleryImages ?? []),
                                  {
                                    id: generateId('gal'),
                                    url: asset.url,
                                    caption: asset.title,
                                  },
                                ],
                              });
                            }}
                            className="w-full rounded-md border border-slate-300 px-2 py-1.5 text-xs"
                          >
                            <option value="">+ Ajouter une photo depuis Médias</option>
                            {mediaLibrary.map((m) => (
                              <option key={m.id} value={m.url}>
                                {m.title}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}

                      {/* Colonnes dynamiques (ajouter / supprimer) */}
                      {selectedBlock.type === 'columns' && (
                        <div className="space-y-2 rounded-lg border border-slate-200 p-3">
                          <div className="flex items-center justify-between">
                            <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
                              <Columns className="h-3.5 w-3.5" aria-hidden="true" />
                              Colonnes ({selectedBlock.attributes.columns?.length ?? 0}/4)
                            </p>
                            <button
                              type="button"
                              disabled={(selectedBlock.attributes.columns?.length ?? 0) >= 4}
                              onClick={() => {
                                const updated = addColumnToBlock(selectedBlock);
                                handleUpdateBlockAttr(selectedBlock.id, {
                                  columns: updated.attributes.columns,
                                });
                              }}
                              className="rounded bg-slate-900 px-2 py-1 text-[11px] font-medium text-white disabled:opacity-40"
                            >
                              + Colonne
                            </button>
                          </div>
                          {(selectedBlock.attributes.columns ?? []).map((col, idx) => (
                            <div
                              key={col.id}
                              className="space-y-1.5 rounded border border-slate-100 p-2"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-medium text-slate-500">
                                  Colonne {idx + 1}
                                </span>
                                {(selectedBlock.attributes.columns?.length ?? 0) > 1 && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const updated = removeColumnFromBlock(
                                        selectedBlock,
                                        col.id
                                      );
                                      handleUpdateBlockAttr(selectedBlock.id, {
                                        columns: updated.attributes.columns,
                                      });
                                    }}
                                    className="text-[11px] text-rose-600 hover:underline"
                                  >
                                    Supprimer
                                  </button>
                                )}
                              </div>
                              <input
                                type="text"
                                value={col.heading}
                                onChange={(e) => {
                                  const cols = (selectedBlock.attributes.columns ?? []).map((c) =>
                                    c.id === col.id ? { ...c, heading: e.target.value } : c
                                  );
                                  handleUpdateBlockAttr(selectedBlock.id, { columns: cols });
                                }}
                                className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                              />
                              <textarea
                                rows={2}
                                value={col.text}
                                onChange={(e) => {
                                  const cols = (selectedBlock.attributes.columns ?? []).map((c) =>
                                    c.id === col.id ? { ...c, text: e.target.value } : c
                                  );
                                  handleUpdateBlockAttr(selectedBlock.id, { columns: cols });
                                }}
                                className="w-full rounded border border-slate-300 px-2 py-1 text-xs"
                              />
                            </div>
                          ))}
                        </div>
                      )}

                      {canModifyBlockStructure(role, selectedBlock) && (
                        <button
                          type="button"
                          onClick={() => handleDeleteBlock(selectedBlock.id)}
                          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Supprimer ce bloc
                        </button>
                      )}
                    </div>
                  )}
                </>
              )}

              {rightTab === 'revisions' && (
                <div className="space-y-3">
                  <p className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                    <History className="h-3.5 w-3.5" aria-hidden="true" />
                    Historique des versions
                  </p>
                  {page.revisions.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Aucune version enregistrée. Cliquez sur « Enregistrer brouillon » ou
                      « Publier » pour créer un point de restauration.
                    </p>
                  ) : (
                    page.revisions.map((rev) => (
                      <div
                        key={rev.id}
                        className="rounded-lg border border-slate-200 p-3 text-xs"
                      >
                        <p className="font-semibold text-slate-900">{rev.summary}</p>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {rev.author} · {new Date(rev.timestamp).toLocaleString('fr-FR')}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleRestoreRevision(rev.id)}
                          className="mt-2 inline-flex items-center gap-1 font-medium text-emerald-700 hover:underline"
                        >
                          <RotateCcw className="h-3 w-3" aria-hidden="true" />
                          Restaurer cette version
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {rightTab === 'code' && (
                <div className="space-y-2">
                  <p className="flex items-center gap-1.5 text-xs font-medium text-slate-700">
                    <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                    Sérialisation native Gutenberg WordPress
                  </p>
                  <pre className="max-h-[420px] overflow-auto rounded-lg border border-slate-200 bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-slate-100">
                    {serializeBlocksToGutenbergMarkup(page.blocks)}
                  </pre>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
