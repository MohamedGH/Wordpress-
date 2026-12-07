import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { CategoryItem, MediaAsset, ProductItem } from '../types/localcommerce';
import { generateId } from '../utils/editorEngine';

interface CatalogProps {
  mode: 'catalog' | 'categories';
  products: ProductItem[];
  categories: CategoryItem[];
  mediaLibrary: MediaAsset[];
  onAddProduct: (item: ProductItem) => void;
  onToggleStock: (productId: string) => void;
  onDeleteProduct: (productId: string) => void;
  onAddCategory: (cat: CategoryItem) => void;
  onDeleteCategory: (catId: string) => void;
}

export const CatalogAndCategories: React.FC<CatalogProps> = ({
  mode,
  products,
  categories,
  mediaLibrary,
  onAddProduct,
  onToggleStock,
  onDeleteProduct,
  onAddCategory,
  onDeleteCategory,
}) => {
  const [prodForm, setProdForm] = useState({
    name: '',
    categoryId: categories[0]?.id ?? '',
    price: '',
    unitCost: '',
    unit: 'pièce',
    origin: '',
    description: '',
    imageUrl: mediaLibrary[0]?.url ?? '',
  });

  const [catForm, setCatForm] = useState({ name: '', description: '' });

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = parseFloat(prodForm.price);
    const costNum = parseFloat(prodForm.unitCost || '0');
    if (!prodForm.name.trim() || Number.isNaN(priceNum) || priceNum <= 0) return;

    onAddProduct({
      id: generateId('prd'),
      name: prodForm.name.trim(),
      categoryId: prodForm.categoryId || categories[0]?.id || '',
      price: Number(priceNum.toFixed(2)),
      unitCost: Number((Number.isNaN(costNum) ? 0 : costNum).toFixed(2)),
      unit: prodForm.unit.trim() || 'pièce',
      origin: prodForm.origin.trim() || 'Fabrication maison',
      description: prodForm.description.trim() || 'Disponible en boutique.',
      imageUrl: prodForm.imageUrl || undefined,
      inStock: true,
      featured: false,
    });

    setProdForm({
      name: '',
      categoryId: categories[0]?.id ?? '',
      price: '',
      unitCost: '',
      unit: 'pièce',
      origin: '',
      description: '',
      imageUrl: mediaLibrary[0]?.url ?? '',
    });
  };

  const handleCatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!catForm.name.trim()) return;
    onAddCategory({
      id: generateId('cat'),
      name: catForm.name.trim(),
      slug: catForm.name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      description: catForm.description.trim() || 'Rayon du commerce.',
    });
    setCatForm({ name: '', description: '' });
  };

  if (mode === 'categories') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">Catégories & rayons</h2>
          <p className="mt-1 text-sm text-slate-600">
            Organisez vos produits par rayon. Les blocs Gutenberg « Catégories » se mettent à jour
            automatiquement.
          </p>
        </div>

        <form
          onSubmit={handleCatSubmit}
          className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 md:grid-cols-3"
        >
          <label className="text-xs font-medium text-slate-700">
            Nom du rayon
            <input
              type="text"
              required
              value={catForm.name}
              onChange={(e) => setCatForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Ex. : Pains spéciaux"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <label className="text-xs font-medium text-slate-700">
            Description courte
            <input
              type="text"
              value={catForm.description}
              onChange={(e) => setCatForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Farines anciennes et graines"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </label>
          <div className="flex items-end">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Ajouter la catégorie
            </button>
          </div>
        </form>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id).length;
            return (
              <div
                key={cat.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5"
              >
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    {cat.name}
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">{cat.description}</p>
                  <p className="mt-3 text-xs text-slate-500 tabular-nums">
                    {count} produit(s) associé(s)
                  </p>
                </div>
                <button
                  type="button"
                  aria-label={`Supprimer la catégorie ${cat.name}`}
                  onClick={() => onDeleteCategory(cat.id)}
                  className="rounded-md p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900">Catalogue produits</h2>
        <p className="mt-1 text-sm text-slate-600">
          Les modifications de prix, disponibilité et fiches se répercutent sans ressaisie dans les
          blocs Catalogue et Grille de produits.
        </p>
      </div>

      <form
        onSubmit={handleProductSubmit}
        className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 md:grid-cols-4"
      >
        <label className="text-xs font-medium text-slate-700 md:col-span-2">
          Nom du produit
          <input
            type="text"
            required
            value={prodForm.name}
            onChange={(e) => setProdForm((p) => ({ ...p, name: e.target.value }))}
            placeholder="Ex. : Tarte aux pommes normandes"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-xs font-medium text-slate-700">
          Rayon
          <select
            value={prodForm.categoryId}
            onChange={(e) => setProdForm((p) => ({ ...p, categoryId: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-medium text-slate-700">
          Unité
          <input
            type="text"
            value={prodForm.unit}
            onChange={(e) => setProdForm((p) => ({ ...p, unit: e.target.value }))}
            placeholder="pièce, kg, lot…"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-xs font-medium text-slate-700">
          Prix de vente (€)
          <input
            type="number"
            step="0.01"
            min="0.1"
            required
            value={prodForm.price}
            onChange={(e) => setProdForm((p) => ({ ...p, price: e.target.value }))}
            placeholder="4.50"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-xs font-medium text-slate-700">
          Coût unitaire estimé (€)
          <input
            type="number"
            step="0.01"
            min="0"
            value={prodForm.unitCost}
            onChange={(e) => setProdForm((p) => ({ ...p, unitCost: e.target.value }))}
            placeholder="1.60"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-xs font-medium text-slate-700">
          Origine / provenance
          <input
            type="text"
            value={prodForm.origin}
            onChange={(e) => setProdForm((p) => ({ ...p, origin: e.target.value }))}
            placeholder="Verger local"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-xs font-medium text-slate-700">
          Image médiathèque
          <select
            value={prodForm.imageUrl}
            onChange={(e) => setProdForm((p) => ({ ...p, imageUrl: e.target.value }))}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">Sans visuel</option>
            {mediaLibrary.map((m) => (
              <option key={m.id} value={m.url}>
                {m.title}
              </option>
            ))}
          </select>
        </label>
        <div className="flex items-end md:col-span-4">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Ajouter au catalogue
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-600">
            <tr>
              <th className="px-5 py-3">Produit</th>
              <th className="px-5 py-3">Rayon</th>
              <th className="px-5 py-3 text-right">Prix TTC</th>
              <th className="px-5 py-3 text-right">Coût unitaire</th>
              <th className="px-5 py-3">Disponibilité</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map((prod) => {
              const cat = categories.find((c) => c.id === prod.categoryId);
              return (
                <tr key={prod.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3">
                    <p className="font-semibold text-slate-900">{prod.name}</p>
                    <p className="text-xs text-slate-500">{prod.origin}</p>
                  </td>
                  <td className="px-5 py-3 text-xs text-slate-600">{cat?.name ?? '—'}</td>
                  <td className="px-5 py-3 text-right font-mono-tabular font-semibold text-slate-900">
                    {prod.price.toFixed(2)} € / {prod.unit}
                  </td>
                  <td className="px-5 py-3 text-right font-mono-tabular text-xs text-slate-600">
                    {prod.unitCost.toFixed(2)} €
                  </td>
                  <td className="px-5 py-3">
                    <button
                      type="button"
                      onClick={() => onToggleStock(prod.id)}
                      className={`text-xs font-medium hover:underline ${
                        prod.inStock ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {prod.inStock ? 'Disponible' : 'Rupture'}
                    </button>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      aria-label={`Supprimer ${prod.name}`}
                      onClick={() => onDeleteProduct(prod.id)}
                      className="rounded-md p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
