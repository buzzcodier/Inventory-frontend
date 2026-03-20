import { useEffect, useState } from 'react';
import { getProducts, getCategories, adjustStock } from '../api/api';
import { 
  MagnifyingGlassIcon, 
  ShoppingCartIcon, 
  PlusIcon, 
  MinusIcon, 
  TrashIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

export default function POS() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // POS State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [cart, setCart] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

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

  // --- CART LOGIC ---
  const addToCart = (product) => {
    if (product.quantity <= 0) return; // Prevent adding out-of-stock items

    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.product.id === product.id);
      
      if (existingItem) {
        // Prevent adding more than we have in stock
        if (existingItem.quantity >= product.quantity) return prevCart; 
        
        return prevCart.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });
  };

  const updateCartQuantity = (productId, delta) => {
    setCart(prevCart => {
      return prevCart.map(item => {
        if (item.product.id === productId) {
          const newQty = item.quantity + delta;
          // Ensure we don't go below 1 or above available stock
          if (newQty > 0 && newQty <= item.product.quantity) {
            return { ...item, quantity: newQty };
          }
        }
        return item;
      });
    });
  };

  const removeFromCart = (productId) => {
    setCart(prevCart => prevCart.filter(item => item.product.id !== productId));
  };

  const cartTotal = cart.reduce((total, item) => total + (item.product.selling_price * item.quantity), 0);

  // --- CHECKOUT LOGIC ---
  const handleCheckout = async () => {
    if (cart.length === 0) return;
    
    setIsProcessing(true);
    try {
      // 🔥 CRITICAL FIX: Sending -item.quantity and the 'sale' movement type
      await Promise.all(cart.map(item => 
        adjustStock(item.product.id, -item.quantity, 'sale', 'POS Checkout')
      ));
      
      setCheckoutSuccess(true);
      setCart([]);
      fetchData(); // Refresh products to show new stock levels immediately
      
      // Hide success message after 3 seconds
      setTimeout(() => setCheckoutSuccess(false), 3000);
    } catch (error) {
      console.error("Checkout failed", error);
      alert("Checkout failed. Please check the console for details.");
    } finally {
      setIsProcessing(false);
    }
  };

  // --- FILTERING ---
  const filteredProducts = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.sku.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory ? p.category?.toString() === selectedCategory || p.category_name === selectedCategory : true;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col lg:flex-row gap-6">
      
      {/* LEFT SIDE: Product Grid */}
      <div className="flex-1 flex flex-col space-y-4 h-full overflow-hidden">
        
        {/* Search & Filters */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-col sm:flex-row gap-3 flex-shrink-0">
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="absolute left-3 top-2.5 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search products or scan barcode..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full sm:w-48 border border-slate-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
          >
            <option value="">All Categories</option>
            {categories.map(c => <option key={c.id} value={c.id || c.name}>{c.name}</option>)}
          </select>
        </div>

        {/* Scrollable Products */}
        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 pb-20 lg:pb-0">
            {filteredProducts.map(p => {
              const outOfStock = p.quantity <= 0;
              return (
                <div 
                  key={p.id} 
                  onClick={() => addToCart(p)}
                  className={`bg-white rounded-xl shadow-sm border p-4 flex flex-col h-40 transition select-none ${
                    outOfStock 
                      ? 'opacity-50 border-slate-200 cursor-not-allowed' 
                      : 'border-slate-200 hover:border-indigo-500 hover:shadow-md cursor-pointer active:scale-95'
                  }`}
                >
                  <div className="flex-1">
                    <h3 className="font-bold text-slate-800 text-sm line-clamp-2">{p.name}</h3>
                    <p className="text-xs text-slate-500 mt-1">{p.sku}</p>
                  </div>
                  <div className="mt-auto flex justify-between items-end">
                    <span className="font-bold text-indigo-600">${p.selling_price}</span>
                    <span className={`text-xs font-bold px-2 py-1 rounded ${outOfStock ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-600'}`}>
                      {outOfStock ? 'Out of Stock' : `${p.quantity} left`}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: Cart / Receipt */}
      <div className="w-full lg:w-96 bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col h-full flex-shrink-0">
        
        {/* Cart Header */}
        <div className="p-4 border-b border-slate-200 bg-slate-50 rounded-t-xl flex justify-between items-center">
          <h2 className="text-lg font-bold text-slate-800 flex items-center space-x-2">
            <ShoppingCartIcon className="h-6 w-6 text-indigo-600" />
            <span>Current Sale</span>
          </h2>
          <span className="bg-indigo-100 text-indigo-800 text-xs font-bold px-2.5 py-1 rounded-full">
            {cart.length} Items
          </span>
        </div>

        {/* Cart Items (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {checkoutSuccess && (
            <div className="bg-emerald-50 text-emerald-700 p-4 rounded-lg flex items-center space-x-2 mb-4 animate-in fade-in slide-in-from-top-4">
              <CheckCircleIcon className="h-6 w-6" />
              <span className="font-bold">Payment Successful!</span>
            </div>
          )}

          {cart.length === 0 && !checkoutSuccess && (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
              <ShoppingCartIcon className="h-16 w-16 opacity-20" />
              <p>Cart is empty. Tap products to add.</p>
            </div>
          )}

          {cart.map(item => (
            <div key={item.product.id} className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex-1 pr-4">
                <h4 className="text-sm font-bold text-slate-800 line-clamp-1">{item.product.name}</h4>
                <div className="text-indigo-600 font-medium text-sm">
                  ${item.product.selling_price}
                </div>
              </div>
              
              {/* Quantity Controls */}
              <div className="flex items-center space-x-2 bg-slate-50 rounded-lg p-1 border border-slate-200">
                <button 
                  onClick={() => updateCartQuantity(item.product.id, -1)}
                  className="p-1 rounded text-slate-500 hover:bg-white hover:shadow-sm transition"
                >
                  <MinusIcon className="h-4 w-4" />
                </button>
                <span className="w-6 text-center font-bold text-sm">{item.quantity}</span>
                <button 
                  onClick={() => updateCartQuantity(item.product.id, 1)}
                  className="p-1 rounded text-slate-500 hover:bg-white hover:shadow-sm transition"
                >
                  <PlusIcon className="h-4 w-4" />
                </button>
              </div>

              {/* Remove */}
              <button 
                onClick={() => removeFromCart(item.product.id)}
                className="ml-3 p-2 text-rose-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
              >
                <TrashIcon className="h-5 w-5" />
              </button>
            </div>
          ))}
        </div>

        {/* Checkout Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 rounded-b-xl">
          <div className="flex justify-between items-center mb-4">
            <span className="text-slate-500 font-medium">Total Amount</span>
            <span className="text-2xl font-bold text-slate-900">
              ${cartTotal.toFixed(2)}
            </span>
          </div>
          <button
            onClick={handleCheckout}
            disabled={cart.length === 0 || isProcessing}
            className="w-full bg-indigo-600 text-white font-bold text-lg py-4 rounded-xl hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-md flex justify-center items-center"
          >
            {isProcessing ? (
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
            ) : (
              `Charge $${cartTotal.toFixed(2)}`
            )}
          </button>
        </div>

      </div>
    </div>
  );
}