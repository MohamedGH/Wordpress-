import React, { useState } from 'react';
import { FileEdit, Globe, Plus, Search, Trash2 } from 'lucide-react';
import { SitePage } from '../types/localcommerce';
import { generateId } from '../utils/editorEngine';

interface PagesManagerProps {
  pages: SitePage[];
  onOpenEditor: (pageId: string) => void;
  onCreatePage: (newPage: SitePage) => void;
  onDeletePage: (pageId: string) => void;
  onTogglePublish: (pageId: string) => void;
}

export const PagesManager: React.FC<PagesManagerProps> = ({
  pages,
  onOpenEditor,
  onCreatePage,
  onDeletePage,
  onTogglePublish,
}) => {
  const [query, setQuery] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = pages.filter(
    (p) =>
      p.title.toLowerCase().includes(query.toLowerCase()) ||
      p.slug.toLowerCase().includes(query.toLowerCase())
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const slug = newTitle
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const created: SitePage = {
      id: generateId('page'),
      title: newTitle.trim(),
      slug: slug || 'nouvelle-page',
      status: 'draft',
      updatedAt: new Date().toISOString(),
      blocks: [
        {
          id: generateId('blk'),
          type: 'business-presentation',
          label: 'Présentation du commerce',
          lockMode: 'contentOnly',
          attributes: {
            title: newTitle.trim(),
            body: 'Rédigez le contenu de votre nouvelle page directement dans l’éditeur visuel.',
          },
        },
      ],
      revisions: [],
    };
    onCreatePage(created);
    setNewTitle('');
    setShowCreateForm(false);
    onOpenEditor(created.id);
  };

  const pageToDelete = pages.find((p) => p.id === confirmDeleteId);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">Pages du site</h2>
          <p className="mt-1 text-sm text-slate-600">
            Modifiez vos pages visuellement avec l’éditeur natif Gutenberg sans connaissance technique.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateForm((v) => !v)}
          className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Nouvelle page
        </button>
      </div>

      {showCreateForm && (
        <form
          onSubmit={handleCreate}
          className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-5"
        >
          <label className="flex-1 text-xs font-medium text-slate-700">
            Titre de la nouvelle page
            <input
              type="text"
              required
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Ex. : Commandes de Noël, Nos engagements…"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Créer et éditer
          </button>
          <button
            type="button"
            onClick={() => setShowCreateForm(false)}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            Annuler
          </button>
        </form>
      )}

      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-3">
          <div className="relative max-w-xs flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Rechercher une page"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher une page…"
              className="w-full rounded-lg border border-slate-200 py-1.5 pl-9 pr-3 text-sm focus:border-emerald-700 focus:outline-none"
            />
          </div>
          <span className="text-xs text-slate-500 tabular-nums">
            {filtered.length} page(s)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
              <tr>
                <th className="px-5 py-3">Page</th>
                <th className="px-5 py-3">Statut</th>
                <th className="px-5 py-3">Blocs</th>
                <th className="px-5 py-3">Dernière mise à jour</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-900">{p.title}</p>
                    <p className="text-xs text-slate-500">/{p.slug}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs font-medium">
                    <span
                      className={
                        p.status === 'published' ? 'text-emerald-700' : 'text-amber-700'
                      }
                    >
                      {p.status === 'published' ? 'Publiée' : 'Brouillon'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-mono-tabular text-xs text-slate-600">
                    {p.blocks.length}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500 tabular-nums">
                    {new Date(p.updatedAt).toLocaleDateString('fr-FR')}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenEditor(p.id)}
                        className="inline-flex items-center gap-1 rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
                      >
                        <FileEdit className="h-3.5 w-3.5" aria-hidden="true" />
                        Modifier
                      </button>
                      <button
                        type="button"
                        onClick={() => onTogglePublish(p.id)}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Globe className="h-3.5 w-3.5" aria-hidden="true" />
                        {p.status === 'published' ? 'Dépublier' : 'Publier'}
                      </button>
                      <button
                        type="button"
                        aria-label={`Supprimer la page ${p.title}`}
                        onClick={() => setConfirmDeleteId(p.id)}
                        className="rounded-md border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-500">
                    Aucune page ne correspond à votre recherche.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmation de suppression native accessible */}
      {pageToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-page-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <h3 id="delete-page-title" className="font-display text-lg font-bold text-slate-900">
              Confirmer la suppression
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Voulez-vous vraiment supprimer la page « {pageToDelete.title} » ? Cette action est
              irréversible.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeletePage(pageToDelete.id);
                  setConfirmDeleteId(null);
                }}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Supprimer définitivement
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
