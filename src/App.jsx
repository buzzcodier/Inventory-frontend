import { BrowserRouter as Router, Routes, Route, NavLink, Navigate, useNavigate } from "react-router-dom";
import { 
  HomeIcon, 
  CubeIcon, 
  PlusCircleIcon, 
  TagIcon,
  ArchiveBoxIcon,
  CalculatorIcon,
  ArrowRightOnRectangleIcon
} from "@heroicons/react/24/outline";

import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products"; 
import AddProduct from "./pages/AddProduct";
import ProductDetails from "./pages/ProductDetails"; 
import Categories from "./pages/Categories"; 
import EditProduct from "./pages/EditProduct";
import POS from "./pages/POS";
import Login from "./pages/Login"; // <-- Import Login

// 🔥 The Bouncer: Checks for a token before letting you in
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('access_token');
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

// Extracted Navigation into a component so we can use the `useNavigate` hook for logout
const AuthenticatedLayout = ({ children }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    navigate('/login');
  };

  const navLinkClass = ({ isActive }) =>
    `flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
      isActive ? "bg-indigo-600 text-white shadow-sm" : "text-slate-300 hover:bg-slate-700 hover:text-white"
    }`;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <nav className="bg-slate-900 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            
            <div className="flex items-center space-x-2">
              <ArchiveBoxIcon className="h-8 w-8 text-indigo-400" />
              <span className="text-white font-bold text-xl tracking-wide hidden sm:block">InventoryPro</span>
            </div>

            <div className="flex items-center space-x-1 md:space-x-4 overflow-x-auto">
              <NavLink to="/pos" className={navLinkClass}>
                <CalculatorIcon className="h-5 w-5" />
                <span className="hidden lg:inline">POS</span>
              </NavLink>
              <NavLink to="/" className={navLinkClass}>
                <HomeIcon className="h-5 w-5" />
                <span className="hidden lg:inline">Dashboard</span>
              </NavLink>
              <NavLink to="/products" className={navLinkClass}>
                <CubeIcon className="h-5 w-5" />
                <span className="hidden lg:inline">Products</span>
              </NavLink>
              <NavLink to="/add-product" className={navLinkClass}>
                <PlusCircleIcon className="h-5 w-5" />
                <span className="hidden lg:inline">Add</span>
              </NavLink>
              <NavLink to="/categories" className={navLinkClass}>
                <TagIcon className="h-5 w-5" />
                <span className="hidden lg:inline">Categories</span>
              </NavLink>
              
              {/* Logout Button */}
              <button 
                onClick={handleLogout}
                className="flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium text-rose-400 hover:bg-rose-900/30 hover:text-rose-300 transition-colors ml-4"
              >
                <ArrowRightOnRectangleIcon className="h-5 w-5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
};

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Public Route */}
        <Route path="/login" element={<Login />} />

        {/* Protected Routes wrapped in our Layout */}
        <Route path="/*" element={
          <ProtectedRoute>
            <AuthenticatedLayout>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/pos" element={<POS />} />
                <Route path="/products" element={<Products />} />
                <Route path="/add-product" element={<AddProduct />} />
                <Route path="/products/:id" element={<ProductDetails />} />
                <Route path="/categories" element={<Categories />} />
                <Route path="/edit-product/:id" element={<EditProduct />} />
              </Routes>
            </AuthenticatedLayout>
          </ProtectedRoute>
        } />
      </Routes>
    </Router>
  );
}