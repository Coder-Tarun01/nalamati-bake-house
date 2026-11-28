import React, { useRef, useState } from 'react';
import { Download, Pencil, Plus, RotateCcw, Search, Trash2, Upload } from 'lucide-react';
import type { ProductItem } from '../types/bakery';
import { catalogToJson, deleteAllProducts, deleteProduct, importCatalog, resetCatalog } from './catalogStore';
import { useCatalog } from './useCatalog';
import { AdminProductForm } from './AdminProductForm';
import { useDialog } from '../components/dialogs/useDialog';

interface AdminProductsPanelProps {
  currencySymbol: string;
  onToast: (message: string) => void;
}

export const AdminProductsPanel: React.FC<AdminProductsPanelProps> = ({ currencySymbol, onToast }) => {
  const { products, categories } = useCatalog();
  const { confirm } = useDialog();
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [editing, setEditing] = useState<ProductItem | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const term = query.trim().toLowerCase();
  // Guard against a category that was renamed/deleted while the filter was selected.
  const activeCategory =
    categoryFilter !== 'all' && categories.includes(categoryFilter) ? categoryFilter : 'all';
  const filtered = products.filter((product) => {
    const matchesCategory = activeCategory === 'all' || product.category === activeCategory;
    const matchesTerm =
      term === '' ||
      product.name.toLowerCase().includes(term) ||
      product.category.toLowerCase().includes(term);
    return matchesCategory && matchesTerm;
  });

  /** Number of cakes in a given category — shown next to each filter chip. */
  const countForCategory = (category: string) =>
    products.filter((product) => product.category === category).length;

  const openNew = () => {
    setEditing(null);
    setIsFormOpen(true);
  };

  const openEdit = (product: ProductItem) => {
    setEditing(product);
    setIsFormOpen(true);
  };

  const handleDelete = async (product: ProductItem) => {
    const shouldDelete = await confirm({
      title: 'Delete this product?',
      message: `"${product.name}" will be removed from the catalogue. This cannot be undone.`,
      confirmLabel: 'Delete product',
      tone: 'danger',
    });
    if (!shouldDelete) return;
    const result = await deleteProduct(product.id);
    onToast(result.ok ? 'Product deleted.' : result.error);
  };

  const handleExport = () => {
    const blob = new Blob([catalogToJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'catalog.json';
    link.click();
    URL.revokeObjectURL(url);
    onToast('Catalogue exported as catalog.json.');
  };

  const handleImportFile = async (file: File | null) => {
    if (!file) return;
    const text = await file.text();
    const result = await importCatalog(text);
    onToast(result.ok ? 'Catalogue imported.' : result.error);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleReset = async () => {
    const shouldReset = await confirm({
      title: 'Reset the catalogue?',
      message:
        'All products and categories will be replaced with the list shipped with the site. Any changes you made will be lost.',
      confirmLabel: 'Reset catalogue',
      tone: 'warning',
    });
    if (!shouldReset) return;
    const result = await resetCatalog();
    onToast(result.ok ? 'Catalogue reset to defaults.' : result.error);
  };

  const handleDeleteAll = async () => {
    const count = products.length;
    if (count === 0) return;

    const shouldDelete = await confirm({
      title: `Delete all ${count} product${count === 1 ? '' : 's'}?`,
      message:
        'The whole catalogue will be emptied, including any products hidden by your search. Categories and delivery areas are kept. This cannot be undone.',
      confirmLabel: 'Delete all',
      tone: 'danger',
    });
    if (!shouldDelete) return;
    const result = await deleteAllProducts();
    onToast(result.ok ? 'All products deleted.' : result.error);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-serif-heading text-xl font-bold text-[#3B2118]">Products</h2>
          <p className="text-xs text-[#3B2118]/60">
            {filtered.length === products.length
              ? `${products.length} item${products.length === 1 ? '' : 's'} in the catalogue`
              : `${filtered.length} of ${products.length} items shown`}
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center justify-center gap-2 bg-[#3B2118] hover:bg-[#543125] text-white px-5 py-2.5 rounded-full font-bold text-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add product
        </button>
      </div>

      {/* Category filter — Cool Cakes / Normal Cakes (plus any category added later) */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#3B2118]/50 mr-1">
          Category:
        </span>
        <button
          type="button"
          onClick={() => setCategoryFilter('all')}
          aria-pressed={activeCategory === 'all'}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
            activeCategory === 'all'
              ? 'bg-[#3B2118] text-white border-[#3B2118]'
              : 'bg-white text-[#3B2118] border-[#EADCCB] hover:border-[#C89555]'
          }`}
        >
          All ({products.length})
        </button>
        {categories.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setCategoryFilter(category)}
            aria-pressed={activeCategory === category}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
              activeCategory === category
                ? 'bg-[#3B2118] text-white border-[#3B2118]'
                : 'bg-white text-[#3B2118] border-[#EADCCB] hover:border-[#C89555]'
            }`}
          >
            {category} ({countForCategory(category)})
          </button>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#3B2118]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products or categories..."
            className="w-full bg-white border border-[#EADCCB] rounded-full pl-10 pr-4 py-2.5 text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 bg-white border border-[#EADCCB] hover:border-[#C89555] text-[#3B2118] px-3.5 py-2.5 rounded-full text-xs font-bold transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Export
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 bg-white border border-[#EADCCB] hover:border-[#C89555] text-[#3B2118] px-3.5 py-2.5 rounded-full text-xs font-bold transition-colors"
          >
            <Upload className="w-3.5 h-3.5" /> Import
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 bg-white border border-[#EADCCB] hover:border-red-300 hover:text-red-600 text-[#3B2118] px-3.5 py-2.5 rounded-full text-xs font-bold transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
          <button
            type="button"
            onClick={handleDeleteAll}
            disabled={products.length === 0}
            className="inline-flex items-center gap-1.5 bg-white border border-[#EADCCB] hover:border-red-300 hover:text-red-600 text-[#3B2118] px-3.5 py-2.5 rounded-full text-xs font-bold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Trash2 className="w-3.5 h-3.5" /> Delete all
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(event) => handleImportFile(event.target.files?.[0] ?? null)}
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#EADCCB] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-[#FFF8EF] text-[10px] uppercase tracking-wider text-[#3B2118]/60">
              <tr>
                <th className="px-4 py-3 font-bold">Product</th>
                <th className="px-4 py-3 font-bold">Category</th>
                <th className="px-4 py-3 font-bold">Price</th>
                <th className="px-4 py-3 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EADCCB]/70">
              {filtered.map((product) => (
                <tr key={product.id} className="hover:bg-[#FFF8EF]/60">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img
                        src={product.image}
                        alt=""
                        className="w-10 h-10 rounded-lg object-cover border border-[#EADCCB] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-[#3B2118] truncate max-w-[240px]">{product.name}</p>
                        <div className="flex gap-1.5 mt-0.5">
                          {product.isBestSeller && (
                            <span className="text-[9px] font-bold uppercase tracking-wider bg-[#751F2B] text-white px-1.5 py-0.5 rounded">
                              Best seller
                            </span>
                          )}
                          {product.isEgglessAvailable && (
                            <span className="text-[9px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded">
                              Eggless
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#3B2118]/80">{product.category}</td>
                  <td className="px-4 py-3 font-semibold text-[#3B2118]">
                    {currencySymbol}
                    {product.price.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(product)}
                        className="p-2 rounded-full text-[#3B2118]/70 hover:text-[#751F2B] hover:bg-[#FFF8EF]"
                        aria-label={`Edit ${product.name}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
                        className="p-2 rounded-full text-[#3B2118]/70 hover:text-red-600 hover:bg-red-50"
                        aria-label={`Delete ${product.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length === 0 && (
          <p className="px-4 py-10 text-center text-sm text-[#3B2118]/60">
            {term !== ''
              ? `No products match “${query.trim()}”${activeCategory === 'all' ? '' : ` in ${activeCategory}`}.`
              : `No products in ${activeCategory} yet.`}
          </p>
        )}
      </div>

      {isFormOpen && (
        <AdminProductForm
          product={editing}
          categories={categories}
          currencySymbol={currencySymbol}
          onClose={() => setIsFormOpen(false)}
          onSaved={(message) => {
            setIsFormOpen(false);
            onToast(message);
          }}
        />
      )}
    </div>
  );
};
