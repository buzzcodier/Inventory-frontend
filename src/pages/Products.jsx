import { useEffect, useState } from 'react';
import { getProducts, getCategories } from '../api/api';
import { Link } from 'react-router-dom';
import { 
  ExclamationTriangleIcon, 
  MagnifyingGlassIcon,
  Squares2X2Icon,
  ListBulletIcon,
  PhotoIcon,
  PlusIcon
} from '@heroicons/react/24/outline';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Control Bar State
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showLowStock, setShowLowStock] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [prodRes, catRes] = await Promise.all([
        getProducts(),
        getCategories()
      ]);
      setProducts(prodRes.data);
      setCategories(catRes.data);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  // 🔥 Smart Filtering Logic
  const filteredProducts = products.filter(p => {
    const matchesSearch = 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.sku.toLowerCase().includes(searchQuery.toLowerCase());
    
    // Check against category ID or Name depending on how your backend sends it
    const matchesCategory = selectedCategory 
      ? p.category?.toString() === selectedCategory || p.category_name === selectedCategory
      : true;
      
    const matchesLowStock = showLowStock ? p.is_low_stock : true;

    return matchesSearch && matchesCategory && matchesLowStock;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Product Inventory</h1>
        <Link 
          to="/add-product" 
          className="bg-indigo-600 flex items-center space-x-2 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition font-medium shadow-sm"
        >
          <PlusIcon className="h-5 w-5" />
          <span>New Product</span>
        </Link>
      </div>

      {/* Control Bar (Search, Filters, View Toggle) */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col lg:flex-row gap-4 justify-between items-center">
        
        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          {/* Search Input */}
          <div className="relative w-full sm:w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <MagnifyingGlassIcon className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Search by name or SKU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition text-sm"
            />
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none transition text-sm bg-white"
          >
            <option value="">All Categories</option>
            {categories.map(c => (
              <option key={c.id} value={c.id || c.name}>{c.name}</option>
            ))}
          </select>

          {/* Low Stock Toggle */}
          <button
            onClick={() => setShowLowStock(!showLowStock)}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg border text-sm font-medium transition ${
              showLowStock 
                ? 'bg-rose-50 border-rose-200 text-rose-700' 
                : 'bg-white border-slate-300 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <ExclamationTriangleIcon className="h-4 w-4" />
            <span>Low Stock</span>
          </button>
        </div>

        {/* View Mode Toggle */}
        <div className="flex p-1 bg-slate-100 rounded-lg border border-slate-200 self-end lg:self-auto">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-1.5 rounded-md transition ${viewMode === 'grid' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
            title="Grid View"
          >
            <Squares2X2Icon className="h-5 w-5" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-1.5 rounded-md transition ${viewMode === 'list' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
            title="List View"
          >
            <ListBulletIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Empty State */}
      {filteredProducts.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-12 text-center">
          <PhotoIcon className="mx-auto h-12 w-12 text-slate-300 mb-4" />
          <h3 className="text-lg font-medium text-slate-900">No products found</h3>
          <p className="text-slate-500 mt-1">Try adjusting your search or filters.</p>
        </div>
      )}

      {/* GRID VIEW */}
      {viewMode === 'grid' && filteredProducts.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map(p => (
            <div key={p.id} className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col hover:shadow-md transition overflow-hidden">
              
              {/* Product Image Area */}
              <div className="h-48 bg-slate-100 flex items-center justify-center border-b border-slate-100 relative">
                {p.image ? (
                  <img src={p.image} alt={p.name} className="object-cover w-full h-full" />
                ) : (
                  <PhotoIcon className="h-16 w-16 text-slate-300" />
                )}
                {p.is_low_stock && (
                  <div className="absolute top-3 right-3 bg-rose-500 text-white text-xs font-bold px-2 py-1 rounded shadow-sm flex items-center space-x-1">
                    <ExclamationTriangleIcon className="h-3 w-3" />
                    <span>Low Stock</span>
                  </div>
                )}
              </div>

              {/* Product Details */}
              <div className="p-5 flex flex-col flex-grow">
                <h2 className="text-lg font-bold text-slate-800 line-clamp-1 mb-1" title={p.name}>{p.name}</h2>
                <p className="text-xs font-mono text-slate-500 mb-4">{p.sku}</p>
                
                <div className="flex justify-between items-end mt-auto">
                  <div>
                    <span className="block text-xs text-slate-400 uppercase tracking-wider mb-1">Stock</span>
                    <span className={`text-xl font-bold ${p.is_low_stock ? 'text-rose-600' : 'text-slate-800'}`}>
                      {p.quantity}
                    </span>
                  </div>
                  <Link
                    to={`/products/${p.id}`}
                    className="text-sm font-medium text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-3 py-2 rounded-lg transition"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* LIST VIEW */}
      {viewMode === 'list' && filteredProducts.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-sm font-medium text-slate-500 uppercase tracking-wider">
                  <th className="p-4 w-16">Image</th>
                  <th className="p-4">Product Details</th>
                  <th className="p-4 hidden sm:table-cell">Category</th>
                  <th className="p-4">Price</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50 transition">
                    
                    {/* Thumbnail */}
                    <td className="p-4">
                      <div className="h-12 w-12 bg-slate-100 rounded-lg flex items-center justify-center overflow-hidden border border-slate-200">
                        {p.image ? (
                          <img src={p.image} alt={p.name} className="object-cover w-full h-full" />
                        ) : (
                          <PhotoIcon className="h-6 w-6 text-slate-300" />
                        )}
                      </div>
                    </td>

                    {/* Name & SKU */}
                    <td className="p-4">
                      <p className="font-bold text-slate-800">{p.name}</p>
                      <p className="text-xs font-mono text-slate-500">{p.sku}</p>
                    </td>

                    {/* Category */}
                    <td className="p-4 hidden sm:table-cell text-sm text-slate-600">
                      {p.category_name || '-'}
                    </td>

                    {/* Price */}
                    <td className="p-4 text-sm font-medium text-slate-700">
                      ${p.selling_price || '0.00'}
                    </td>

                    {/* Stock Level */}
                    <td className="p-4">
                      <span className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                        p.is_low_stock ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'
                      }`}>
                        {p.is_low_stock && <ExclamationTriangleIcon className="h-3 w-3" />}
                        <span>{p.quantity}</span>
                      </span>
                    </td>

                    {/* Action */}
                    <td className="p-4 text-right">
                      <Link
                        to={`/products/${p.id}`}
                        className="inline-flex items-center justify-center text-sm font-medium text-indigo-600 hover:text-indigo-800 hover:underline"
                      >
                        Manage &rarr;
                      </Link>
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}