import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getCategories, getProduct, updateProduct } from "../api/api";
import { CheckCircleIcon, XCircleIcon, ArrowLeftIcon } from "@heroicons/react/24/outline";

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    sku: "", 
    name: "", 
    brand: "", 
    category: "", 
    buying_price: "", 
    selling_price: "", 
    min_stock: 0, 
    image: null,
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchData = async () => {
    try {
      const [catsRes, prodRes] = await Promise.all([
        getCategories(),
        getProduct(id)
      ]);
      setCategories(catsRes.data);
      
      const p = prodRes.data;
      setForm({
        sku: p.sku || "",
        name: p.name || "",
        brand: p.brand || "",
        category: p.category || "", // Ensures this maps to the category ID
        buying_price: p.buying_price || "",
        selling_price: p.selling_price || "",
        min_stock: p.min_stock || 0,
        image: p.image || null, // This will be the URL string initially
      });
    } catch (err) {
      console.error(err);
      setStatus({ type: "error", message: "Failed to load product data." });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm({ ...form, [name]: name === "image" ? files[0] : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus({ type: "", message: "" });

    try {
      await updateProduct(id, form);
      setStatus({ type: "success", message: "Product updated successfully!" });
      // Redirect back to the product details page after a short delay
      setTimeout(() => navigate(`/products/${id}`), 1500); 
    } catch (err) {
      console.error(err);
      setStatus({ type: "error", message: "Failed to update product. Please try again." });
    } finally {
      setSaving(false);
    }
  };

  const inputClass = "w-full border border-slate-300 rounded-lg px-4 py-2 mt-1 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition";

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm border border-slate-200 p-8">
      <button 
        onClick={() => navigate(-1)} 
        className="inline-flex items-center space-x-2 text-indigo-600 hover:text-indigo-800 font-medium mb-6 transition"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        <span>Cancel Editing</span>
      </button>

      <h2 className="text-2xl font-bold text-slate-900 mb-6">Edit Product: {form.name}</h2>

      {status.message && (
        <div className={`p-4 rounded-lg mb-6 flex items-center space-x-2 ${status.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}>
          {status.type === 'success' ? <CheckCircleIcon className="h-5 w-5" /> : <XCircleIcon className="h-5 w-5" />}
          <span>{status.message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700">Name *</label>
            <input type="text" name="name" value={form.name} onChange={handleChange} required className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">SKU *</label>
            <input type="text" name="sku" value={form.sku} onChange={handleChange} required className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Brand</label>
            <input type="text" name="brand" value={form.brand} onChange={handleChange} className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Category *</label>
            <select name="category" value={form.category} onChange={handleChange} required className={inputClass}>
              <option value="">Select a category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Buying Price *</label>
            <input type="number" name="buying_price" value={form.buying_price} onChange={handleChange} required step="0.01" className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Selling Price *</label>
            <input type="number" name="selling_price" value={form.selling_price} onChange={handleChange} required step="0.01" className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Minimum Stock Warning Level</label>
            <input type="number" name="min_stock" value={form.min_stock} onChange={handleChange} min="0" className={inputClass} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Update Image</label>
            <input 
              type="file" 
              name="image" 
              accept="image/*" 
              onChange={handleChange} 
              className="w-full mt-1 text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 transition" 
            />
            {typeof form.image === 'string' && form.image && (
              <p className="text-xs text-slate-400 mt-2">Current image is kept unless you upload a new one.</p>
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <button 
            type="submit" 
            disabled={saving} 
            className="w-full md:w-auto bg-indigo-600 text-white font-medium px-8 py-3 rounded-lg hover:bg-indigo-700 transition disabled:opacity-50"
          >
            {saving ? "Saving Changes..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}