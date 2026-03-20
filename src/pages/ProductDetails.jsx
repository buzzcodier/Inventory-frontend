import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getProduct, getStockHistory, deleteProduct } from '../api/api';
import { 
  ArrowLeftIcon, 
  CubeIcon, 
  AdjustmentsHorizontalIcon, 
  PencilSquareIcon,
  TrashIcon 
} from '@heroicons/react/24/outline';
import StockAdjustmentModal from '../components/StockAdjustmentModal';
import DeleteConfirmModal from '../components/DeleteConfirmModal'; // <-- Import the new modal

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [product, setProduct] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Modals state
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false); // Tracks the delete loading state

  useEffect(() => {
    fetchProductDetails();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchProductDetails = async () => {
    try {
      setLoading(true);
      const [resProduct, resHistory] = await Promise.all([
        getProduct(id),
        getStockHistory(id)
      ]);
      setProduct(resProduct.data);
      setHistory(resHistory.data);
    } catch (error) {
      console.error("Error fetching details", error);
    } finally {
      setLoading(false);
    }
  };

  // 🔥 The new, fancy delete execution function
  const executeDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteProduct(id);
      navigate('/products'); // Redirect back to list on success
    } catch (error) {
      console.error("Failed to delete product", error);
      alert("Failed to delete the product. It might be tied to existing records.");
      setIsDeleting(false);
      setIsDeleteModalOpen(false); // Close modal if it fails
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }
  
  if (!product) return <p className="text-center py-10 text-rose-500">Product not found</p>;

  return (
    <div className="max-w-6xl mx-auto space-y-6 relative">
      <Link to="/products" className="inline-flex items-center space-x-2 text-indigo-600 hover:text-indigo-800 font-medium">
        <ArrowLeftIcon className="h-4 w-4" />
        <span>Back to Products</span>
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Product Info Card */}
        <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-fit">
          <div className="flex items-center justify-center w-full h-48 bg-slate-100 rounded-lg mb-6 overflow-hidden">
            {product.image ? (
              <img src={product.image} alt={product.name} className="object-cover w-full h-full" />
            ) : (
              <CubeIcon className="h-20 w-20 text-slate-300" />
            )}
          </div>
          
          {/* Header with Edit & Delete Buttons */}
          <div className="flex justify-between items-start mb-4">
            <h2 className="text-2xl font-bold text-slate-900 pr-2">{product.name}</h2>
            <div className="flex space-x-2 flex-shrink-0">
              <Link 
                to={`/edit-product/${product.id}`}
                className="flex items-center justify-center text-indigo-600 hover:text-indigo-800 bg-indigo-50 p-2 rounded-lg transition"
                title="Edit Product"
              >
                <PencilSquareIcon className="h-5 w-5" />
              </Link>
              {/* This button now just OPENS the modal instead of running window.confirm */}
              <button 
                onClick={() => setIsDeleteModalOpen(true)}
                className="flex items-center justify-center text-rose-600 hover:text-rose-800 bg-rose-50 p-2 rounded-lg transition"
                title="Delete Product"
              >
                <TrashIcon className="h-5 w-5" />
              </button>
            </div>
          </div>
          
          <div className="space-y-3 text-sm mb-6">
            <DetailRow label="SKU" value={product.sku} />
            <DetailRow label="Brand" value={product.brand || 'N/A'} />
            <DetailRow label="Category" value={product.category_name} />
            <DetailRow label="Min Stock" value={product.min_stock} />
            <DetailRow label="Buying Price" value={`$${product.buying_price}`} />
            <DetailRow label="Selling Price" value={`$${product.selling_price}`} />
          </div>

          {/* Current Stock & Adjust Button Area */}
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
            <div className="flex justify-between items-center mb-4">
              <span className="text-slate-500 font-medium">Current Quantity</span>
              <span className={`text-3xl font-bold ${product.is_low_stock ? 'text-rose-600' : 'text-slate-900'}`}>
                {product.quantity}
              </span>
            </div>
            
            <button 
              onClick={() => setIsStockModalOpen(true)}
              className="w-full flex items-center justify-center space-x-2 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition font-medium"
            >
              <AdjustmentsHorizontalIcon className="h-5 w-5" />
              <span>Adjust Stock</span>
            </button>

            {product.is_low_stock && (
              <p className="text-rose-600 text-sm font-semibold mt-3 text-center bg-rose-100 py-1.5 rounded">
                Warning: Low Stock!
              </p>
            )}
          </div>
        </div>

        {/* Stock History Table */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
            <h3 className="text-lg font-semibold text-slate-800">Stock Movement History</h3>
          </div>
          <div className="overflow-x-auto">
            {history.length === 0 ? (
              <p className="p-6 text-slate-500 text-center">No stock movements recorded yet.</p>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500 uppercase tracking-wider">
                    <th className="p-4">Date</th>
                    <th className="p-4">Type</th>
                    <th className="p-4">Quantity</th>
                    <th className="p-4">Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {history.map(h => (
                    <tr key={h.id} className="hover:bg-slate-50 transition">
                      <td className="p-4 text-sm text-slate-600">{new Date(h.created_at).toLocaleString()}</td>
                      <td className="p-4 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${
                          h.movement_type === 'in' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                        }`}>
                          {h.movement_type}
                        </span>
                      </td>
                      <td className="p-4 text-sm font-medium text-slate-700">{h.quantity}</td>
                      <td className="p-4 text-sm text-slate-500">{h.note || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {/* Mount the Stock modal when open */}
      {isStockModalOpen && (
        <StockAdjustmentModal 
          product={product}
          onSaved={() => {
            setIsStockModalOpen(false);
            fetchProductDetails(); 
          }}
          onCancel={() => setIsStockModalOpen(false)}
        />
      )}

      {/* Mount our new Fancy Delete modal when open */}
      <DeleteConfirmModal 
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={executeDelete}
        itemName={product.name}
        isDeleting={isDeleting}
      />
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div className="flex justify-between border-b border-slate-50 pb-2">
      <span className="text-slate-500">{label}</span>
      <span className="font-medium text-slate-800">{value}</span>
    </div>
  );
}