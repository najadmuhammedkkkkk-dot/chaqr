import React, { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, X, Search } from 'lucide-react';
import { MENU_CATEGORIES } from '../../data/menuData';
import {
  AvailabilityStatus,
  Category,
  IllustrationKey,
  MenuItem,
  StockMap,
} from '../../types';

interface OwnerProductsTabProps {
  items: MenuItem[];
  stockMap: StockMap;
  onAddProduct: (
    product: Omit<MenuItem, 'id' | 'status'>,
    initialStock: number
  ) => void;
  onUpdateProduct: (
    itemId: string,
    updates: Partial<MenuItem>,
    nextStock?: number
  ) => void;
  onRemoveProduct: (itemId: string) => void;
}

const CATEGORY_DEFAULT_ILLUSTRATION: Record<Category, IllustrationKey> = {
  'Tea & Hot Drinks': 'milk-tea',
  Snacks: 'vada',
  'Quick Bites': 'sandwich',
  'Cold Drinks': 'lime-drink',
  Desserts: 'cake-slice',
};

export const OwnerProductsTab: React.FC<OwnerProductsTabProps> = ({
  items,
  stockMap,
  onAddProduct,
  onUpdateProduct,
  onRemoveProduct,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'All' | Category>('All');
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('Tea & Hot Drinks');
  const [price, setPrice] = useState('20');
  const [description, setDescription] = useState('');
  const [prepTime, setPrepTime] = useState('4 mins');
  const [availability, setAvailability] = useState<AvailabilityStatus>('Available');

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const okCat = categoryFilter === 'All' || item.category === categoryFilter;
      const okQ =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return okCat && okQ;
    });
  }, [items, categoryFilter, search]);

  const openAddModal = () => {
    setEditingItem(null);
    setName('');
    setCategory('Tea & Hot Drinks');
    setPrice('20');
    setDescription('');
    setPrepTime('4 mins');
    setAvailability('Available');
    setIsModalOpen(true);
  };

  const openEditModal = (item: MenuItem) => {
    setEditingItem(item);
    setName(item.name);
    setCategory(item.category);
    setPrice(String(item.price));
    setDescription(item.description);
    setPrepTime(item.prepTime);
    setAvailability(item.status);
    setIsModalOpen(true);
  };

  const stockForAvailability = (status: AvailabilityStatus, currentQty?: number) => {
    if (status === 'Sold Out') return 0;
    if (status === 'Low Stock') return 4;
    return currentQty && currentQty > 5 ? currentQty : 24;
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    const numericPrice = Math.max(1, parseInt(price, 10) || 15);
    const cleanDesc =
      description.trim() || `Freshly prepared ${cleanName} served at ChaQR.`;

    if (!cleanName) return;

    if (editingItem) {
      const currentQty = stockMap[editingItem.id];
      const nextStock =
        editingItem.status === availability
          ? undefined
          : stockForAvailability(availability, currentQty);

      onUpdateProduct(
        editingItem.id,
        {
          name: cleanName,
          category,
          price: numericPrice,
          description: cleanDesc,
          longDescription: cleanDesc,
          prepTime: prepTime.trim() || '4 mins',
        },
        nextStock
      );
    } else {
      onAddProduct(
        {
          name: cleanName,
          category,
          price: numericPrice,
          description: cleanDesc,
          longDescription: cleanDesc,
          prepTime: prepTime.trim() || '4 mins',
          illustration: CATEGORY_DEFAULT_ILLUSTRATION[category],
          options: ['Regular'],
        },
        stockForAvailability(availability)
      );
    }
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-semibold text-[#3B2418]">
            Products &amp; Prices
          </h2>
          <p className="text-xs text-[#6B4226]/85">
            Add menu items, edit prices, update availability, or remove products.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2 rounded-xl bg-[#3B2418] text-[#FAF4E8] text-xs font-semibold hover:bg-[#6B4226] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Add New Product</span>
        </button>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {MENU_CATEGORIES.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#6F8F45] text-white'
                    : 'bg-white text-[#3B2418] border border-[#3B2418]/12 hover:border-[#6F8F45]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-64">
          <Search
            className="w-4 h-4 text-[#6B4226]/70 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            aria-label="Search products"
            className="w-full min-h-[38px] pl-9 pr-8 py-1.5 rounded-xl bg-white border border-[#3B2418]/15 text-xs text-[#222222] placeholder:text-[#6B4226]/55 focus:outline-none focus:border-[#6F8F45]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear product search"
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#6B4226] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#3B2418]/10 p-10 text-center space-y-2.5">
          <p className="font-display text-lg font-semibold text-[#3B2418]">
            No matching products found
          </p>
          <p className="text-xs text-[#6B4226]/80">
            Clear your search or switch back to All categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategoryFilter('All');
            }}
            className="min-h-[38px] px-4 py-1.5 rounded-xl bg-[#3B2418] text-[#FAF4E8] text-xs font-semibold hover:bg-[#6B4226] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#3B2418]/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="bg-[#FAF4E8] border-b border-[#3B2418]/10 text-xs text-[#6B4226]">
                  <th className="py-3 px-4 font-semibold">Product</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Price</th>
                  <th className="py-3 px-4 font-semibold">Availability</th>
                  <th className="py-3 px-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#3B2418]/8">
                {filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-[#FAF4E8]/40">
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#222222]">{item.name}</p>
                      <p className="text-xs text-[#6B4226]/80 line-clamp-1 max-w-xs">
                        {item.description}
                      </p>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#6B4226] whitespace-nowrap">
                      {item.category}
                    </td>
                    <td className="py-3 px-4 font-bold text-[#3B2418] tabular-nums whitespace-nowrap">
                      ₹{item.price}
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <select
                        aria-label={`Availability for ${item.name}`}
                        value={item.status}
                        onChange={(e) => {
                          const nextStatus = e.target.value as AvailabilityStatus;
                          onUpdateProduct(
                            item.id,
                            {},
                            stockForAvailability(nextStatus, stockMap[item.id])
                          );
                        }}
                        className={`min-h-[34px] px-2.5 py-1 rounded-lg border text-xs font-semibold cursor-pointer focus:outline-none ${
                          item.status === 'Available'
                            ? 'bg-[#6F8F45]/10 border-[#6F8F45]/30 text-[#6F8F45]'
                            : item.status === 'Low Stock'
                              ? 'bg-[#FEF3C7]/60 border-[#B45309]/30 text-[#B45309]'
                              : 'bg-[#F3F4F6] border-[#6B7280]/30 text-[#6B7280]'
                        }`}
                      >
                        <option value="Available">Available</option>
                        <option value="Low Stock">Low Stock</option>
                        <option value="Sold Out">Sold Out</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="inline-flex items-center gap-1 min-h-[34px] px-2.5 py-1 rounded-lg bg-[#FAF4E8] text-xs font-semibold text-[#3B2418] hover:bg-[#F5E9D0] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </button>

                        {confirmRemoveId === item.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              onRemoveProduct(item.id);
                              setConfirmRemoveId(null);
                            }}
                            className="min-h-[34px] px-2.5 py-1 rounded-lg bg-[#B91C1C] text-white text-xs font-semibold hover:bg-[#991B1B] cursor-pointer"
                          >
                            Confirm
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveId(item.id)}
                            aria-label={`Remove ${item.name}`}
                            className="min-h-[34px] min-w-[34px] inline-flex items-center justify-center rounded-lg text-[#6B4226] hover:bg-[#FEF2F2] hover:text-[#B91C1C] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#222222]/55 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-form-title"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl border border-[#3B2418]/10 shadow-xl p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3
                id="product-form-title"
                className="font-display text-xl font-semibold text-[#3B2418]"
              >
                {editingItem ? 'Edit Product' : 'Add New Product'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Close modal"
                className="min-w-[38px] min-h-[38px] rounded-full flex items-center justify-center text-[#3B2418] hover:bg-[#F5E9D0] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#3B2418]">
                  Product Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Masala Chai"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAF4E8]/70 border border-[#3B2418]/15 text-sm focus:outline-none focus:border-[#6F8F45]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#3B2418]">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as Category)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FAF4E8]/70 border border-[#3B2418]/15 text-sm focus:outline-none focus:border-[#6F8F45]"
                  >
                    <option value="Tea & Hot Drinks">Tea &amp; Hot Drinks</option>
                    <option value="Snacks">Snacks</option>
                    <option value="Quick Bites">Quick Bites</option>
                    <option value="Cold Drinks">Cold Drinks</option>
                    <option value="Desserts">Desserts</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#3B2418]">
                    Price (₹)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={2000}
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAF4E8]/70 border border-[#3B2418]/15 text-sm tabular-nums focus:outline-none focus:border-[#6F8F45]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#3B2418]">
                    Availability
                  </label>
                  <select
                    value={availability}
                    onChange={(e) =>
                      setAvailability(e.target.value as AvailabilityStatus)
                    }
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#FAF4E8]/70 border border-[#3B2418]/15 text-sm focus:outline-none focus:border-[#6F8F45]"
                  >
                    <option value="Available">Available</option>
                    <option value="Low Stock">Low Stock</option>
                    <option value="Sold Out">Sold Out</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-[#3B2418]">
                    Prep Time
                  </label>
                  <input
                    type="text"
                    value={prepTime}
                    onChange={(e) => setPrepTime(e.target.value)}
                    placeholder="4 mins"
                    className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#FAF4E8]/70 border border-[#3B2418]/15 text-sm focus:outline-none focus:border-[#6F8F45]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#3B2418]">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief menu description..."
                  className="w-full px-3.5 py-2 rounded-xl bg-[#FAF4E8]/70 border border-[#3B2418]/15 text-sm focus:outline-none focus:border-[#6F8F45]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="min-h-[42px] px-4 py-2 rounded-xl border border-[#3B2418]/20 text-xs font-semibold text-[#3B2418] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 py-2 rounded-xl bg-[#3B2418] text-[#FAF4E8] text-xs font-semibold hover:bg-[#6B4226] cursor-pointer"
                >
                  {editingItem ? 'Save Changes' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
