import { useState, useEffect } from "react";
import { getCategories, createProduct } from "../api/api";
import { CheckCircleIcon, XCircleIcon, SparklesIcon } from "@heroicons/react/24/outline";

export default function AddProduct() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    sku: "", name: "", brand: "", category: "", buying_price: "", selling_price: "", min_stock: 5, image: null,
  });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  useEffect(() => {
    getCategories().then(res => setCategories(res.data)).catch(console.error);
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm({ ...form, [name]: name === "image" ? files[0] : value });
  };

  // 🔥 Smart SKU Generator
  const generateSKU = () => {
    // 1. Get a 3-letter prefix from the Category (or "ITM" if none selected)
    const selectedCat = categories.find(c => c.id.toString() === form.category.toString());
    const catPrefix = selectedCat && selectedCat.name 
      ? selectedCat.name.substring(0, 3).toUpperCase() 
      : "ITM";

    // 2. Get a 3-letter prefix from the Product Name (or "PRD" if empty)
    const namePrefix = form.name 
      ? form.name.substring(0, 3).toUpperCase() 
      : "PRD";

    // 3. Generate a random 4-character alphanumeric string
    const randomStr = Math.random().toString(36).substring(2, 6).toUpperCase();

    // 4. Combine them
    setForm({ ...form, sku: `${catPrefix}-${namePrefix}-${randomStr}` });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ type: "", message: "" });

    try {
      await createProduct(form);
      setStatus({ type: "success", message: "Product added successfully!" });
      setForm({ sku: "", name: "", brand: "", category: "", buying_price: "", selling_price: "", min_stock: 5, image: null });
    } catch (err) {
      console.error(err);
      setStatus({ type: "error", message: "Failed to add product. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const inputClass = "w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition";

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-slate-200 p-8">
      <h2 className="text-2xl font-bold text-slate-900 mb-6">Add New Product</h2>

      {status.message && (
        <div className={`p-4 rounded-lg mb-6 flex items-center space-x-2 ${status.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
          {status.type === 'success' ? <CheckCircleIcon className="h-5 w-5" /> : <XCircleIcon className="h-5 w-5" />}
          <span>{status.message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Name *</label>
            <input type="text" name="name" value={form.name} onChange={handleChange} required className={inputClass} />
          </div>
          
          {/* 🔥 Updated SKU Field with Auto-Generate Button */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">SKU *</label>
            <div className="flex space-x-2">
              <input 
                type="text" 
                name="sku" 
                value={form.sku} 
                onChange={handleChange} 
                required 
                className={inputClass} 
                placeholder="e.g. ELE-MAC-8F2A"
              />
              <button
                type="button"
                onClick={generateSKU}
                title="Auto-generate SKU"
                className="flex items-center justify-center bg-slate-100 border border-slate-300 text-indigo-600 px-3 rounded-lg hover:bg-slate-200 hover:text-indigo-700 transition"
              >
                <SparklesIcon className="h-6 w-6" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Brand</label>
            <input type="text" name="brand" value={form.brand} onChange={handleChange} className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Category *</label>
            <select name="category" value={form.category} onChange={handleChange} required className={inputClass}>
              <option value="">Select a category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Buying Price *</label>
            <input type="number" name="buying_price" value={form.buying_price} onChange={handleChange} required step="0.01" className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Selling Price *</label>
            <input type="number" name="selling_price" value={form.selling_price} onChange={handleChange} required step="0.01" className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Minimum Stock Warning Level</label>
            <input type="number" name="min_stock" value={form.min_stock} onChange={handleChange} min="0" className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Product Image</label>
            <input type="file" name="image" accept="image/*" onChange={handleChange} className="w-full mt-1 text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 transition" />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <button type="submit" disabled={loading} className="w-full md:w-auto bg-indigo-600 text-white font-medium px-8 py-3 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50">
            {loading ? "Adding Product..." : "Save Product"}
          </button>
        </div>
      </form>
    </div>
  );
}