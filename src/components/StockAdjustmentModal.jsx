import { useState, useEffect } from "react";
import { adjustStock } from "../api/api";
import { XMarkIcon, ArrowDownTrayIcon, ArrowUpTrayIcon } from "@heroicons/react/24/outline";

export default function StockAdjustmentModal({ product, onSaved, onCancel }) {
  const [direction, setDirection] = useState("in"); // Tracks if we are adding or removing
  
  const [form, setForm] = useState({
    movement_type: "purchase", // Matches Django model choices
    amount: "",
    note: "",
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Automatically swap the default dropdown reason when the user clicks In vs Out
  useEffect(() => {
    setForm(prev => ({
      ...prev,
      movement_type: direction === "in" ? "purchase" : "repair_use"
    }));
  }, [direction]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.amount <= 0) {
      setError("Amount must be greater than 0");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // 🔥 Automatically make the number negative if it's a "Stock Out" action
      const finalAmount = direction === "out" ? -Math.abs(form.amount) : Math.abs(form.amount);
      
      await adjustStock(product.id, finalAmount, form.movement_type, form.note);
      onSaved(); // Refresh the product details and close modal
    } catch (err) {
      console.error(err);
      setError("Failed to adjust stock. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md overflow-hidden">
        
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <h2 className="text-lg font-bold text-slate-800">
            Adjust Stock: {product.name}
          </h2>
          <button onClick={onCancel} className="text-slate-400 hover:text-slate-600 transition">
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && <p className="text-sm text-rose-600 bg-rose-50 p-3 rounded-lg border border-rose-100">{error}</p>}

          {/* Direction Toggle */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Direction</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDirection("in")}
                className={`flex items-center justify-center space-x-2 py-2 px-4 rounded-lg border font-medium transition ${
                  direction === "in" 
                    ? "bg-emerald-50 border-emerald-500 text-emerald-700" 
                    : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                }`}
              >
                <ArrowDownTrayIcon className="h-5 w-5" />
                <span>Stock In</span>
              </button>
              <button
                type="button"
                onClick={() => setDirection("out")}
                className={`flex items-center justify-center space-x-2 py-2 px-4 rounded-lg border font-medium transition ${
                  direction === "out" 
                    ? "bg-rose-50 border-rose-500 text-rose-700" 
                    : "bg-white border-slate-200 text-slate-500 hover:bg-slate-50"
                }`}
              >
                <ArrowUpTrayIcon className="h-5 w-5" />
                <span>Stock Out</span>
              </button>
            </div>
          </div>

          {/* Reason / Movement Type Dropdown */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Reason (Movement Type)</label>
            <select
              value={form.movement_type}
              onChange={(e) => setForm({ ...form, movement_type: e.target.value })}
              className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
            >
              {direction === "in" ? (
                <>
                  <option value="purchase">New Purchase (From Supplier)</option>
                  <option value="return">Customer Return</option>
                  <option value="adjustment">Manual Adjustment (Found Stock)</option>
                </>
              ) : (
                <>
                  <option value="repair_use">Used in Repair</option>
                  <option value="sale">Manual Sale</option>
                  <option value="adjustment">Manual Adjustment (Lost/Damaged)</option>
                </>
              )}
            </select>
          </div>

          <div className="flex gap-4">
            {/* Amount */}
            <div className="w-1/3">
              <label className="block text-sm font-medium text-slate-700 mb-1">Quantity *</label>
              <input
                type="number"
                min="1"
                required
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="0"
              />
            </div>

            {/* Note */}
            <div className="w-2/3">
              <label className="block text-sm font-medium text-slate-700 mb-1">Optional Note</label>
              <input
                type="text"
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                className="w-full border border-slate-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                placeholder="e.g., Damaged screen"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="pt-4 flex justify-end space-x-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-100 rounded-lg transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`text-white px-6 py-2 rounded-lg font-medium transition disabled:opacity-50 ${
                direction === 'in' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              {loading ? "Saving..." : "Confirm Adjustment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}