import { useEffect, useState } from "react";
import { getProducts, getStockMovements } from "../api/api";
import { 
  ArchiveBoxIcon, 
  ExclamationTriangleIcon, 
  HashtagIcon,
  ClockIcon
} from "@heroicons/react/24/outline";

export default function Dashboard() {
  const [products, setProducts] = useState([]);
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalProducts: 0, lowStock: 0, totalStock: 0 });

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      const [productsRes, movementsRes] = await Promise.all([
        getProducts(),
        getStockMovements(),
      ]);

      const productsData = productsRes.data;
      setProducts(productsData);
      setMovements(movementsRes.data);

      setStats({
        totalProducts: productsData.length,
        lowStock: productsData.filter(p => p.is_low_stock).length,
        totalStock: productsData.reduce((sum, p) => sum + p.quantity, 0),
      });
    } catch (error) {
      console.error("Dashboard error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Products" value={stats.totalProducts} icon={<ArchiveBoxIcon className="h-8 w-8 text-indigo-500" />} />
        <StatCard title="Low Stock Items" value={stats.lowStock} icon={<ExclamationTriangleIcon className="h-8 w-8 text-rose-500" />} />
        <StatCard title="Total Units in Stock" value={stats.totalStock} icon={<HashtagIcon className="h-8 w-8 text-emerald-500" />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Low Stock Panel */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center space-x-2">
            <ExclamationTriangleIcon className="h-5 w-5 text-rose-500" />
            <h2 className="text-lg font-semibold text-slate-800">Low Stock Alerts</h2>
          </div>
          <div className="p-6">
            {products.filter(p => p.is_low_stock).length === 0 ? (
              <p className="text-slate-500 text-center py-4">All stock levels are healthy 🎉</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {products.filter(p => p.is_low_stock).map(p => (
                  <li key={p.id} className="py-3 flex justify-between items-center">
                    <span className="font-medium text-slate-700">{p.name}</span>
                    <span className="bg-rose-100 text-rose-700 py-1 px-3 rounded-full text-sm font-bold">
                      {p.quantity} left
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Recent Activity Panel */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center space-x-2">
            <ClockIcon className="h-5 w-5 text-indigo-500" />
            <h2 className="text-lg font-semibold text-slate-800">Recent Movements</h2>
          </div>
          <div className="p-6">
            {movements.length === 0 ? (
              <p className="text-slate-500 text-center py-4">No activity recorded yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {movements.slice(0, 5).map(m => (
                  <li key={m.id} className="py-3 flex justify-between items-center">
                    <div>
                      <p className="font-medium text-slate-700">{m.product_name}</p>
                      <p className="text-sm text-slate-400 capitalize">{m.movement_type}</p>
                    </div>
                    <span className={`font-bold ${m.movement_type === 'in' ? 'text-emerald-600' : 'text-slate-600'}`}>
                      {m.movement_type === 'in' ? '+' : '-'}{m.quantity}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon }) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-center space-x-4">
      <div className="p-3 bg-slate-50 rounded-lg">{icon}</div>
      <div>
        <h3 className="text-sm font-medium text-slate-500">{title}</h3>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
      </div>
    </div>
  );
}