import React from 'react';

const PRESET_IMAGES = [
  { label: 'Burger', url: '/images/products/burger-1.webp' },
  { label: 'Pizza', url: '/images/products/pizza-1.webp' },
  { label: 'Biryani', url: '/images/products/biryani-1.webp' },
  { label: 'Starter', url: '/images/products/starter-1.webp' },
  { label: 'Dessert', url: '/images/products/dessert-1.webp' },
  { label: 'Drink', url: '/images/products/drink-1.webp' },
];

export const AdminProductModal = ({ newProduct, setNewProduct, onSubmit }) => {
  return (
    <form onSubmit={onSubmit} className="space-y-3 text-slate-100">
      <div className="grid grid-cols-2 gap-2">
        <input
          required
          placeholder="Product Name"
          value={newProduct.name}
          onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs"
        />
        <select
          value={newProduct.categoryName}
          onChange={(e) => setNewProduct({ ...newProduct, categoryName: e.target.value })}
          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs"
        >
          <option value="Burgers">Burgers</option>
          <option value="Pizza">Pizza</option>
          <option value="Biryani and Rice">Biryani and Rice</option>
          <option value="Starters">Starters</option>
          <option value="Desserts">Desserts</option>
          <option value="Beverages">Beverages</option>
        </select>
      </div>

      <input
        required
        placeholder="Short Description"
        value={newProduct.description}
        onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs"
      />

      <div className="grid grid-cols-3 gap-2">
        <input
          required
          type="number"
          step="0.01"
          placeholder="Price (₹)"
          value={newProduct.price}
          onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs"
        />
        <input
          required
          type="number"
          placeholder="Stock"
          value={newProduct.stock}
          onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
          className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs"
        />
        <label className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={!!newProduct.veg}
            onChange={(e) => setNewProduct({ ...newProduct, veg: e.target.checked })}
            className="accent-emerald-500"
          />
          <span>{newProduct.veg ? 'Pure Veg' : 'Non-Veg'}</span>
        </label>
      </div>

      {/* Explicit Image URL Input + Live Preview */}
      <div className="space-y-1.5">
        <label className="block text-[11px] font-bold uppercase tracking-wider text-amber-400">
          Product Image Link (URL or /images/products/...)
        </label>
        <div className="flex items-center gap-2">
          <input
            required
            type="text"
            placeholder="https://... or /images/products/burger-1.webp"
            value={newProduct.imageUrl}
            onChange={(e) => setNewProduct({ ...newProduct, imageUrl: e.target.value })}
            className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs"
          />
          <img
            src={newProduct.imageUrl || '/images/food-placeholder.svg'}
            alt="Preview"
            onError={(e) => { e.currentTarget.src = '/images/food-placeholder.svg'; }}
            className="w-10 h-10 rounded-lg object-cover border border-slate-700 bg-slate-800 flex-shrink-0"
          />
        </div>
        <div className="flex flex-wrap gap-1.5 pt-1">
          {PRESET_IMAGES.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setNewProduct({ ...newProduct, imageUrl: p.url })}
              className="px-2 py-0.5 rounded-md bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-300 border border-slate-700"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <button
        type="submit"
        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#F91914] to-[#ff6b35] font-bold text-xs text-white shadow-lg"
      >
        Save Product
      </button>
    </form>
  );
};

export default AdminProductModal;
