import React, { useState } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import { addCategory, deleteCategory, renameCategory } from './catalogStore';
import { useCatalog } from './useCatalog';
import { ExportImportButtons } from './ExportImportButtons';
import { downloadJson, listFrom, readJsonFile } from './importExport';
import { useDialog } from '../components/dialogs/useDialog';

interface AdminCategoriesPanelProps {
  onToast: (message: string) => void;
}

const inlineInput =
  'flex-1 bg-[#FFF8EF]/60 border border-[#EADCCB] rounded-xl px-3 py-2 text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555]';

export const AdminCategoriesPanel: React.FC<AdminCategoriesPanelProps> = ({ onToast }) => {
  const { categories, products } = useCatalog();
  const { confirm } = useDialog();
  const [newName, setNewName] = useState('');
  const [editingName, setEditingName] = useState<string | null>(null);
  const [draft, setDraft] = useState('');

  const countFor = (name: string) => products.filter((product) => product.category === name).length;

  const handleAdd = async (event: React.FormEvent) => {
    event.preventDefault();
    const result = await addCategory(newName);
    onToast(result.ok ? 'Category added.' : result.error);
    if (result.ok) setNewName('');
  };

  const startEdit = (name: string) => {
    setEditingName(name);
    setDraft(name);
  };

  const cancelEdit = () => {
    setEditingName(null);
    setDraft('');
  };

  const saveEdit = async () => {
    if (!editingName) return;
    const result = await renameCategory(editingName, draft);
    onToast(result.ok ? 'Category renamed (cakes updated).' : result.error);
    if (result.ok) cancelEdit();
  };

  const handleDelete = async (name: string) => {
    const shouldDelete = await confirm({
      title: 'Delete this category?',
      message: `"${name}" will be removed from the catalogue. Categories that still have cakes cannot be deleted.`,
      confirmLabel: 'Delete category',
      tone: 'danger',
    });
    if (!shouldDelete) return;
    const result = await deleteCategory(name);
    onToast(result.ok ? 'Category deleted.' : result.error);
  };

  const handleExport = () => {
    downloadJson('categories.json', { categories });
    onToast('Categories exported as categories.json.');
  };

  const handleImport = async (file: File) => {
    try {
      const list = listFrom(await readJsonFile(file), 'categories');
      if (!list) {
        onToast('That file has no "categories" array.');
        return;
      }

      const existing = new Set(categories.map((name) => name.toLowerCase()));
      const names = [...new Set(list.map((value) => String(value).trim()).filter(Boolean))].filter(
        (name) => !existing.has(name.toLowerCase())
      );

      if (names.length === 0) {
        onToast('Every category in that file already exists.');
        return;
      }

      let added = 0;
      let failed = 0;
      for (const name of names) {
        const result = await addCategory(name);
        if (result.ok) added += 1;
        else failed += 1;
      }

      onToast(
        `Imported ${added} categor${added === 1 ? 'y' : 'ies'}${failed > 0 ? `, ${failed} skipped` : ''}.`
      );
    } catch (error) {
      onToast(error instanceof Error ? error.message : 'Could not import that file.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <h2 className="font-serif-heading text-xl font-bold text-[#3B2118]">Categories</h2>
          <p className="text-xs text-[#3B2118]/60">
            {categories.length} categor{categories.length === 1 ? 'y' : 'ies'} · renaming a category also
            updates its cakes
          </p>
        </div>
        <ExportImportButtons onExport={handleExport} onImport={handleImport} />
      </div>

      <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2">
        <input
          value={newName}
          onChange={(event) => setNewName(event.target.value)}
          placeholder="New category name, e.g. Cool Cakes"
          className="flex-1 bg-white border border-[#EADCCB] rounded-full px-4 py-2.5 text-sm text-[#3B2118] focus:outline-none focus:border-[#C89555]"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 bg-[#3B2118] hover:bg-[#543125] text-white px-5 py-2.5 rounded-full font-bold text-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add category
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-[#EADCCB] overflow-hidden">
        <ul className="divide-y divide-[#EADCCB]/70">
          {categories.map((category) => {
            const isEditing = editingName === category;
            const used = countFor(category);

            return (
              <li
                key={category}
                className="flex flex-col sm:flex-row sm:items-center gap-2 px-4 py-3"
              >
                {isEditing ? (
                  <div className="flex-1 flex items-center gap-2">
                    <input
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      className={inlineInput}
                      autoFocus
                    />
                    <button
                      type="button"
                      onClick={saveEdit}
                      className="p-2 rounded-full text-emerald-700 hover:bg-emerald-50"
                      aria-label="Save category name"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={cancelEdit}
                      className="p-2 rounded-full text-[#3B2118]/60 hover:bg-[#FFF8EF]"
                      aria-label="Cancel rename"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-[#3B2118] truncate">{category}</p>
                      <p className="text-[11px] text-[#3B2118]/55">
                        {used} cake{used === 1 ? '' : 's'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEdit(category)}
                        className="p-2 rounded-full text-[#3B2118]/70 hover:text-[#751F2B] hover:bg-[#FFF8EF]"
                        aria-label={`Rename ${category}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(category)}
                        className="p-2 rounded-full text-[#3B2118]/70 hover:text-red-600 hover:bg-red-50 disabled:opacity-30"
                        aria-label={`Delete ${category}`}
                        disabled={used > 0}
                        title={used > 0 ? 'Move or delete the cakes first' : 'Delete category'}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>

        {categories.length === 0 && (
          <p className="px-4 py-10 text-center text-sm text-[#3B2118]/60">
            No categories yet — add your first one above.
          </p>
        )}
      </div>
    </div>
  );
};
